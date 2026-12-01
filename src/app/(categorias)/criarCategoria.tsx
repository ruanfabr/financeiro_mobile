import { HeaderVoltar } from "@/components/HeaderVoltar";
import { InputSelect } from "@/components/input/InputSelect";
import { InputText } from "@/components/input/InputText";
import { ScreenWrapper } from "@/components/ScreenWrapper";
import { colors } from "@/theme/colors";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Ionicons from '@expo/vector-icons/Ionicons';
import { zodResolver } from "@hookform/resolvers/zod";
import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { View, Text, useWindowDimensions, StyleSheet, Pressable } from "react-native";
import z from "zod";
import { TrazerIcones } from "@/components/trazerIcones";


const categoriaCadastroSchema = z.object({
    nomeCategoria: z.string().min(3, "nome precisa ter no mínimo 3 caracteres"),
    tipoMovimentacao: z.number().min(1, "valor não pode ser menor que 1").max(3, "valor não pode ser maior que 3").nonnegative(),
    ione: z.string().nullish(),
    criadaEm: z.string()
})

type categoriaCadastro = {
    id: number;
    nomeCategoria: string;
    tipoMovimentacao: number;
    icone: string;
    dtCriada: string;
}

type dbIcones = {
    id: string;
    grupo_icone: string;
    import_name: string;
    nome_icone: string;
}

type categoriaCadastroForm = z.infer<typeof categoriaCadastroSchema>;

const opcoesTipoMovimentacao = [
    { label: "Ganho", value: 1 },
    { label: "Gasto", value: 2 },
    { label: "Ganho e Gasto", value: 3 },
]

export default function CriarCategoria() {

    const {width} = useWindowDimensions()
    const [listaIcones, setListaIcones] = useState<dbIcones[]>([])
    const [iconeSelecionado, setIconeSelecionado] = useState<dbIcones | null>(null)

    const db = useSQLiteContext()

    useFocusEffect(
        useCallback(() => {
            async function listarIcones(){
                const resultListaIcones = await db.getAllAsync<dbIcones>(
                    `
                    SELECT
                        id,
                        grupo_icone,
                        import_name,
                        nome_icone
                    FROM icones
                    `
                )
                console.log(resultListaIcones)
                setListaIcones(resultListaIcones)
            }
            listarIcones()
        }, [])
    )

    const {
        control,
        clearErrors,
        handleSubmit,
        reset,
        watch,
        formState: { errors }
    } = useForm<categoriaCadastroForm>({
        resolver: zodResolver(categoriaCadastroSchema),
        mode: "onSubmit",
        reValidateMode: "onSubmit"
    })

    return(
        <ScreenWrapper>
        <View style={{ flex: 1, paddingInline: 15, paddingBlock: 15 }}>
        <HeaderVoltar titulo="Criar Categoria"/>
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


                <View style={{padding: 15, backgroundColor: colors.surface}}>
                    {
                    iconeSelecionado?
                    <TrazerIcones
                    grupo_icone={iconeSelecionado?.grupo_icone}
                    import_nome={iconeSelecionado?.import_name}
                    cor={colors.purple}
                    />
                    :
                    null
                    }
                </View>
                <View style={styleContainer.listaIconeContainer}>
                    {
                        listaIcones.map((icone) => {
                            return(
                                <Pressable
                                onPress={() => {
                                    setIconeSelecionado(icone)
                                }}
                                style={[styleContainer.iconeComponent, {backgroundColor: icone.id == iconeSelecionado?.id? colors.purpleSoft:null}]}
                                key={icone.id}
                                >
                                <TrazerIcones
                                grupo_icone={icone.grupo_icone}
                                import_nome={icone.import_name}
                                cor={icone.id == iconeSelecionado?.id? colors.purple:colors.textFaint}
                                />
                                </Pressable>
                            )
                        })
                    }
                </View>
            </View>
        </View>
        </ScreenWrapper>
    )
}


const styleContainer = StyleSheet.create({
    containerInputs: {
        rowGap: 28
    },

    listaIconeContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        columnGap: 5.3,
        rowGap: 7
    },
    iconeComponent: {
        width: '15.4%',
        padding: 8,
        backgroundColor: colors.surface,
        borderRadius: 7,
        alignItems: 'center'
    }
})