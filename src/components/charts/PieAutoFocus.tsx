import { colors } from "@/theme/colors";
import { fonts } from "@/theme/typography";
import { Text, useWindowDimensions, View } from "react-native";
import { PieChart } from "react-native-gifted-charts";


type listaValores = {
    value: number;
    color: string;
    gradientCenterColor: string;
    focused: boolean
}

export function PieAutoFocusChart({ listaValores } : { listaValores:listaValores[] }){
    const { width } = useWindowDimensions()

    return(
        <View>
            <PieChart
            data={listaValores}
            donut
            showGradient
            sectionAutoFocus
            radius={68}
            innerRadius={53}
            innerCircleColor={colors.background}
            centerLabelComponent={() => (
                <View style={{justifyContent: 'center', alignItems: 'center'}}>
                    <Text style={{color: listaValores.find((item) => item.focused == true)?.color, fontFamily: fonts.displayBold, fontSize: width * 0.04}}>
                        {listaValores.find((item) => item.focused == true)?.value}%
                    </Text>
                </View>
            )}
            />
        </View>
    )
}