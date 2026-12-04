import { useCallback, useMemo, useRef } from "react"
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from "react-native"
import { Controller, Control, FieldValues, Path, UseFormClearErrors } from "react-hook-form"
import { BottomSheetModal, BottomSheetBackdrop, BottomSheetView, BottomSheetBackdropProps } from "@gorhom/bottom-sheet"
import FontAwesome6 from "@expo/vector-icons/FontAwesome6"
import { colors } from "@/theme/colors"
import { fonts } from "@/theme/typography"
import { TrazerIcones } from "../trazerIcones"

type Opcao = {
    label: string;
    value: string | number;
    icone?: string;
    grupo_icone?: string;
    import_name?: string;
}

interface InputSelectProps <T extends FieldValues> {
    control: Control<T>
    name: Path<T>
    label?: string
    error?: string
    clearErrors?: UseFormClearErrors<T>
    tipoSelect?: 'lista' | 'sistemOpt';
    titulo: string
    opcoes: Opcao[]
}

export function InputSelect <T extends FieldValues>({
    control,
    name,
    label,
    error,
    clearErrors,
    tipoSelect = 'lista',
    titulo,
    opcoes,
    }: InputSelectProps<T>) {
    const sheetRef = useRef<BottomSheetModal>(null)
    const snapPoints = useMemo(() => ["55%"], [])
    const { width } = useWindowDimensions()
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

    return (
        <View>
            <Text style={styleComponent.textLabel}>{label}</Text>

            <Controller
            control={control}
            name={name}
            render={({ field: { onChange, value } }) => {
                const selecionado = opcoes.find((opcao) => opcao.value === value)
                
                if (tipoSelect == 'lista'){
                return (
                    <>
                    <Pressable style={styleComponent.campo} onPress={() => sheetRef.current?.present()}>
                        {selecionado ? (
                            <View style={styleComponent.escolhido}>
                                {selecionado.icone && (
                                    <FontAwesome6 name={selecionado.icone} size={18} color={colors.purple} />
                                )}
                                <Text style={styleComponent.textoValor}>{selecionado.label}</Text>
                            </View>
                        ) : (
                            <Text style={styleComponent.textoPlaceholder}>Selecionar</Text>
                        )}
                        <FontAwesome6 name="chevron-down" size={12} color={colors.textMuted} />
                    </Pressable>

                    <BottomSheetModal
                    ref={sheetRef}
                    snapPoints={snapPoints}
                    backdropComponent={renderBackdrop}
                    backgroundStyle={styleComponent.sheetBg}
                    handleIndicatorStyle={styleComponent.handle}
                    >
                        <BottomSheetView style={styleComponent.sheetContent}>
                            <Text style={styleComponent.sheetTitulo}>{titulo}</Text>

                            {opcoes.map((opcao) => {
                                const ativo = opcao.value === value

                                return (
                                    <Pressable
                                    key={opcao.value}
                                    style={[styleComponent.opcaoRow, ativo && styleComponent.opcaoRowAtiva]}
                                    onPress={() => {
                                        onChange(opcao.value)
                                        console.log(opcao.value)
                                        if (error && clearErrors) clearErrors(name)
                                        sheetRef.current?.dismiss()
                                    }}
                                    >
                                        <View style={styleComponent.opcaoEsquerda}>
                                                {
                                                    opcao.grupo_icone && opcao.import_name && 
                                                    <View style={styleComponent.opcaoIcone}>
                                                        <TrazerIcones
                                                        grupo_icone={opcao.grupo_icone}
                                                        import_nome={opcao.import_name}
                                                        tamanho={width * 0.07}
                                                        cor={colors.purple}
                                                        />
                                                    </View>
                                                }
                                            <Text style={[styleComponent.opcaoTexto, ativo && styleComponent.opcaoTextoAtivo]}>
                                                {opcao.label}
                                            </Text>
                                        </View>

                                        {ativo && <FontAwesome6 name="check" size={16} color={colors.purple} />}
                                    </Pressable>
                                )
                            })}
                        </BottomSheetView>
                    </BottomSheetModal>
                    </>
                )
            }
            else {
                return (
                    <>
                    <View style={styleComponentGrade.containerGrade}>
                    {
                    opcoes.map((opcao) => {
                        return (
                        <Pressable key={opcao.label}
                        style={[styleComponentGrade.containerComponente, {backgroundColor: (opcao.label).toLocaleLowerCase() == 'ganho' && opcao.value == value? colors.greenSoft : (opcao.label).toLocaleLowerCase() == 'gasto' && opcao.value == value? colors.redSoft : opcao.value == value? colors.purpleSoft:null}]}
                        onPress={() => {
                            onChange(opcao.value)
                        }}
                        >
                            <View>
                                <Text style={[styleComponentGrade.textoComponente, {color: (opcao.label).toLocaleLowerCase() == 'ganho' && opcao.value == value? colors.green : (opcao.label).toLocaleLowerCase() == 'gasto' && opcao.value == value? colors.red : opcao.value == value? colors.purple: colors.textFaint}]}>
                                    {opcao.label}    
                                </Text>
                            </View>    
                        </Pressable>
                        )})
                    }
                    </View>
                    </>
                )
            }
            }}
            />

            {error && <Text style={styleComponent.errorText}>{error}</Text>}
        </View>
    )
}

