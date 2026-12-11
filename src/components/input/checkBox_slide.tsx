import { useState } from "react";
import { FieldValues } from "react-hook-form";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";


export function InputCheckboxSlide <T extends FieldValues>(){
    const [checked, setChecked] = useState(false)

    return (
        <TouchableOpacity
        activeOpacity={1}
        onPress={() => {setChecked(!checked)}}
        >
        <View style={[styleContainer.mainBox, checked? styleContainer.mainBoxChecked : styleContainer.mainBoxUnchecked]}>
                <View style={[styleContainer.containerBox, checked? styleContainer.boxCheckedContent : styleContainer.boxUncheckedContent]}>

                </View>
        </View>
        </TouchableOpacity>
    )
}

const styleContainer = StyleSheet.create({
    mainBox: {
        // width: '10%',
        // aspectRatio: 1,
        paddingBlock: 5,
        paddingInline: 8,
        borderRadius: 25
    },
    mainBoxChecked: {
        backgroundColor: 'green',
    },
    mainBoxUnchecked: {
        backgroundColor: 'red',
    },

    containerBox: {
        width: '10%',
        // padding: 15,
        borderRadius: 50,
        aspectRatio: 1
    },

    boxCheckedContent: {
        backgroundColor: 'white',
    },
    boxUncheckedContent: {
        backgroundColor: 'black',
        alignSelf: 'flex-end'
    }
})