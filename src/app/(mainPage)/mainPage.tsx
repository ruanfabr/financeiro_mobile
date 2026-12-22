import { ScreenWrapper } from "@/components/ScreenWrapper";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { Link, useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { ActionMovimentacao } from "../../components/ActionMovimentacao";
import { fonts } from "@/theme/typography";
import { colors } from "@/theme/colors";
import { TrazerIcones } from "@/components/trazerIcones";
import { PieAutoFocusChart } from "@/components/charts/PieAutoFocus";


type Movimentacoes = {
  id: number;
  titulo: string;
  valor: number;
  descricao: string | null;
  data_emitida: string;
  categoria: number | null;
  recorrente: number;
  qtd_parcelas: number;
  status_movimentacao: string;
  tipo_movimentacao: number;
  valor_parcela: number | null;
  parcelas_pagas: number | null;
  parcelas_restantes: number | null;
  nome_categoria: string | null ;
  icone: string | null ;
  grupo_icone: string;
  import_icone: string;

  data_limite_movimentacao: string | null;
  data_ultimo_pagamento: string | null;
  id_bancoMovimentado: number | null;
  ativo: boolean | null;
};

type ListaValoresType = {
    value: number;
    color: string;
    gradientCenterColor: string;
    focused: boolean
}

export default function MainPage() {
  const { width } = useWindowDimensions()
  const router = useRouter()
  const db = useSQLiteContext();
  const [dadosMovimentacoes, setDadosMovimentacoes] = useState<Movimentacoes[]>([]);
  const [dataAtual, setDataAtual] = useState<Date>(new Date())
  const [mostrarPicker, setMostrarPicker] = useState(false)
  const [listaValoresChart, setListaValoresChart] = useState<ListaValoresType[]>([])
  const [valorTotalGanho, setValorTotalGanho] = useState<number>(0)
  const [valorTotalGasto, setValorTotalGasto] = useState<number>(0)

  useFocusEffect(
    useCallback(() => {
      async function listaMovimentacoes() {
        const movimentacoesUnicas = await db.getAllAsync<Movimentacoes>(`
                      SELECT
                        m.id
                        ,m.titulo 
                        ,m.valor 
                        ,m.descricao 
                        ,m.data_emitida
                        ,false as recorrente
                        ,m.status_movimentacao
                        ,m.tipo_movimentacao
                        ,mp.valor_total_fatura
                        ,mp.quantidade_parcelas
                        ,c.nome_categoria
                        ,c.icone
                        ,i.grupo_icone
                        ,i.import_name as import_icone
                      FROM movimentacoes m
                      LEFT JOIN movimentoParcelado mp on m.id_movimento_parcelado = mp.id
                      JOIN categorias c on m.categoria = c.id
                      JOIN icones i on c.icone = i.id
                      WHERE
                      (
                      DATE(COALESCE(m.data_limite_movimentacao, m.data_emitida), 'start of month') < DATE(?, 'start of month', '+1 month')
                      and
                      DATE(COALESCE(m.data_limite_movimentacao, m.data_emitida), 'start of month') > DATE(?, 'start of month', '-1 month')
                      )
                  `,
                  dataAtual.toISOString(),
                  dataAtual.toISOString()
                );
        const movimentacoesRecorrentes = await db.getAllAsync<Movimentacoes>(
          `
          SELECT
            m.id
            ,m.titulo
            ,m.valor
            ,m.descricao
            ,m.data_emitida
            ,m.data_limite_movimentacao
            ,m.data_ultimo_pagamento
            ,m.categoria
            ,CASE WHEN DATE(m.data_ultimo_pagamento, 'start of month') <= DATE(?, 'start of month')
              THEN 'PG'
              ELSE 'P'
            END as status_movimentacao
            ,m.tipo_movimentacao
            ,m.id_bancoMovimentado
            ,m.ativo
            ,true as recorrente
            ,c.nome_categoria
            ,c.icone
            ,i.grupo_icone
            ,i.import_name as import_icone
          FROM movimentacoes_recorrentes m
          JOIN categorias c on m.categoria = c.id
          JOIN icones i on c.icone = i.id
          WHERE
          DATE(data_emitida, 'start of month') <= DATE(?, 'start of month')
          AND
          (
          (ativo = true)
          OR
          (ativo = false and DATE(data_ultimo_pagamento, 'start of month') >= DATE(?, 'start of month'))
          )
          `,
          dataAtual.toISOString(),
          dataAtual.toISOString(),
          dataAtual.toISOString()
        )

        const todasMovimentacoes: Movimentacoes[] = [...movimentacoesUnicas, ...movimentacoesRecorrentes]
        setDadosMovimentacoes(todasMovimentacoes);

        const valorGanhos = todasMovimentacoes.filter((item) => item.tipo_movimentacao === 1).reduce((a, item) => a + item.valor, 0)
        const valorGastos = todasMovimentacoes.filter((item) => item.tipo_movimentacao === 2).reduce((a, item) => a + item.valor, 0)
        
        const chartValores: ListaValoresType[] = [{
          value:  Number((valorGanhos / (valorGanhos + valorGastos) * 100).toFixed(1)),
          color: colors.green,
          gradientCenterColor: colors.green,
          focused: true
        },
        {
          value: Number((valorGastos / (valorGanhos + valorGastos) * 100).toFixed(1)),
          color: colors.red,
          gradientCenterColor: colors.red,
          focused: false
        }
        ]

        setValorTotalGanho(valorGanhos)
        setValorTotalGasto(valorGastos)
        setListaValoresChart(chartValores)
      }
      listaMovimentacoes();

    }, [dataAtual])
  );
  return (
    <>
    <ScreenWrapper>
      <View style={{ flex: 1, paddingInline: 15, paddingBlock: 15 }}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', paddingInline:12, paddingBlock: 5, alignItems:'center'}}>
          <Pressable style={styleContainer.setasMes}
          onPress={() => {setDataAtual(
              new Date(dataAtual.setMonth(dataAtual.getMonth() - 1))
            )
          }}
          >
            <TrazerIcones
            grupo_icone="FontAwesome6"
            import_nome="arrow-left"
            cor={colors.white}
            tamanho={width * 0.06}
            />
          </Pressable>

          <Pressable
          onPress={() => {
            setMostrarPicker(true)
          }}
          >
            <View>
              <Text style={styleContainer.dataResumo}>{dataAtual.toLocaleDateString('pt-BR', {month: 'long', year: 'numeric'}).replace(/\sde\s/g, ' ')}</Text>
            </View>
          </Pressable>
          
          <Pressable style={styleContainer.setasMes}
          onPress={() => {setDataAtual(
              new Date(dataAtual.setMonth(dataAtual.getMonth() + 1))
            )
          }}
          >
            <TrazerIcones
            grupo_icone="FontAwesome6"
            import_nome="arrow-right"
            cor={colors.white}
            tamanho={width * 0.06}
            />
          </Pressable>

          {
            mostrarPicker &&
            <ModalSelecionarMes/>
          }
        </View>

        <View style={styleContainer.containerGeral}>
          <View style={[styleContainer.containerGanhos, {paddingBottom: 25}]}>
            <View style={styleContainer.containerTitle}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={[
                    styleContainer.textTitle,
                    {
                      paddingInline: 13
                    },
                  ]}
                >
                  Resultado Mês
                </Text>
              </View>
            </View>

            <View style={{gap: 28}}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{flex: 1}}>
                  <PieAutoFocusChart
                  listaValores={listaValoresChart}

                  />
                </View>

                <View style={styleContainer.containerDescResultado}>
                  <View>
                    <View style={styleContainer.containerDescricaoResultado}>
                      <View style={[styleContainer.pontoResultadoMes, {backgroundColor: colors.green}]}/>
                      <Text style={styleContainer.textoDescResultadoMes}>Ganhos</Text>
                    </View>

                    <Text style={[styleContainer.textGanho, {alignSelf: 'flex-start'}]}>
                      R${" "}
                      {valorTotalGanho.toLocaleString("pt-BR", {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </Text>
                  </View>

                  <View>
                    <View style={styleContainer.containerDescricaoResultado}>
                      <View style={[styleContainer.pontoResultadoMes, {backgroundColor: colors.red}]}/>
                      <Text style={styleContainer.textoDescResultadoMes}>Gasto</Text>
                    </View>

                    <Text style={[styleContainer.textGasto, {alignSelf: 'flex-start'}]}>
                      R${" "}
                      {valorTotalGasto.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </Text>
                  </View>

                </View>
              </View>

              <View style={[styleContainer.containerResultadoValor, {backgroundColor: valorTotalGanho - valorTotalGasto >= valorTotalGasto? colors.greenSoft:colors.redSoft}]}>
                <Text style={{color: valorTotalGanho - valorTotalGasto >= valorTotalGasto? colors.green:colors.red, fontFamily: fonts.bodyBold, fontSize:20}}>
                  {valorTotalGanho - valorTotalGasto >= valorTotalGasto? 'Sobrou':'Faltou'}
                </Text>

                <Text style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 22,
                  color: valorTotalGanho - valorTotalGasto >= valorTotalGasto? colors.green:colors.red
                  }}>
                  R$ {(valorTotalGanho - valorTotalGasto).toLocaleString("pt-BR", {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                </Text>
              </View>
            </View>
            </View>
{/*  */}
          <View style={styleContainer.containerGanhos}>
            <View style={styleContainer.containerTitle}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FontAwesome6 name="arrow-up" size={20} color={colors.green} />
                <Text
                  style={[
                    styleContainer.textTitle,
                    {
                      // color: "#2a922a",
                      paddingInline: 13
                    },
                  ]}
                >
                  Ganhos
                </Text>
              </View>

              {dadosMovimentacoes && (
                <Text
                  style={[
                    styleContainer.textTitle,
                    { color: colors.green },
                    { fontSize: 17 },
                  ]}
                >
                  R${" "}
                  {valorTotalGanho.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
              )}
            </View>

            <View style={{ gap: 17, paddingBottom: 6 }}>
              {dadosMovimentacoes.map((dado) => {
                console.log(dado)
                if (dado.tipo_movimentacao == 1)
                  return (
                    <Pressable onPress={() => router.push({
                      pathname: '/(detalhe_movimento)/verMovimentoDetalhado',
                      params: {
                              id: dado.id,
                              recorrenteParam: dado.recorrente
                              }
                      })}
                      key={dado.id}>
                    <View
                      style={styleContainer.containerConteudoOut}
                    >
                      <View style={styleContainer.iconMovimentacaoGanho}>
                        <TrazerIcones
                        grupo_icone={dado.grupo_icone}
                        import_nome={dado.import_icone}
                        cor={colors.green}
                        tamanho={width * 0.041}
                        />
                      </View>

                      <View style={styleContainer.containerConteudoIn}>
                        <Text
                          style={styleContainer.textConteudoTitulo}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {dado.titulo}
                        </Text>

                        {dado.data_emitida && (
                          <Text style={styleContainer.textConteudoDesc}>
                            {new Date(dado.data_emitida).toLocaleDateString('pt-BR')}
                          </Text>
                        )}
                      </View>

                      <Text style={styleContainer.textGanho}>
                        R$ {dado.valor?.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </Text>
                    </View>
                    </Pressable>
                  );
              })}
            </View>

            {dadosMovimentacoes &&
            dadosMovimentacoes.find(
              (elemento) => elemento.tipo_movimentacao === 1,
            ) ? (
              <Link href="/" style={[styleContainer.textVerMais, {color: colors.green}]}>
                Ver Mais
              </Link>
            ) : null}
          </View>

          <View style={styleContainer.containerGastos}>
            <View style={styleContainer.containerTitle}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <FontAwesome6 name="arrow-down" size={20} color={colors.red} />
                <Text
                  style={[
                    styleContainer.textTitle,
                    {
                      paddingInline: 13
                    },
                  ]}
                >
                  Gastos
                </Text>
              </View>

              <Text
                style={[
                  styleContainer.textTitle,
                  { color: colors.red },
                  { fontSize: 17 },
                ]}
              >
                R$ {" "}
                {dadosMovimentacoes
                  .filter((item) => item.tipo_movimentacao === 2)
                  .reduce((a, item) => a + (item.valor_parcela? item.valor_parcela:item.valor), 0)?.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Text>
            </View>

            <View style={{ gap: 17, paddingBottom: 6 }}>
              {dadosMovimentacoes.map((dado) => {
                if (dado.tipo_movimentacao == 2)
                  return (
                    <Pressable onPress={() => router.push({
                      pathname: '/(detalhe_movimento)/verMovimentoDetalhado',
                      params: {
                              id: dado.id
                              }
                      })}
                      key={dado.id}>
                    <View
                      style={styleContainer.containerConteudoOut}
                    >
                      <View style={styleContainer.iconMovimentacaoGasto}>
                        <TrazerIcones
                        grupo_icone={dado.grupo_icone}
                        import_nome={dado.import_icone}
                        cor={colors.red}
                        tamanho={width * 0.041}
                        />
                      </View>

                      <View style={styleContainer.containerConteudoIn}>
                        <Text
                          style={styleContainer.textConteudoTitulo}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {dado.titulo}
                        </Text>

                          <View style={{flexDirection: 'row', alignContent: 'center', gap: 7.5}}>
                            {dado.data_emitida && (
                              <Text style={styleContainer.textConteudoDesc}>
                                {new Date(dado.data_emitida).toLocaleDateString('pt-BR')}
                              </Text>
                            )}

                            {dado.parcelas_restantes && dado.parcelas_restantes != 0?
                              <Text style={[styleContainer.textConteudoDesc]}>
                                {dado.parcelas_pagas} de {dado.parcelas_restantes}
                              </Text>
                            :null}
                          </View>
                        </View>

                      <Text style={styleContainer.textGasto}>
                        R$
                        {
                          dado.valor_parcela?
                          (dado.valor_parcela?.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }))
                          :
                          (dado.valor?.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }))
                        }
                      </Text>
                    </View>
                    </Pressable>
                  );
              })}
            </View>
            {dadosMovimentacoes &&
            dadosMovimentacoes.find(
              (elemento) => elemento.tipo_movimentacao === 2,
            ) ? (
              <Link href="/" style={[styleContainer.textVerMais, {color: colors.red}]}>
                Ver Mais
              </Link>
            ) : null}
          </View>
        </View>
      </View>

    </ScreenWrapper>
    <ActionMovimentacao />
    </>
  );
  
  
  function ModalSelecionarMes(){
    const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
    const dataAtualFormat = dataAtual.toLocaleDateString('pt-BR', {month: 'short', year: 'numeric'})
    const [dataModal, setDataModal] = useState<Date>(new Date())


    const styleModal = StyleSheet.create({
    backdropClick: {
      ...StyleSheet.absoluteFill,
      backgroundColor: colors.background,
      opacity: 0.9
    },
    containerConteudo: {
      gap: 35
    },
    containerData: {
      backgroundColor: colors.border,
      marginInline: 20,
      marginTop:25,
      paddingInline: 35,
      paddingBlock: 25,
      borderRadius: 13,
    },
    textoAno: {
      color: colors.text,
      fontSize: 24,
      fontFamily: fonts.displayBold
    },

    containerMes: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: 18
    },

    mesBt: {
      width: '20%',
      paddingBlock: 11,
      borderRadius: 20,
      alignItems: 'center'
    },
    mesTexto: {
      color: colors.text,
      fontFamily: fonts.displayBold,
      fontSize: 16.5
    }
    })
    
    return(
      <Modal
      animationType="fade"
      transparent={true}
      visible={mostrarPicker}
      onRequestClose={() => setMostrarPicker(false)}
      >
      <Pressable style={styleModal.backdropClick}
      onPress={()=>setMostrarPicker(false)}/>

      <View style={styleModal.containerData}>
        <View style={styleModal.containerConteudo}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
            <Pressable
            onPress={() => {
              setDataModal(new Date(dataModal.setFullYear(dataModal.getFullYear() - 1)))
            }}
            >
              <TrazerIcones
              grupo_icone="FontAwesome6"
              import_nome="arrow-left"
              cor={colors.white}
              tamanho={width * 0.06}
              />
            </Pressable>

            <Text style={styleModal.textoAno}>
              {dataModal.getFullYear()}
            </Text>

            <Pressable
            onPress={() => {
              setDataModal(new Date(dataModal.setFullYear(dataModal.getFullYear() + 1)))
            }}
            >
              <TrazerIcones
              grupo_icone="FontAwesome6"
              import_nome="arrow-right"
              cor={colors.white}
              tamanho={width * 0.06}
              />
            </Pressable>
          </View>

          <View style={styleModal.containerMes}>
            {
              meses.map((item, indice) => (
                <Pressable key={item}
                onPress={() => {
                  setDataAtual(new Date(dataModal.getFullYear(), indice))
                  setMostrarPicker(false)
                }}
                style={[styleModal.mesBt, {backgroundColor: (dataAtualFormat.split('.')[0]).toLowerCase() == item.toLowerCase() && dataModal.getFullYear() == dataAtual.getFullYear()? colors.purple:null}]}>
                  <Text style={styleModal.mesTexto}>
                    {item}
                  </Text>
                </Pressable>
              ))
            }
          </View>
        </View>
      </View>
    </Modal>
    )
  }
}

const styleContainer = StyleSheet.create({
  setasMes: {
    padding: 10,
    backgroundColor: colors.surfaceRaised,
    borderRadius: 12
  },
  containerDescResultado: {
    alignContent: 'flex-start',
    flex: 1,
    gap: 20
  },
  containerDescricaoResultado: {
    flexDirection:'row',
    alignItems: 'center',
    gap: 7,
  },
  pontoResultadoMes: {
    width: '4.5%',
    aspectRatio: 1,
    borderRadius: 100
  },
  textoDescResultadoMes: {
    color: colors.textMuted,
    fontFamily: fonts.bodySemiBold
  },

  containerResultadoValor: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingInline: 15,
    paddingBlock: 10,
    borderRadius: 13,
    alignItems: 'center'
  },
  /////////
  containerGeral: {
    paddingBlock: 20,
    gap: 24,
  },
  dataResumo: {
    fontFamily: fonts.displayBold,
    color: colors.text,
    fontSize: 24,
    paddingInline: 10,
    paddingBlock: 5,
  },
  iconMovimentacaoGanho: {
    width: 40,
    paddingInline: 10,
    alignSelf: "center",
    backgroundColor: colors.greenSoft,
    aspectRatio: 1,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  iconMovimentacaoGasto: {
    width: 40,
    paddingInline: 10,
    alignSelf: "center",
    backgroundColor: colors.redSoft,
    aspectRatio: 1,
    borderRadius: 100,
    alignItems: "center",
    justifyContent: "center",
  },

  containerPendencias: {
    backgroundColor: "#e6ba5c",
    width: "100%",
    borderRadius: 12,
    padding: 15,
    rowGap: 20,
  },
  containerGanhos: {
    backgroundColor: colors.surface,
    width: "100%",
    borderRadius: 18,
    paddingInline: 17.5,
    paddingBlock: 18,
    rowGap: 16,
  },
  containerGastos: {
    backgroundColor: colors.surface,
    width: "100%",
    borderRadius: 18,
    padding: 16,
    rowGap: 16,
  },
  containerTitle: {
    justifyContent: "space-between",
    flexDirection: "row",
    textAlign: "center",
    alignItems: "center",
    paddingBottom: 5,
    paddingInline: 5,
  },
  containerConteudoOut: {
    flexDirection: "row",
    backgroundColor: colors.surfaceRaised,
    paddingBlock: 10,
    paddingInline: 10.7,
    borderRadius: 14,
    alignItems: "center",
    width: "100%",
  },
  containerConteudoIn: {
    flex: 1,
    paddingInline: 7,
  },

  textTitle: {
    fontFamily: fonts.displaySemiBold,
    color: colors.text,
    fontSize: 16,
    textAlign: "center",
  },
  textConteudoTitulo: {
    fontFamily: fonts.bodyBold,
    color: colors.text,
    fontSize: 15,
  },
  textConteudoDesc: {
    fontFamily: fonts.bodyMedium,
    color: colors.textMuted,
    alignSelf: "flex-start",
    fontSize: 12.2,
    width: "auto",
    letterSpacing: 0.23
  },
  textGanho: {
    fontFamily: fonts.bodyBold,
    color: colors.green,
    fontSize: 15.5,
    textAlign: "right",
    alignSelf: "center",
    flexShrink: 0,
  },
  textGasto: {
    fontFamily: fonts.bodyBold,
    color: colors.red,
    fontSize: 15.5,
    textAlign: "right",
    alignSelf: "center",
    flexShrink: 0,
  },
  textVerMais: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    justifyContent: "center",
    textAlign: "center",
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingTop: 10,
  }
});
