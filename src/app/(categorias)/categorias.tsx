import { HeaderVoltar } from "@/components/HeaderVoltar";
import { ScreenWrapper } from "@/components/ScreenWrapper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFocusEffect, useRoute, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite"
import { useCallback, useMemo, useRef, useState } from "react"
import { useForm } from "react-hook-form";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import z from "zod";
import { fonts } from "@/theme/typography";
import { colors } from "@/theme/colors";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import { TrazerIcones } from "@/components/trazerIcones";


const categoriaSchema = z.object({
    descricao_categoria: z.string().min(3, "Pelo menos 3 caracteres"),
    tipo_movimentacao: z.number().max(1).nonnegative(), /*0 gasto, 1 ganho*/
    icone: z.string().nullish()
})

type Categorias = {
    id: number;
    nome_categoria: string;
    tipo_movimentacao: 0 | 1;
    icone: string | null;
    criada_em: string;
    grupo_icone: string;
    import_name: string;
}

type categoriaFormData = z.infer<typeof categoriaSchema>;

export default function Categorias() {
    const router = useRouter()
    const [listaCategorias, setListaCategoria] = useState<Categorias[]>([]);
    const db = useSQLiteContext();
    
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
    
    const { width } = useWindowDimensions()
    
    useFocusEffect(
        useCallback(() => {
            async function definindoListaCategoria(){
                const dataListaCategorias = await db.getAllAsync<Categorias>(
                    `
                    SELECT
                        c.id
                        ,c.nome_categoria
                        ,c.tipo_movimentacao
                        ,c.icone
                        ,c.criada_em
                        ,i.grupo_icone
                        ,i.import_name
                    FROM categorias c
                    LEFT JOIN icones i on c.icone = i.id
                    `
                )
                console.log(dataListaCategorias)
                setListaCategoria(dataListaCategorias)
            }
            definindoListaCategoria();
        }, [])
    )

    return (
        <ScreenWrapper>
        <View style={{ flex: 1, paddingInline: 15, paddingBlock: 15 }}>
            <HeaderVoltar titulo="Categorias" pressOpcoes={() => sheetRef.current?.present()}/>
                <View style={styleContainer.listaCategorias}>
                    {
                        listaCategorias && listaCategorias.length > 0?
                        cardCategoria()
                        :
                        visualListaVazia()
                    }
                </View>
        </View>
        {upModal()}
        </ScreenWrapper>
    )

    function upModal(){
        return (
            <BottomSheetModal
            ref={sheetRef}
            snapPoints={snapPoints}
            backdropComponent={renderBackdrop}
            enableOverDrag={false}
            enableDynamicSizing={false}
            backgroundStyle={{backgroundColor: colors.surface}}
            handleIndicatorStyle={{backgroundColor: colors.border,
                width: 40
            }}
            >
                <BottomSheetView
                style={{paddingInline: 24,paddingBottom: 45, paddingTop: 20, gap: 35}}
                >
                    <Pressable style={styleContainer.btOpcoes} onPress={() => {
                        router.push({
                        pathname: '/administrarCategoria'
                    })
                    sheetRef.current?.dismiss()
                    }}>
                        <View style={[styleContainer.iconOpcoes, {backgroundColor: colors.purpleSoft}]}>
                            <FontAwesome6 name="plus" size={width * 0.05} color={colors.purple}/>
                        </View>

                        <Text style={[styleContainer.textoOpcoes, {color:colors.text}]}>
                            Criar categoria
                        </Text>
                    </Pressable>
                </BottomSheetView>
            </BottomSheetModal>
        )
    }

    function cardCategoria() {
        return (
                listaCategorias.map((item) => {
                return (
                    <Pressable key={item.id}
                    style={styleContainer.componenteCategoria}
                    onPress={() => {
                        console.log(item.id)
                        router.push({
                            pathname:'/administrarCategoria',
                            params: {idCategoria: item.id}
                        })
                    }}
                    >
                        <View style={styleContainer.componenteIconeCategoria}>
                            <TrazerIcones
                            grupo_icone={item.grupo_icone}
                            import_nome={item.import_name}
                            cor={colors.purple}
                            tamanho={width * 0.09}
                            />
                        </View>
                        <Text
                        style={styleContainer.componenteTextoCategoria}
                        >
                            {item.nome_categoria}
                        </Text>
                    </Pressable>
                )
            })
        )
    }

    function visualListaVazia() {
        return (
            <View style={styleContainer.listaVaziaView}>
                <Text style={[styleContainer.listaVaziaText, {fontSize: width * 0.075}]}>
                    Não há nada
                </Text>
            </View>
        )
    }
}


const styleContainer = StyleSheet.create({
    listaCategorias: {
        gap:25,
        paddingInline: 17
    },

    componenteCategoria: {
        backgroundColor: colors.surfaceRaised,
        paddingBlock: 18,
        paddingInline: 18,
        flexDirection: 'row',
        gap: 16,
        borderRadius: 15
    },

    componenteIconeCategoria: {
        // backgroundColor: colors.surfaceRaised
    },

    componenteTextoCategoria: {
        color: colors.text,
        fontFamily: fonts.bodyBold,
        fontSize: 21
    },

    listaVaziaView: {
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },

    listaVaziaText: {
        color: colors.text,
        fontFamily: fonts.displayBold
    },

    btAdicionarCategoria: {
        backgroundColor: colors.purple,
        paddingBlock: 9,
        paddingInline: 15,
        alignContent: 'center',
        justifyContent: 'center',
        aspectRatio: 1,
        elevation: 6
    },

    viewBtCategoria: {
        position: 'absolute',
        bottom: 20,
        right: 18,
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
})