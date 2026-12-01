import { HeaderVoltar } from "@/components/HeaderVoltar";
import { ScreenWrapper } from "@/components/ScreenWrapper";
import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
import { View } from "react-native";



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
                <HeaderVoltar titulo="Meus Cartões" pressOpcoes={() => console.log('criar cartões')}/>
            </View>
        </ScreenWrapper>
    )
}