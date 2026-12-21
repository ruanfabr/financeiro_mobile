import { colors } from "@/theme/colors"
import { fonts } from "@/theme/typography"
import { Text, Modal, useWindowDimensions } from "react-native"
import { StyleSheet } from "react-native"
import { TrazerIcones } from "./trazerIcones"
import { Pressable } from "react-native"
import { View } from "react-native"
import { useState } from "react"



export function ModalSelecionarMes({ mostrarPickerProp, dataAtual, dataModal, fecharModal, diminuindoData, acrescentadoData, setandoData } : { mostrarPickerProp: boolean, dataAtual:Date, dataModal:Date, fecharModal: ()=>void, diminuindoData: ()=>void, acrescentadoData: ()=>void, setandoData: (mesNumero:number)=>void }){
    const { width } = useWindowDimensions()
    const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
    const dataAtualFormat = dataAtual.toLocaleDateString('pt-BR', {month: 'short', year: 'numeric'})
    const [mostrarPicker, setMostrarPicker] = useState<boolean>(mostrarPickerProp)

    const styleModal = StyleSheet.create({
    backdropClick: {
      ...StyleSheet.absoluteFill,
      backgroundColor: colors.background,
      opacity: 0.9
    },
    containerConteudo: {
      gap: 35
    },
    containerData: {
      backgroundColor: colors.border,
      marginInline: 20,
      marginTop:25,
      paddingInline: 35,
      paddingBlock: 25,
      borderRadius: 13,
    },
    textoAno: {
      color: colors.text,
      fontSize: 24,
      fontFamily: fonts.displayBold
    },

    containerMes: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      gap: 18
    },

    mesBt: {
      width: '20%',
      paddingBlock: 11,
      borderRadius: 20,
      alignItems: 'center'
    },
    mesTexto: {
      color: colors.text,
      fontFamily: fonts.displayBold,
      fontSize: 16.5
    }
    })
    
    console.log(`modal ${mostrarPicker}`)
    return(
      <Modal
      animationType="fade"
      transparent={true}
      visible={mostrarPicker}
      onRequestClose={() => setMostrarPicker(!mostrarPickerProp)}
      >
      <Pressable style={styleModal.backdropClick}
      onPress={()=>fecharModal?.()}/>

      <View style={styleModal.containerData}>
        <View style={styleModal.containerConteudo}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
            <Pressable
            onPress={() => {
            diminuindoData?.()
            }}
            >
              <TrazerIcones
              grupo_icone="FontAwesome6"
              import_nome="arrow-left"
              cor={colors.white}
              tamanho={width * 0.06}
              />
            </Pressable>

            <Text style={styleModal.textoAno}>
              {dataModal.getFullYear()}
            </Text>

            <Pressable
            onPress={() => {
            acrescentadoData?.()
            }}
            >
              <TrazerIcones
              grupo_icone="FontAwesome6"
              import_nome="arrow-right"
              cor={colors.white}
              tamanho={width * 0.06}
              />
            </Pressable>
          </View>

          <View style={styleModal.containerMes}>
            {
              meses.map((item, indice) => (
                <Pressable key={item}
                onPress={() => {
                setandoData?.(indice)
                }}
                style={[styleModal.mesBt, {backgroundColor: (dataAtualFormat.split('.')[0]).toLowerCase() == item.toLowerCase() && dataModal.getFullYear() == dataAtual.getFullYear()? colors.purple:null}]}>
                  <Text style={styleModal.mesTexto}>
                    {item}
                  </Text>
                </Pressable>
              ))
            }
          </View>
        </View>
      </View>
    </Modal>
    )
  }