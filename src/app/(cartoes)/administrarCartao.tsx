import { HeaderVoltar } from "@/components/HeaderVoltar";
import { ButtonComponent } from "@/components/input/Button";
import { InputSelect } from "@/components/input/InputSelect";
import { InputText } from "@/components/input/InputText";
import { ModalUp } from "@/components/modalUp";
import { ScreenWrapper } from "@/components/ScreenWrapper";
import { colors } from "@/theme/colors";
import { fonts } from "@/theme/typography";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Pressable, StyleSheet, Text, View } from "react-native";
import z from "zod";


type localParamsType = {
    idCartao: string;
}

const cartaoSchema = z.object({
    nomeCartao: z.string().min(3, "Pelo menos 3 caracteres"),
    diaFechamento: z.string().min(1, "Data inválida"),
    diaVencimento: z.string().min(1, "Data inválida"),
})

type cartaoSchemaType = z.infer<typeof cartaoSchema>

type diasMesType = { dia: string }
const diasMes: diasMesType[] = []
for (let i = 1; i <= 31; i++){
    diasMes.push({dia: String(i)})
}

type campoDataType = 'diaFechamento' | 'diaVencimento'
type infoCartaoType = {
    nomeCartao: string;
    dt_fechamentoFatura: string;
    dt_vencimentoFatura: string;
}

export default function AdministrarCartao(){

    const router = useRouter();
    const db = useSQLiteContext();
    const sheetRef = useRef<BottomSheetModal>(null);
    const { idCartao } = useLocalSearchParams<localParamsType>();
    const [campoData, setCampoData] = useState<campoDataType>('diaFechamento')
    const [infoCartao, setInfoCartao] = useState<infoCartaoType | null>(null);
    const {
        control,
        clearErrors,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors }
    } = useForm<cartaoSchemaType>({
        resolver: zodResolver(cartaoSchema),
        mode: "onSubmit",
        reValidateMode: "onSubmit",
    })

    function selecionarDia(campo: campoDataType) {
        setCampoData(campo)
        sheetRef.current?.present()
    }

    useFocusEffect(
        useCallback(() => {
            async function infoBanco(){
                const info = await db.getFirstAsync<infoCartaoType>(
                    `
                    SELECT
                        nome_cartao as nomeCartao
                        ,dt_fechamentoFatura
                        ,dt_vencimentoFatura
                    FROM cartoes
                    WHERE id = ?
                    `,
                    idCartao
                )
                setInfoCartao(info?? null)
                reset({
                    nomeCartao: info?.nomeCartao,
                    diaFechamento: info?.dt_fechamentoFatura,
                    diaVencimento: info?.dt_vencimentoFatura
                })
            }
            infoBanco()
        }, [])
    )

    async function criarCartao(data: cartaoSchemaType){
        await db.runAsync(`
            INSERT INTO cartoes
            (
            nome_cartao,
            dt_fechamentoFatura,
            dt_vencimentoFatura
            )
            values
            (?, ?, ?)
            `,
            data.nomeCartao,
            data.diaFechamento,
            data.diaVencimento
        )
        .then(() => {
            router.back()
        })
        .catch((err) => { console.log(err) })
    }

    async function editarCartao(data: cartaoSchemaType){
        await db.runAsync(`
            UPDATE cartoes
            set nome_cartao = ?, dt_fechamentoFatura = ?, dt_vencimentoFatura = ?
            WHERE id = ?
            `,
            data.nomeCartao,
            data.diaFechamento,
            data.diaVencimento,
            idCartao
        )
    }

    async function exCluirCartao(){
        await db.runAsync(`
            DELETE FROM cartoes
            where id = ?
            `,
            idCartao
        )
    }

    return(
        <ScreenWrapper>
            <View style={{ flex: 1, paddingInline: 15, paddingBlock: 15 }}>
            <HeaderVoltar titulo={idCartao? 'Editar Cartão':'Adicionar Cartão'}/>

                <View style={{gap: 35}}>
                    <View style={styleContainer.cardVisualContainer}>
                        <View style={styleContainer.cardChip}/>
                        <View>
                            <Text style={styleContainer.nomeCartaoCard}>
                                {watch('nomeCartao')??'Nome do cartão'}
                            </Text>

                            <View style={styleContainer.containerDataCard}>
                                <Text style={styleContainer.datasCartaoCard}>
                                    Vence dia {watch('diaVencimento')??0}
                                </Text>
                                <View style={{width: '2%', aspectRatio: 1, borderRadius: 100, backgroundColor:colors.text, alignSelf: 'center'}}/>
                                <Text style={styleContainer.datasCartaoCard}>
                                    Fecha dia {watch('diaFechamento')??0}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={{gap: 25}}>
                        <InputText
                        control={control}
                        name="nomeCartao"
                        label="Nome do Cartão"
                        clearErrors={clearErrors}
                        placeholder="Nome do Cartão"
                        error={errors.nomeCartao?.message}
                        />

                        <View style={{flexDirection: 'row', flex: 1, gap: 15}}>
                            <Pressable
                            style={{flex: 1}}
                            onPress={() => selecionarDia('diaVencimento')}
                            >
                            <View style={{pointerEvents: 'none'}}>
                                <InputText
                                control={control}
                                name="diaVencimento"
                                label="Dia do vencimento"
                                placeholder="Dia do vencimento"
                                clearErrors={clearErrors}
                                />
                            </View>
                            </Pressable>

                            <Pressable
                            style={{flex: 1}}
                            onPress={() => selecionarDia('diaFechamento')}
                            >
                            <View style={{pointerEvents: 'none'}}>
                                <InputText
                                control={control}
                                name="diaFechamento"
                                label="Dia do Fechamento"
                                placeholder="Dia do Fechamento"
                                clearErrors={clearErrors}
                                />
                            </View>
                            </Pressable>
                        </View>
                    </View>
                </View>


            <View style={{marginTop: 'auto', marginBottom: 5}}>
                <ButtonComponent
                label={idCartao? "Editar":"Salvar"}
                onPress={() => {
                    idCartao?
                    handleSubmit(editarCartao, (err) => {console.log(err)})()
                    :
                    handleSubmit(criarCartao, (err) => {console.log(err)})()
                }}
                />
            </View>
            </View>

            <ModalUp
            sheetRef={sheetRef}
            snapPointValue={["38%", "38%"]}
            >
                <View style={styleContainer.containerData}>
                {
                    diasMes.map((item) => (
                            <Pressable style={[styleContainer.componenteDia, {backgroundColor: watch(campoData) == item.dia? colors.purple:colors.surfaceRaised}]}
                            key={item.dia}
                            onPress={() => {
                                setValue(campoData, item.dia)
                                sheetRef.current?.dismiss()
                            }}
                            >
                                <Text style={styleContainer.textoComponenteDia}>
                                    {item.dia}
                                </Text>
                            </Pressable>
                    ))
                }
                </View>
            </ModalUp>
        </ScreenWrapper>
    )
}


const styleContainer = StyleSheet.create({
    // VISUAL CARTÃO
    cardVisualContainer: {
        width: 'auto',
        height: '30%',
        backgroundColor: colors.red,
        borderRadius: 11,
        alignItems: 'center',
        flexDirection: 'row',
        gap:25,
        paddingInline: 25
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

    // MODAL DATA
    containerData: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8
    },

    componenteDia: {
        width: '12%',
        height: 'auto',
        alignItems: 'center',
        padding: 8,
        borderRadius: 9
    },

    textoComponenteDia: {
        color: colors.text,
        fontFamily: fonts.displaySemiBold,
        fontSize: 16.5
    }
})