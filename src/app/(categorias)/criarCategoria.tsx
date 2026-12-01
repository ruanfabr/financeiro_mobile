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
import { View, Text, useWindowDimensions, StyleSheet } from "react-native";
import z from "zod";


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
            <View>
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
                    <Text>
                        teste
                    </Text>
                </View>

                <View style={styleContainer.listaIconeContainer}>
                    {
                        listaIcones.map((icone) => {
                            if(icone.grupo_icone == 'FontAwesome6'){
                            return(
                                <View
                                key={icone.import_name}
                                >
                                    <FontAwesome6
                                    name={icone.import_name as keyof typeof FontAwesome6.glyphMap}
                                    size={width * 0.08}
                                    color={colors.textFaint}
                                    />
                                </View>
                            )
                            }
                            else if (icone.grupo_icone == 'FontAwesome'){
                            return(
                                <View
                                key={icone.import_name}
                                >
                                    <FontAwesome
                                    name={icone.import_name as keyof typeof FontAwesome.glyphMap}
                                    size={width * 0.08}
                                    color={colors.textFaint}
                                    />
                                </View>
                            )
                            }
                            else if (icone.grupo_icone == 'Ionicons'){
                            return(
                                <View
                                key={icone.import_name}
                                >
                                    <Ionicons
                                    name={icone.import_name as keyof typeof Ionicons.glyphMap}
                                    size={width * 0.08}
                                    color={colors.textFaint}
                                    />
                                </View>
                            )
                            }
                        })
                    }
                </View>
            </View>
        </View>
        </ScreenWrapper>
    )
}


const styleContainer = StyleSheet.create({

    listaIconeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around'
    }
})