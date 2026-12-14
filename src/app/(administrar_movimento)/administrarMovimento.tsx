import { HeaderVoltar } from "@/components/HeaderVoltar";
import { ButtonComponent } from "@/components/input/Button";
import { InputCheckbox } from "@/components/input/checkBox";
import { InputDate } from "@/components/input/InputDate";
import { InputSelect } from "@/components/input/InputSelect";
import { InputText } from "@/components/input/InputText";
import { ScreenWrapper } from "@/components/ScreenWrapper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import z from "zod";

const movimentoGastoSchema = z.object({
  tituloMovimentacao: z.string().min(3, "Pelo menos 3 caracteres"),
  valorMovimentacao: z.number().min(0.01, "Valor inválido").nonnegative(),
  descricaoMovimentacao: z.string().nullish(),
  banco: z.number().nullish(),
  dataMovimentacao: z.string(),
  adicionarDataLimite: z.number(),
  dataLimite: z.string().nullish(),
  recorrente: z.number(),
  categoria: z.number(),
  parcela: z.number(),
  quantidadeParcelas: z.int().min(1, "quantidade inválida").nullable().optional(),
  valor_parcela: z.number().nullable().optional()
}).superRefine((data, err) => {
  const arrayCampos = ["quantidadeParcelas", "valor_parcela"] as const
  if (data.parcela == 1 && (data.quantidadeParcelas == null || data.valor_parcela == null)){
    arrayCampos.forEach((item) => {
      if (data[item] == undefined) {
          return err.addIssue({
            code: "custom",
            message: "Campo não pode estar vazio",
            path: [item]
          })
      }
    })
  }

  if (data.adicionarDataLimite == 1 && !data.dataLimite) {
    return err.addIssue({
      code: "custom",
      message: "Campo precisa ser preenchido",
      path: ['dataLimite']
    })
  }
});

type Movimentacoes = {
    id: number;
    titulo: string;
    valor: number;
    descricao: string | null;
    data_emitida: string;
    data_limite_movimentacao: string | null;
    adicionarDataLimite: number;
    categoria: number | null;
    recorrente: number;
    status_movimentacao: string;
    tipo_movimentacao: number;
    icone: string | null;
    quantidade_parcelas: number | null;
    parcelas_pagas: number | null;
    valor_total_fatura: number | null;
    id_bancoMovimentado: number | null;
    id_movimento_parcelado: number | null;
}

type movimentoGastoFormData = z.infer<typeof movimentoGastoSchema>;

type localSearch = {
  id?: string;
  tipoMovimentacaoURL: string;
  modoEdit: 'movimento' | 'todasParcelas';
}

type categoriasType = {
    id: string;
    nome_categoria: string;
    tipo_movimentacao: string;
    icone: string;
    grupo_icone: string;
    import_name: string;
}

type bancoType = {
  id: string;
  nomeCartao: string;
}

