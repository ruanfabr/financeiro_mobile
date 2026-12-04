import { HeaderVoltar } from "@/components/HeaderVoltar";
import { ScreenWrapper } from "@/components/ScreenWrapper";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/typography";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";



type resumoBancosTP = {
    id: number;
    nomeCartao: string;
    dt_fechamentoFatura: string;
    dt_vencimentoFatura: string;
    valorGasto: number;
    valorGanho: number;
    dataFatura: string;
}

export default function MeusBancos(){
    const [resumoBancos, setResumoBancos] = useState<resumoBancosTP[]>([])

    const router = useRouter();
    const db = useSQLiteContext();
    const { width } = useWindowDimensions();

    const sheetRef = useRef<BottomSheetModal>(null)
    const snapPoints = useMemo(() => ["24.4%"], [])
    const renderBackdrop = useCallback((props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.55}
        pressBehavior="close"
        />
    ), [])
    
    useFocusEffect(
        useCallback(() => {
            async function verMeusBancos() {
                const resumoBancosDB = await db.getAllAsync<resumoBancosTP>(
                    `
                    SELECT
                        c.id
                        ,c.nome_cartao as nomeCartao
                        ,c.dt_fechamentoFatura
                        ,c.dt_vencimentoFatura
                        ,m.valor
                        ,m.tipo_movimentacao
                    FROM bancos c
                    left join movimentacoes m on c.id = m.id_bancoMovimentado
                    `
                )
                setResumoBancos(resumoBancosDB)
            }
            verMeusBancos()
        }, [])
    )

    return(
        <ScreenWrapper>
            <View style={{ flex: 1, paddingInline: 15, paddingBlock: 15}}>
                <HeaderVoltar titulo="Meus Bancos" pressOpcoes={() => sheetRef.current?.present()}/>

                <View>
                    {
                        resumoBancos.map((item) => (
                            <Pressable
                            key={item.id}
                            onPress={() => {
                                router.push({
                                    pathname: '/administrarBanco',
                                    params: {idCartao: item.id}
                                })
                            }}
                            >
                            <View style={styleContainer.cardVisualContainer}>
                                <View style={styleContainer.cardChip}/>
                                <View>
                                    <Text style={styleContainer.nomeCartaoCard}>
                                        {item.nomeCartao}
                                    </Text>

                                    <View style={styleContainer.containerDataCard}>
                                        <Text style={styleContainer.datasCartaoCard}>
                                            Vence dia {item.dt_vencimentoFatura}
                                        </Text>
                                        <View style={{width: '2%', aspectRatio: 1, borderRadius: 100, backgroundColor:colors.text, alignSelf: 'center'}}/>
                                        <Text style={styleContainer.datasCartaoCard}>
                                            Fecha dia {item.dt_fechamentoFatura}
                                        </Text>
                                    </View>
                                </View>
                            </View>
                            </Pressable>
                        ))
                    }
                </View>

            </View>
            {upModal()}
        </ScreenWrapper>
    )

    function upModal(){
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
                        sheetRef.current?.dismiss()
                        router.push({
                            pathname: '/administrarBanco'
                        })
                    }}>
                        <View style={[styleContainer.iconOpcoes, {backgroundColor: colors.purpleSoft}]}>
                            <FontAwesome6 name="square-plus" size={width * 0.07} color={colors.purple}/>
                        </View>
                        <Text style={[styleContainer.textoOpcoes, {color: colors.text}]}>
                            Adicionar Cartão
                        </Text>
                    </Pressable>
                </BottomSheetView>
            </BottomSheetModal>
        )
    }
}


const styleContainer = StyleSheet.create({
    //CARTÃO
    cardVisualContainer: {
        width: 'auto',
        height: '58%',
        backgroundColor: colors.red,
        borderRadius: 11,
        alignItems: 'center',
        flexDirection: 'row',
        gap:25,
        paddingInline: 25,
    },

    cardChip: {
        width: '14%',
        height: '20%',
        backgroundColor: 'yellow',
        borderRadius: 8
    },

    nomeCartaoCard: {
        fontFamily: fonts.displayBold,
        color: colors.text,
        fontSize: 23
    },

    containerDataCard: {
        flexDirection:'row',
        gap: 15
    },

    datasCartaoCard: {
        fontFamily: fonts.bodyBold,
        color: colors.text,
        fontSize: 15
    },


    // MODAL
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

})
