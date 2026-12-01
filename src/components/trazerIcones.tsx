import FontAwesome from "@expo/vector-icons/FontAwesome";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useWindowDimensions } from "react-native";



export function TrazerIcones({grupo_icone, import_nome, cor}: {grupo_icone: string, import_nome: string, cor: string}) {
    const { width } = useWindowDimensions()


    if (grupo_icone == 'FontAwesome6'){
        return (
        <FontAwesome6
        name={import_nome as keyof typeof FontAwesome6.glyphMap}
        size={width * 0.08}
        color={cor}
        />
        )
    }
    else if (grupo_icone == 'FontAwesome'){
        return (
        <FontAwesome
        name={import_nome as keyof typeof FontAwesome.glyphMap}
        size={width * 0.08}
        color={cor}
        />
        )
    }
    else if (grupo_icone == 'Ionicons'){
        return (
        <Ionicons
        name={import_nome as keyof typeof Ionicons.glyphMap}
        size={width * 0.08}
        color={cor}
        />
        )
    }
}