export default function GerandoGasto() {
  const { id, tipoMovimentacaoURL, modoEdit } = useLocalSearchParams<localSearch>();
  const [categoriasLista, setCategoriasLista] = useState<categoriasType[]>([])
  const [bancosLista, setBancosLista] = useState<bancoType[]>([])
  const [idParcela, setIdParcela] = useState<number | null>(null)
  const [qtdParcelaEdit, setQtdParcelaEdit] = useState<number | null>(null)

  const router = useRouter()
  const db = useSQLiteContext();
  const {
    control,
    clearErrors,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<movimentoGastoFormData>({
    resolver: zodResolver(movimentoGastoSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    defaultValues: {
      dataMovimentacao: String(new Date().toISOString().split('T')[0]),
      parcela: 0,
      adicionarDataLimite: 0,
      recorrente: 0
    }
  });

  function dataParaString(data: Date){
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
  }

  function capitalize(str: string): string {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  useFocusEffect(
    useCallback(() => {
      if (!id) return
      async function verMovimentoGasto() {
        const movimento = await db.getFirstAsync<Movimentacoes>(
          `
          SELECT
              m.id,
              m.titulo,
              m.valor,
              m.descricao,
              m.data_emitida,
              m.data_limite_movimentacao,
              m.categoria,
              m.recorrente,
              m.status_movimentacao,
              m.tipo_movimentacao,
              m.id_bancoMovimentado,
              m.id_movimento_parcelado,
              mp.quantidade_parcelas,
              mp.valor_total_fatura
          FROM movimentacoes m
          left join movimentoParcelado mp on m.id_movimento_parcelado = mp.id
          WHERE m.id = ?
          `,
          [id?? null]
        );
        console.log(movimento)
        reset({
          tituloMovimentacao: movimento?.titulo,
          descricaoMovimentacao: movimento?.descricao,
          dataMovimentacao: movimento?.data_emitida,
          adicionarDataLimite: movimento?.data_limite_movimentacao? 1:0,
          dataLimite: movimento?.data_limite_movimentacao,
          categoria: movimento?.categoria ?? undefined,
          recorrente: movimento?.recorrente,
          valorMovimentacao: movimento?.valor_total_fatura? movimento.valor_total_fatura:movimento?.valor,
          valor_parcela: movimento?.valor ?? undefined,
          parcela: movimento?.quantidade_parcelas && movimento.quantidade_parcelas > 0? 1:0,
          quantidadeParcelas: movimento?.quantidade_parcelas ?? undefined,
          banco: movimento?.id_bancoMovimentado ?? null
        })
        setIdParcela(movimento?.id_movimento_parcelado ?? null)
        setQtdParcelaEdit(movimento?.quantidade_parcelas?? null)
      }
      verMovimentoGasto()
    }, [])
  )

  useFocusEffect(
    useCallback(() => {
      async function valoresSelect(){
        const categorias = await db.getAllAsync<categoriasType>(`
          SELECT
            c.id
            ,c.nome_categoria
            ,c.tipo_movimentacao
            ,c.icone
            ,i.grupo_icone
            ,i.import_name
          FROM categorias c
          JOIN icones i on c.icone = i.id
          WHERE c.tipo_movimentacao = ? or c.tipo_movimentacao = 3
          `,
          tipoMovimentacaoURL == 'Ganho' ? '1':'2'
        )
        setCategoriasLista(categorias)

        const bancosCadastrados = await db.getAllAsync<bancoType>(`
            SELECT
              id
              ,nome_cartao as nomeCartao
            FROM bancos
            `
          )
        setBancosLista(bancosCadastrados)
      }
      valoresSelect()
    }, [])
  )

  async function salvarMovimentacao(data: movimentoGastoFormData) {
    async function insertMovimentacoes(valorMovimentacao: number, data_limite: string | null = null, idParcela: number | null = null){
      await db.runAsync(
        `
              INSERT INTO movimentacoes (
              titulo,
              valor,
              descricao,
              data_emitida,
              data_limite_movimentacao,
              tipo_movimentacao,
              recorrente,
              categoria,
              id_movimento_parcelado,
              id_bancoMovimentado
              )
              values
              (
              ?,?,?,?,?,?,?,?,?,?
              )
              `,
        data.tituloMovimentacao,
        valorMovimentacao,
        data.descricaoMovimentacao ?? null,
        data.dataMovimentacao,
        data_limite?? null,
        tipoMovimentacaoURL.toLowerCase() == "ganho"? 1:2,
        data.recorrente,
        data.categoria,
        idParcela,
        data.banco?? null,
      )
    }

    if (data.parcela == 1){
      try {
        await db.withTransactionAsync(async () => {
          if(data.quantidadeParcelas && data.quantidadeParcelas > 0 && data.valor_parcela){
            const res = await db.runAsync(
              `
              INSERT INTO movimentoParcelado (
                valor_total_fatura
                ,quantidade_parcelas
              )
                values
              (?, ?)
              `,
              data.valorMovimentacao?? null,
              data.quantidadeParcelas,
            )
            const [ano, mes, dia] = data.dataMovimentacao.split("-").map(Number)
            for (let i = 0; i < data.quantidadeParcelas; i++){
              const mesParcela = mes - 1 + i
              const ultimoDiaMes = new Date(ano, mesParcela + 1, 0).getDate()
              const diaParcela = Math.min(dia, ultimoDiaMes)
              const dataLimite = dataParaString(new Date(ano, mesParcela, diaParcela))
              await insertMovimentacoes(data.valor_parcela, dataLimite, res.lastInsertRowId)
            }
          }})
        router.back()
      }
      catch(err){
        console.log(`Erro ao inserir parcelas: ${err}`)
      }
    }
    else {
      insertMovimentacoes(data.valorMovimentacao, data.adicionarDataLimite? data.dataLimite:null)
      .then((res) => {router.back()})
      .catch((err) => {console.log('erro ao salvar')})
    }
  }

  async function editarMovimentacaoUnica(data: movimentoGastoFormData) {
    
  }

  async function editarMovimentacaoParcela(data: movimentoGastoFormData) {
    console.log('edit')
    
    //   if (modoEdit === "movimento"){
    //   id &&
    //   await db.runAsync(
    //     `
    //     UPDATE movimentacoes SET
    //       titulo = ?,
    //       valor = ?,
    //       descricao = ?,
    //       data_emitida = ?,
    //       data_limite_movimentacao = ?,
    //       recorrente = ?,
    //       categoria = ?,
    //       id_bancoMovimentado = ?
    //     WHERE id = ?
    //     `,

    //     data.tituloMovimentacao,
    //     data.parcela == 1? data.valor_parcela??null:data.valorMovimentacao,
    //     data.descricaoMovimentacao ?? null,
    //     data.dataMovimentacao,
    //     data.adicionarDataLimite? data.dataLimite?? null:null,
    //     data.recorrente,
    //     data.categoria,
    //     data.banco?? null,
    //     id
    //   ).then(async () => {
    //     console.log(data.parcela)
    //     if (data.parcela == 1 && idParcela == null){
    //       await db.runAsync(
    //         `
    //         INSERT INTO movimentoParcelado (
    //           valor_total_fatura
    //           ,quantidade_parcelas
    //           )
    //           values
    //           (?, ?)
    //           `,
    //           data.valorMovimentacao?? null,
    //           data.quantidadeParcelas?? null
    //         )
    //       .then(async (res) => {
    //         id && 
    //         await db.runAsync(
    //           `
    //           UPDATE movimentacoes
    //           set id_movimento_parcelado = ?
    //           where id = ?
    //           `,
    //           res.lastInsertRowId,
    //           id
    //         )
    //       })
    //       console.log('edit movimento parcelado')
    //     }
    //     else if (data.parcela == 1 && idParcela){
    //       if (id && data.quantidadeParcelas){
    //         await db.runAsync(
    //           `
    //           UPDATE movimentoParcelado
    //           set valor_total_fatura = ? , quantidade_parcelas = ?
    //           where id = ?
    //           `,
    //           data.valorMovimentacao,
    //           data.quantidadeParcelas,
    //           idParcela
    //         )
    //       }
    //       if (idParcela && data.quantidadeParcelas && qtdParcelaEdit && qtdParcelaEdit > data.quantidadeParcelas){

    //         await db.runAsync(
    //         `
    //         DELETE from movimentacoes
    //         where id in (
    //           SELECT
    //             id
    //           FROM movimentacoes
    //           WHERE id_movimento_parcelado = ?
    //           ORDER BY id desc
    //           LIMIT ?
    //         )
    //         `,
    //         idParcela,
    //         qtdParcelaEdit - data.quantidadeParcelas
    //       )
    //     }
    //       else if (idParcela && data.quantidadeParcelas && qtdParcelaEdit && qtdParcelaEdit < data.quantidadeParcelas){
    //         const parcelas = await db.getAllAsync<Movimentacoes>(
    //           `
    //             SELECT
    //                 m.id,
    //                 m.titulo,
    //                 m.valor,
    //                 m.descricao,
    //                 m.data_emitida,
    //                 m.data_limite_movimentacao,
    //                 m.categoria,
    //                 m.recorrente,
    //                 m.status_movimentacao,
    //                 m.tipo_movimentacao,
    //                 m.id_bancoMovimentado,
    //                 m.id_movimento_parcelado,
    //                 mp.quantidade_parcelas,
    //                 mp.valor_total_fatura
    //             FROM movimentacoes m
    //             left join movimentoParcelado mp on m.id_movimento_parcelado = mp.id
    //             WHERE m.id_movimento_parcelado = ?
    //             ORDER BY m.data_limite_movimentacao asc
    //             `,
    //             idParcela
    //         )

    //         await db.withTransactionAsync(async () => {
    //           if (data.quantidadeParcelas)
    //           for (let i = 0; i < data.quantidadeParcelas; i++) {
    //             const item = parcelas[i]
    //             const [ano, mes, dia] = data.dataMovimentacao.split("-").map(Number)
    //             const mesParcela = mes - 1 + i
    //             const ultimoDiaMes = new Date(ano, mesParcela + 1, 0).getDate()
    //             const diaParcela = Math.min(dia, ultimoDiaMes)
    //             const dataLimite = dataParaString(new Date(ano, mesParcela, diaParcela))
    //             if(item)
    //             await db.runAsync(
    //               `
    //                     INSERT INTO movimentacoes (
    //                     titulo,
    //                     valor,
    //                     descricao,
    //                     data_emitida,
    //                     data_limite_movimentacao,
    //                     tipo_movimentacao,
    //                     recorrente,
    //                     categoria,
    //                     id_movimento_parcelado,
    //                     id_bancoMovimentado
    //                     )
    //                     values
    //                     (
    //                     ?,?,?,?,?,?,?,?,?,?
    //                     )
    //                     `,
    //               data.tituloMovimentacao,
    //               data.valor_parcela?? data.valorMovimentacao,
    //               data.descricaoMovimentacao ?? null,
    //               data.dataMovimentacao,
    //               dataLimite,
    //               tipoMovimentacaoURL.toLowerCase() == "ganho"? 1:2,
    //               data.recorrente,
    //               data.categoria,
    //               idParcela,
    //               data.banco?? null,
    //             )
    //           }
    //         })
    //       }
    //     else {
    //       console.log('deletando movimento parcelado')
    //       if (idParcela)
    //       await db.runAsync(
    //         `
    //         DELETE from movimentoParcelado
    //         where id = ?;
    //         `,
    //         idParcela
    //       )
    //       .then(async (res) => {
    //         if(id && qtdParcelaEdit){
    //           const idsParcelasMovimentacao = await db.getAllAsync<number>(
    //             `
    //             SELECT
    //               id
    //             FROM movimentacoes
    //             WHERE id_movimento_parcelado = ?
    //             order by id desc
    //             LIMIT ?
    //             `,
    //             idParcela,
    //             qtdParcelaEdit - 1
    //           )
    //           await db.withTransactionAsync(async () => {
    //             for (let i = qtdParcelaEdit - 1; i < 0; i++){
    //               const item = idsParcelasMovimentacao

    //               await db.runAsync(
    //                 `
    //                 DELETE FROM movimentacoes
    //                 WHERE id = ?
    //                 `,
    //                 item
    //               )
    //             }
    //           })
    //             await db.runAsync(
    //           `
    //           UPDATE movimentacoes set
    //           id_movimento_parcelado = null
    //           where id_movimento_parcelado = ?;
    //           `,
    //         idParcela
    //       )
    //       }
    //       })
    //       .catch((err) => {console.log('erro ao excluir parcelas')})
    //     }
    //     router.back()
    //   }})
    //   .catch((err) => {
    //     console.log('erro ao inserir parcelas: ', err)
    //   })
    // }
    
        const parcelas = await db.getAllAsync<Movimentacoes>(
        `
          SELECT
              m.id,
              m.titulo,
              m.valor,
              m.descricao,
              m.data_emitida,
              m.data_limite_movimentacao,
              m.categoria,
              m.recorrente,
              m.status_movimentacao,
              m.tipo_movimentacao,
              m.id_bancoMovimentado,
              m.id_movimento_parcelado,
              mp.quantidade_parcelas,
              mp.valor_total_fatura
          FROM movimentacoes m
          left join movimentoParcelado mp on m.id_movimento_parcelado = mp.id
          WHERE m.id_movimento_parcelado = ?
          ORDER BY m.data_limite_movimentacao asc
          `,
          idParcela
      )

      await db.withTransactionAsync(async () => {
        if (qtdParcelaEdit && data.quantidadeParcelas && qtdParcelaEdit > data.quantidadeParcelas){
          await db.runAsync(
            `
            DELETE FROM movimentacoes
            WHERE id in (
            SELECT
              id
            FROM movimentacoes
            WHERE id_movimento_parcelado = ?
            ORDER BY data_limite_movimentacao desc
            limit ?
            )
            `,
            idParcela,
            qtdParcelaEdit - data.quantidadeParcelas
          )
        }

      if (data.quantidadeParcelas)
      for (let i = 0; i < data.quantidadeParcelas; i++) {
        const item = parcelas[i]
        const [ano, mes, dia] = data.dataMovimentacao.split("-").map(Number)
        const mesParcela = mes - 1 + i
        const ultimoDiaMes = new Date(ano, mesParcela + 1, 0).getDate()
        const diaParcela = Math.min(dia, ultimoDiaMes)
        const dataLimite = dataParaString(new Date(ano, mesParcela, diaParcela))
        if (item){
          await db.runAsync(
            `
            UPDATE movimentacoes SET
              titulo = ?,
              valor = ?,
              descricao = ?,
              data_emitida = ?,
              data_limite_movimentacao = ?,
              recorrente = ?,
              categoria = ?,
              id_bancoMovimentado = ?
            WHERE id = ?
            `,
    
            data.tituloMovimentacao,
            data.parcela == 1? data.valor_parcela??null:data.valorMovimentacao,
            data.descricaoMovimentacao ?? null,
            data.dataMovimentacao,
            dataLimite,
            data.recorrente,
            data.categoria,
            data.banco?? null,
            item.id
          )
        }
        else {
            await db.runAsync(
              `
                    INSERT INTO movimentacoes (
                    titulo,
                    valor,
                    descricao,
                    data_emitida,
                    data_limite_movimentacao,
                    tipo_movimentacao,
                    recorrente,
                    categoria,
                    id_movimento_parcelado,
                    id_bancoMovimentado
                    )
                    values
                    (
                    ?,?,?,?,?,?,?,?,?,?
                    )
                    `,
              data.tituloMovimentacao,
              data.valor_parcela?? data.valorMovimentacao,
              data.descricaoMovimentacao ?? null,
              data.dataMovimentacao,
              dataLimite,
              tipoMovimentacaoURL.toLowerCase() == "ganho"? 1:2,
              data.recorrente,
              data.categoria,
              idParcela,
              data.banco?? null,
            )
          }

        }
        await db.runAsync(
          `
          UPDATE movimentoParcelado
          set valor_total_fatura = ? , quantidade_parcelas = ?
          where id = ?
          `,
          data.valorMovimentacao,
          data.quantidadeParcelas?? null,
          idParcela
        )
      })
        router.back()
  }


  useEffect(() => {
    const valorMovimento = watch('valorMovimentacao')
    const qtdParcela = watch('quantidadeParcelas')
    console.log(valorMovimento)
    console.log(qtdParcela)
    if (valorMovimento && qtdParcela){
      setValue('valor_parcela', valorMovimento / qtdParcela)
    }
  }, [watch('quantidadeParcelas'), watch('valorMovimentacao')])
  // -------------------------------------------- //
  return (
    <ScreenWrapper>
      <View style={{ flex: 1, paddingInline: 15, paddingBlock: 15 }}>
        <HeaderVoltar titulo={!id? `Gerar ${capitalize(tipoMovimentacaoURL)}`:`Editar ${capitalize(tipoMovimentacaoURL)}`}/>

        <View style={styleContainer.conteudoPagina}>
          <View style={styleContainer.containerDadosPrincipais}>
            <InputText
              control={control}
              name="tituloMovimentacao"
              label="Titulo"
              clearErrors={clearErrors}
              placeholder="Titulo da movimentação"
              error={errors.tituloMovimentacao?.message}
            />

            <InputText
              control={control}
              name="descricaoMovimentacao"
              label="Descrição"
              clearErrors={clearErrors}
              placeholder="Descrição (opcional)"
              error={errors.descricaoMovimentacao?.message}
            />

            <InputText
              control={control}
              name="valorMovimentacao"
              label="Valor Total"
              clearErrors={clearErrors}
              keyboardType="numeric"
              type="real"
              placeholder="Valor Total"
              error={errors.valorMovimentacao?.message}
            />

            <InputDate
              control={control}
              name="dataMovimentacao"
              label="Data Efetuada"
              clearErrors={clearErrors}
              error={errors.dataMovimentacao?.message}
            />

            <InputCheckbox
              control={control}
              name="adicionarDataLimite"
              label="Adicionar Data Limite"
              size={30}
            />

            {
              watch('adicionarDataLimite') == 1?
            <InputDate
              control={control}
              name="dataLimite"
              label="Data Limite"
              clearErrors={clearErrors}
              error={errors.dataLimite?.message}
            />
            : null
            }

            <InputCheckbox
            control={control}
            name="recorrente"
            label="Recorrente"
            size={30}
            onPress={() => setValue('parcela', 0)}
            />

            <InputCheckbox
            control={control}
            name="parcela"
            label="parcela"
            size={30}
            onPress={() => {
              setValue('recorrente', 0)
              setValue('quantidadeParcelas', 1)
            }}
            />

            {
              watch("parcela") == 1?
              <>
              <InputText
              control={control}
              name="quantidadeParcelas"
              label="Quantidade de parcelas"
              placeholder="Parcelas Restantes"
              type="number"
              // editable={modoEdit === 'todasParcelas'?}
              clearErrors={clearErrors}
              error={errors.quantidadeParcelas?.message}
              />

              <InputText
              control={control}
              name="valor_parcela"
              label="Valor da Parcela"
              placeholder="Valor da Parcela"
              type="real"
              clearErrors={clearErrors}
              error={errors.valor_parcela?.message}
              />
              </>
              : null
            }

            <InputSelect
            control={control}
            name="categoria"
            label="Categoria"
            titulo={`Categoria do ${capitalize(tipoMovimentacaoURL)}`}
            opcoes={categoriasLista? categoriasLista.map((item) => ({label: item.nome_categoria, value: item.id, grupo_icone: item.grupo_icone, import_name: item.import_name})):[]}
            clearErrors={clearErrors}
            error={errors.categoria?.message}
            />

            <InputSelect
            control={control}
            name="banco"
            label="Banco Movimentado"
            titulo="Banco Movimentado"
            opcoes={bancosLista? bancosLista.map((item) => ({label:item.nomeCartao, value:item.id})):[]}
            clearErrors={clearErrors}
            error={errors.banco?.message}
            />
          </View>

        </View>
      </View>
      <View style={styleContainer.botaoSalvar}>
        <ButtonComponent
          label={!id? "Salvar":"Editar"}
          variant={tipoMovimentacaoURL.toLowerCase() == "ganho"? "green":"red"}
          onPress={() => !id? handleSubmit(salvarMovimentacao, (err) => console.log(err))():handleSubmit(editarMovimentacaoParcela, (err) => console.log(err))()}
        />
      </View>
    </ScreenWrapper>
  );
}

const styleContainer = StyleSheet.create({
  conteudoPagina: {
    flex: 1,
    justifyContent: "space-between"
  },

  containerDadosPrincipais: {
    gap: 25,
  },

  botaoSalvar: {
    paddingTop: 35,
    paddingBottom: 15,
    paddingInline: 20
  },
});
