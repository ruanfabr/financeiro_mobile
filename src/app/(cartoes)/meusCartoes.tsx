import { HeaderVoltar } from "@/components/HeaderVoltar";
import { ScreenWrapper } from "@/components/ScreenWrapper";
import { colors } from "@/theme/colors";
import { BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetModal } from "@gorhom/bottom-sheet";
import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useMemo, useRef, useState } from "react";
import { Text, View } from "react-native";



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
            <Text>
                oi
            </Text>
            </BottomSheetModal>
        )
    }
}
