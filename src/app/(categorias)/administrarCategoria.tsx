import { HeaderVoltar } from "@/components/HeaderVoltar";
import { ButtonComponent } from "@/components/input/Button";
import { InputSelect } from "@/components/input/InputSelect";
import { InputText } from "@/components/input/InputText";
import { ScreenWrapper } from "@/components/ScreenWrapper";
import { TrazerIcones } from "@/components/trazerIcones";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/typography";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import {
    Pressable,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from "react-native";
import z from "zod";

const categoriaCadastroSchema = z.object({
  nomeCategoria: z.string().min(3, "nome precisa ter no mínimo 3 caracteres"),
  tipoMovimentacao: z
    .number()
    .min(1, "valor não pode ser menor que 1")
    .max(3, "valor não pode ser maior que 3")
    .nonnegative(),
  icone: z.string().nullish(),
});

type categoriaBanco = {
  id: number;
  nomeCategoria: string;
  tipoMovimentacao: number;
  icone: string;
  dtCriada: string;
};

type dbIcones = {
  id: string;
  grupo_icone: string;
  import_name: string;
  nome_icone: string;
};

type localSearch = {
    idCategoria: string;
}

type categoriaCadastroForm = z.infer<typeof categoriaCadastroSchema>;

const opcoesTipoMovimentacao = [
  { label: "Ganho", value: 1 },
  { label: "Gasto", value: 2 },
  { label: "Ganho e Gasto", value: 3 },
];

