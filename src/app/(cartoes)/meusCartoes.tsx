import { HeaderVoltar } from "@/components/HeaderVoltar";
import { ButtonComponent } from "@/components/input/Button";
import { ScreenWrapper } from "@/components/ScreenWrapper";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/typography";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";



type resumoCartoesTP = {
    id: number;
    nomeCartao: string;
    valorGasto: number;
    valorGanho: number;
    dataFatura: string;
}

export default function MeusCartoes(){
    const [resumoCartoes, setResumoCartoes] = useState<resumoCartoesTP[]>([])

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
            async function verMeusCartoes() {
                const resumoCartoesDB = await db.getAllAsync<resumoCartoesTP>(
                    `
                    SELECT
                        c.nome_cartao as nomeCartao
                        ,m.valor
                        ,m.tipo_movimentacao
                    FROM cartoes c
                    left join movimentacoes m on c.id = m.id_cartaoMovimentado
                    `
                )
                setResumoCartoes(resumoCartoesDB)
            }
            verMeusCartoes()
        }, [])
    )

    return(
        <ScreenWrapper>
            <View style={{ flex: 1, paddingInline: 15, paddingBlock: 15}}>
                <HeaderVoltar titulo="Meus Cartões" pressOpcoes={() => sheetRef.current?.present()}/>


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
                            pathname: '/administrarCartao'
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
