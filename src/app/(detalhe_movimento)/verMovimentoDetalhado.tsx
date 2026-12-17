import { HeaderVoltar } from "@/components/HeaderVoltar";
import { ScreenWrapper } from "@/components/ScreenWrapper";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/typography";
import { BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { ButtonComponent } from "@/components/input/Button";
import { TrazerIcones } from "@/components/trazerIcones";


type Movimentacoes = {
    id: number;
    titulo: string;
    valor: number;
    valorTotalFatura: number | null;
    descricao: string | null;
    data_emitida: string;
    categoria: number | null;
    recorrente: number;
    qtdParcelaPagas: number;
    quantidade_parcelas: number;
    status_movimentacao: string;
    tipo_movimentacao: number;
    nome_categoria: string | null ;
    grupo_icone: string;
    import_icone: string;

    data_limite_movimentacao: string | null;
    data_ultimo_pagamento: string | null;
    id_bancoMovimentado: number | null;
    ativo: boolean | null;
}

type parcelaMovimentacao = {
    id: number;
    id_movimentacao: number;
    qtdParcelaPagas: number;
    quantidade_parcelas: number;
}

type localSearch = {
    id: string;
    recorrenteParam: string;
}

export default function VerMovimentoDetalhado() {
    const [movimentoPago, setMovimentoPago] = useState(0)
    const sheetRef = useRef<BottomSheetModal>(null)
    const snapPoints = useMemo(() => ["24.4%"], [])
    const renderBackdrop = useCallback(
        (props: BottomSheetBackdropProps) => (
            <BottomSheetBackdrop
            {...props}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            opacity={0.55}
            pressBehavior="close"
            />
        ),
        []
    )

    const router = useRouter()
    const { id, recorrenteParam } = useLocalSearchParams<localSearch>();
    const db = useSQLiteContext();
    const { width } = useWindowDimensions()
    const [dadosMovimento, setDadosMovimento] = useState<Movimentacoes | null>(null)

    useFocusEffect(
        useCallback(() => {
            async function verMovimento() {
                if (recorrenteParam == '1'){
                    const movimento = await db.getFirstAsync<Movimentacoes>(`
                        SELECT
                            m.id
                            ,m.titulo
                            ,m.valor
                            ,m.descricao
                            ,m.data_emitida
                            ,m.categoria
                            ,m.status_movimentacao
                            ,m.tipo_movimentacao
                            ,c.nome_categoria
                            ,c.icone
                            ,i.grupo_icone
                            ,i.import_name as import_icone
                        FROM movimentacoes_recorrentes m
                        JOIN categorias c on m.categoria = c.id
                        JOIN icones i on c.icone = i.id
                        WHERE m.id = ?
                        `, [id]);
                        setDadosMovimento(movimento);
                }
                
                else{
                    const movimento = await db.getFirstAsync<Movimentacoes>(`
                        SELECT
                            m.id
                            ,m.titulo
                            ,m.valor
                            ,m.descricao
                            ,m.data_emitida
                            ,m.categoria
                            ,ifnull(mp.valor_total_fatura, 0) as valorTotalFatura
                            ,ifnull(mp.quantidade_parcelas, 0) as quantidade_parcelas
                            ,m.status_movimentacao
                            ,m.tipo_movimentacao
                            ,c.nome_categoria
                            ,c.icone
                            ,i.grupo_icone
                            ,i.import_name as import_icone
                            ,(
                            SELECT
                            count(*)
                            FROM movimentacoes 
                            where id_movimento_parcelado = m.id_movimento_parcelado
                            and status_movimentacao = 'PG'
                            ) as qtdParcelaPagas
                        FROM movimentacoes m
                        LEFT JOIN movimentoParcelado mp on m.id_movimento_parcelado = mp.id
                        JOIN categorias c on m.categoria = c.id
                        JOIN icones i on c.icone = i.id
                        WHERE m.id = ?
                        `, [id]);
                        setDadosMovimento(movimento);
                }
            }
            verMovimento();
        }, [movimentoPago]) 
    )

    async function excluirMovimento(id: number) {
        await db.runAsync(
            `
            DELETE FROM movimentacoes
            WHERE id = ?
            `,
            id
        )
        .then(() => {
            sheetRef.current?.dismiss()
            router.back()
        })
        .catch((err) => console.log(err))
    }

    async function marcarComoPago(id: number) {
        await db.runAsync(
            `
            UPDATE movimentacoes
            SET status_movimentacao = 'PG'
            WHERE id = ?
            `,
            id
        )
        .then(() => {
            setMovimentoPago(movimentoPago + 1)
            sheetRef.current?.dismiss()
        })
        .catch((err) => console.log(err))
    }

    async function retirarPagamento(id: number) {
        await db.runAsync(
            `
            UPDATE movimentacoes
            set status_movimentacao = 'P'
            WHERE id = ?
            `,
            id
        )
        .then(() => {
            setMovimentoPago(movimentoPago - 1)
        })
    }

    if (dadosMovimento)
    return (
        <ScreenWrapper>
        <View style={{ flex: 1, paddingInline: 15, paddingBlock: 15}}>
        <HeaderVoltar titulo="Detalhe" pressOpcoes={() => sheetRef.current?.present()}/>

            <View style={styleContainer.headerMovimentacao}>
                <View style={[styleContainer.iconMovimento, {backgroundColor: dadosMovimento.tipo_movimentacao == 1? colors.greenSoft : colors.redSoft}]}>
                    <TrazerIcones
                    grupo_icone={dadosMovimento.grupo_icone}
                    import_nome={dadosMovimento.import_icone}
                    tamanho={width * 0.072}
                    cor={dadosMovimento.tipo_movimentacao == 1? colors.green : colors.red}
                    />
                </View>
                <Text style={styleContainer.headerTitulo}>
                    {dadosMovimento.titulo}
                </Text>
            </View>

            <View style={[styleContainer.valorMovimentacao, {backgroundColor: dadosMovimento.tipo_movimentacao == 1? colors.greenSoft : colors.redSoft, borderColor: dadosMovimento.tipo_movimentacao == 1 ? colors.greenLine:colors.redLine}]}>
                <Text style={[styleContainer.valorMovimentacaoText, {color: dadosMovimento.tipo_movimentacao == 1 ? colors.green : colors.red}]}>
                    R$ {dadosMovimento.valor.toLocaleString("pt-BR", {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                </Text>
            </View>

            <View style={styleContainer.bodyBlocos}>

            <View style={styleContainer.innerContainerBloco}>
                <TrazerIcones
                grupo_icone={'FontAwesome6'}
                import_nome={'clock'}
                tamanho={width * 0.05}
                cor={colors.purple}
                />
                <Text style={styleContainer.descCard}>
                    Data
                </Text>
                <Text style={styleContainer.valorCard}>
                    {new Date(dadosMovimento.data_emitida).toLocaleDateString('pt-BR')}
                </Text>
            </View>

            <View style={styleContainer.innerContainerBloco}>
                <TrazerIcones
                grupo_icone={'FontAwesome6'}
                import_nome={'repeat'}
                tamanho={width * 0.05}
                cor={colors.purple}
                />
                <Text style={styleContainer.descCard}>
                    Recorrência
                </Text>
                <Text style={styleContainer.valorCard}>
                    {dadosMovimento.recorrente == 0? "Única" : "Sim"}
                </Text>
            </View>

            <View style={[styleContainer.innerContainerBloco, {width: '100%'}]}>
                <View>
                    {
                        dadosMovimento.quantidade_parcelas || 0 > 0? (
                        <View style={{gap: 16}}>
                            <View style={{flexDirection: "row", justifyContent: "space-between", alignItems: "center"}}>
                                <Text style={styleContainer.descCard}>
                                    Parcelas
                                </Text>
                                <Text style={styleContainer.descCard}>
                                    {dadosMovimento.qtdParcelaPagas} de {dadosMovimento.quantidade_parcelas} Pagas
                                </Text>
                            </View>

                            <View>
                                <View style={styleContainer.barraFaltanteStatusParcela}>
                                <View style={[styleContainer.barraPreenchidaStatusParcela, {width: String(dadosMovimento.qtdParcelaPagas*100/dadosMovimento.quantidade_parcelas) + '%'}]}/>
                                </View>
                            </View>
                        </View>
                        ):(
                        <View>
                            <Text style={styleContainer.descCard}>
                                Não há parcelas
                            </Text>
                        </View>
                        )
                    }
                </View>
            </View>
            {
                dadosMovimento.descricao?

                <View style={[styleContainer.innerContainerBloco, {width: '100%'}]}>
                    <Text style={styleContainer.descCard}>
                        Descrição
                    </Text>

                    <Text style={styleContainer.valorCard}>

                        {dadosMovimento.descricao}
                    </Text>
                </View>
                :
                null
            }
            </View>

        </View>
        
        <View style={styleContainer.botaoPagar}>
            {
                dadosMovimento.status_movimentacao == "PG"?
                <ButtonComponent
                label="Retirar Pago"
                variant="red"
                onPress={() => {retirarPagamento(dadosMovimento.id)}}
                />
                :
                <ButtonComponent
                label="Marcar como Pago"
                variant="green"
                onPress={() => {marcarComoPago(dadosMovimento.id)}}
                />
            }
        </View>

        {upModal()}
        </ScreenWrapper>
    )


    function upModal() {
        if (dadosMovimento)
        return(
            <BottomSheetModal
            ref={sheetRef}
            snapPoints={snapPoints}
            backdropComponent={renderBackdrop}
            enableOverDrag={false}
            enableDynamicSizing={false}
            backgroundStyle={{backgroundColor: colors.surface}}
            handleIndicatorStyle={{backgroundColor: colors.border,
        width: 40}}
            >
                <BottomSheetView style={{paddingInline: 24,paddingBottom: 45, paddingTop: 20, gap: 35}}>
                    <Pressable style={styleContainer.btOpcoes} onPress={() => {
                        router.push({
                        pathname: '/(administrar_movimento)/administrarMovimento',
                        params: {
                            id: dadosMovimento.id,
                            tipoMovimentacaoURL: dadosMovimento.tipo_movimentacao == 1? "Ganho":"Gasto",
                            modoEdit: 'movimento',
                            recorrenteParam: recorrenteParam
                        }
                        })
                        sheetRef.current?.dismiss()
                        }}>
                        <View style={[styleContainer.iconOpcoes, {backgroundColor: colors.purpleSoft}]}>
                            <TrazerIcones
                            grupo_icone="FontAwesome6"
                            import_nome="pencil"
                            tamanho={width * 0.05}
                            cor={colors.purple}
                            />
                        </View>

                        <Text style={[styleContainer.textoOpcoes, {color: colors.text}]}>
                            Editar movimentação
                        </Text>
                    </Pressable>

                    {
                    dadosMovimento.quantidade_parcelas > 0 || dadosMovimento.qtdParcelaPagas > 0?
                    <Pressable style={styleContainer.btOpcoes} onPress={() => {
                        router.push({
                        pathname: '/(administrar_movimento)/administrarMovimento',
                        params: {
                            id: dadosMovimento.id,
                            tipoMovimentacaoURL: dadosMovimento.tipo_movimentacao == 1? "Ganho":"Gasto",
                            modoEdit: 'todasParcelas',
                        }
                        })
                        sheetRef.current?.dismiss()
                        }}>
                        <View style={[styleContainer.iconOpcoes, {backgroundColor: colors.purpleSoft}]}>
                            <TrazerIcones
                            grupo_icone="FontAwesome6"
                            import_nome="pencil"
                            tamanho={width * 0.05}
                            cor={colors.purple}
                            />
                        </View>

                        <Text style={[styleContainer.textoOpcoes, {color: colors.text}]}>
                            Editar Todas as parcelas
                        </Text>
                    </Pressable>
                    :null
                    }

                    <Pressable style={styleContainer.btOpcoes} onPress={() => excluirMovimento(dadosMovimento.id)}>
                        <View style={[styleContainer.iconOpcoes, {backgroundColor: colors.redSoft}]}>
                            <TrazerIcones
                            grupo_icone="FontAwesome6"
                            import_nome="trash"
                            tamanho={width * 0.05}
                            cor={colors.red}
                            />
                        </View>
                        <Text style={[styleContainer.textoOpcoes, {color: colors.red}]}>
                            Excluir movimentação
                        </Text>
                    </Pressable>
                </BottomSheetView>
            </BottomSheetModal>
        )
    }
}



const styleContainer = StyleSheet.create({
    headerMovimentacao: {
        justifyContent: 'flex-start',
        flexDirection: "row",
        // padding: 15,
        paddingBlock: 20,
        gap: 12,
        alignItems: 'center',
    },
    iconMovimento: {
        paddingInline: 20,
        borderRadius: 100,
        aspectRatio: 1,
        width: 75,
        alignSelf: "center",
        justifyContent: "center",
        alignItems: 'center'
    },
    headerTitulo: {
        color: colors.text,
        fontSize: 24.5,
        alignSelf: "flex-start",
        fontFamily: fonts.displaySemiBold,
        alignItems: 'center'
    },


    valorMovimentacao: {
        borderRadius: 15,
        paddingInline: 17,
        paddingBlock: 18,
        borderWidth: 1.5,
        marginBlock: 10
    },

    valorMovimentacaoText: {
        fontSize: 28,
        fontFamily: fonts.displaySemiBold
    },

    bodyBlocos: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 10,
        rowGap: 15,
        marginBlock: 10
    },
    innerContainerBloco: {
        width: '48%',
        backgroundColor: colors.surfaceRaised,
        borderRadius: 12,
        paddingInline: 14,
        paddingBlock: 12,
        gap: 5
    },
    descCard: {
        color: colors.textFaint,
        fontFamily: fonts.bodyBold,
        fontSize: 14
    },
    valorCard: {
        color: colors.text,
        fontFamily: fonts.bodyBold
    },


    textoOpcoes: {
        fontFamily: fonts.bodyBold,
        fontSize: 17
    },
    btOpcoes: {
        flexDirection: 'row',
        alignItems: "center",
        gap: 15
    },
    iconOpcoes: {
        padding: 10,
        borderRadius: 8
    },


    barraFaltanteStatusParcela: {
        backgroundColor: colors.surface,
        height: 9,
        borderRadius: 20
    },
    barraPreenchidaStatusParcela: {
        backgroundColor: colors.purple,
        height: '100%',
        borderRadius: 20
    },


    botaoPagar: {
    marginBlock: 'auto',
    paddingTop: 35,
    paddingBottom: 15,
    paddingInline: 20,
    gap: 25
    }
})