export default function CriarCategoria() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [listaIcones, setListaIcones] = useState<dbIcones[]>([]);
  const [iconeSelecionado, setIconeSelecionado] = useState<dbIcones | null>(
    null,
  );
  const {idCategoria} = useLocalSearchParams<localSearch>()

  const db = useSQLiteContext();

  useFocusEffect(
    useCallback(() => {    
    async function listarIcones() {
        const resultListaIcones = await db.getAllAsync<dbIcones>(
        `
        SELECT
            id,
            grupo_icone,
            import_name,
            nome_icone
        FROM icones
        `,
        );
        setListaIcones(resultListaIcones);
        setIconeSelecionado(
        resultListaIcones.find(({ nome_icone }) => nome_icone == "mercado") ??
            null,
        );
    }
    listarIcones();
    }, []),
  );

  useFocusEffect(
    useCallback(() => {
        if(idCategoria){
        async function selecionarCategoria() {
            const resultBuscarCategoria = await db.getFirstAsync<categoriaBanco>(
                `
                SELECT
                    nome_categoria as nomeCategoria
                    ,tipo_movimentacao as tipoMovimentacao
                    ,icone
                FROM categorias
                WHERE id = ?
                `,
                idCategoria
            )
            console.log('eis o meu ícone', listaIcones.find(({ id }) => id == resultBuscarCategoria?.icone? Number(resultBuscarCategoria.icone):null) ?? null)
            console.log(resultBuscarCategoria)
            setIconeSelecionado(listaIcones.find(({ id }) => id == resultBuscarCategoria?.icone? Number(resultBuscarCategoria.icone):null) ?? null)
            reset({
                nomeCategoria: resultBuscarCategoria?.nomeCategoria,
                tipoMovimentacao: Number(resultBuscarCategoria?.tipoMovimentacao)
            })
        }
        selecionarCategoria()
        }
    }, [listaIcones])
  )

  const {
    control,
    clearErrors,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<categoriaCadastroForm>({
    resolver: zodResolver(categoriaCadastroSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

  async function salvarCategoria(data: categoriaCadastroForm) {
    await db.runAsync(
        `
            INSERT INTO categorias
            (
            nome_categoria
            ,tipo_movimentacao
            ,icone
            )
            values
            (
            ?,?,?
            )
            `,
        data.nomeCategoria,
        data.tipoMovimentacao,
        iconeSelecionado?.id ?? null,
      )
      .then(async (res) => {
        router.back();
      })
      .catch((err) => {
        console.log(err);
      });
  }

  async function editarCategoria(data: categoriaCadastroForm) {
    await db.runAsync(
        `
        UPDATE categorias
        set nome_categoria = ?, tipo_movimentacao = ?, icone = ?
        WHERE id = ?
        `,
        data.nomeCategoria,
        data.tipoMovimentacao,
        iconeSelecionado?.id?? null,
        idCategoria
    )
    .then(async (res) => {
        router.back();
      })
      .catch((err) => {
        console.log(err);
      });
  }

  async function excluirCategoria(){
    await db.runAsync(
        `
        DELETE FROM categorias
        WHERE id = ?
        `,
        idCategoria
    )
    .then((res) => {
        router.back()
    })
    .catch((err) => {
        console.log(err)
    })
  }

  return (
    <ScreenWrapper>
      <View style={{ flex: 1, paddingInline: 15, paddingBlock: 15 }}>
        <HeaderVoltar titulo={idCategoria? "Editar Categoria" : "Criar Categoria"} />
        <View style={styleContainer.containerInputs}>
          <InputText
            control={control}
            name="nomeCategoria"
            label="Nome da Categoria"
            clearErrors={clearErrors}
            placeholder="Nome da Categoria"
            error={errors.nomeCategoria?.message}
          />

          <InputSelect
            control={control}
            name="tipoMovimentacao"
            label="categoria para tipo de movimentação"
            titulo="categoria para tipo de movimentação"
            tipoSelect="sistemOpt"
            opcoes={opcoesTipoMovimentacao}
            clearErrors={clearErrors}
          />

          <View style={styleContainer.espacoIconeExibido}>
            {iconeSelecionado ? (
              <View>
                <View style={styleContainer.iconeExibido}>
                  <TrazerIcones
                    tamanho={width * 0.18}
                    grupo_icone={iconeSelecionado.grupo_icone}
                    import_nome={iconeSelecionado.import_name}
                    cor={colors.purple}
                  />
                </View>

                <Text style={styleContainer.nomeIconeExibido}>
                  {iconeSelecionado.nome_icone}
                </Text>
              </View>
            ) : null}
          </View>
          <View style={styleContainer.listaIconeContainer}>
            {listaIcones.map((icone) => {
              return (
                <Pressable
                  onPress={() => {
                    setIconeSelecionado(icone);
                  }}
                  style={[
                    styleContainer.iconeComponent,
                    {
                      backgroundColor:
                        icone.id == iconeSelecionado?.id
                          ? colors.purpleSoft
                          : null,
                    },
                  ]}
                  key={icone.id}
                >
                  <TrazerIcones
                    tamanho={width * 0.08}
                    grupo_icone={icone.grupo_icone}
                    import_nome={icone.import_name}
                    cor={
                      icone.id == iconeSelecionado?.id
                        ? colors.purple
                        : colors.textFaint
                    }
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styleContainer.botaoSalvar}>
            {
            idCategoria?
            <ButtonComponent
            label="Excluir"
            variant="red"
            onPress={() => excluirCategoria()}
            />
            :
            null
            }
            <ButtonComponent
                label={idCategoria ? "Editar":"Salvar"}
                onPress={() => {
                    idCategoria?
                    handleSubmit(editarCategoria, (err) => console.log(err))() : handleSubmit(salvarCategoria, (err) => console.log(err))()
                }}
            />
        </View>
      </View>
    </ScreenWrapper>
  );
}

const styleContainer = StyleSheet.create({
  containerInputs: {
    rowGap: 25,
  },

  espacoIconeExibido: {
    paddingBlock: 2,
    alignItems: "center",
  },

  iconeExibido: {
    backgroundColor: colors.surface,
    width: "40%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 100,
  },

  nomeIconeExibido: {
    color: colors.text,
    fontSize: 20,
    fontFamily: fonts.bodyBold,
    textAlign: "center",
    paddingTop: 5,
  },

  listaIconeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 5.3,
    rowGap: 7,
  },

  iconeComponent: {
    width: "15.4%",
    padding: 8,
    backgroundColor: colors.surface,
    borderRadius: 7,
    alignItems: "center",
  },

  botaoSalvar: {
    gap: 15,
    marginTop: "auto",
  },
});