const styleComponent = StyleSheet.create({
    textLabel: {
        fontFamily: fonts.bodyBold,
        fontSize: 16,
        color: colors.textMuted,
        paddingLeft: 5,
        paddingBottom: 5
    },

    campo: {
        height: 49,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: colors.surface,
        paddingInline: 12,

        borderWidth: 1,
        borderRadius: 12,
        borderColor: colors.border,
    },

    escolhido: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },

    textoValor: {
        fontFamily: fonts.bodyBold,
        fontSize: 16,
        color: colors.text,
    },

    textoPlaceholder: {
        fontFamily: fonts.bodyMedium,
        fontSize: 16,
        color: colors.textFaint,
    },

    sheetBg: {
        backgroundColor: colors.surface,
    },

    handle: {
        backgroundColor: colors.border,
        width: 40,
    },

    sheetContent: {
        paddingInline: 18,
        paddingBottom: 24,
    },

    sheetTitulo: {
        fontFamily: fonts.displaySemiBold,
        fontSize: 18.5,
        color: colors.text,
        marginBottom: 8,
    },

    opcaoRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingBlock: 13,
        paddingInline: 12,
        borderRadius: 10,
    },

    opcaoRowAtiva: {
        backgroundColor: colors.purpleSoft,
        paddingInline: 12
    },

    opcaoEsquerda: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },

    opcaoIcone: {
        width: 45,
        height: 45,
        borderRadius: 9,
        backgroundColor: colors.purpleSoft,
        alignItems: "center",
        justifyContent: "center",
    },

    opcaoTexto: {
        fontFamily: fonts.bodySemiBold,
        fontSize: 15.5,
        color: colors.text,
    },

    opcaoTextoAtivo: {
        color: colors.purple,
        fontFamily: fonts.bodyBold,
    },

    errorText: {
        fontFamily: fonts.bodyMedium,
        color: colors.error,
        paddingLeft: 6,
        paddingBlock: 2
    }
})


const styleComponentGrade = StyleSheet.create({
    containerGrade:{
        justifyContent: "space-between",
        flexDirection: "row",
        backgroundColor: colors.surface,
        paddingBlock: 3.5,
        paddingInline: 3.5,
        borderRadius: 11
    },

    containerComponente: {
        paddingInline: '6.5%',
        paddingBlock: 8,
        borderRadius: 11,
    },

    textoComponente: {
        fontFamily: fonts.displaySemiBold,
        fontSize: 15
    }
})