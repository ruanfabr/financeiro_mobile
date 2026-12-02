import { HeaderVoltar } from "@/components/HeaderVoltar";
import { InputText } from "@/components/input/InputText";
import { ScreenWrapper } from "@/components/ScreenWrapper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocalSearchParams } from "expo-router";
import { useForm } from "react-hook-form";
import { View } from "react-native";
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

type diasMesType = { label: string, value: string }
const diasMes: diasMesType = []
for (let i = 1; i < 31; i++){
    diasMes.push({label: i, value: i})
}

export default function AdministrarCartao(){

    const { idCartao } = useLocalSearchParams<localParamsType>()
    console.log(diasMes)
    const {
        control,
        clearErrors,
        handleSubmit,
        reset,
        watch,
        formState: { errors }
    } = useForm<cartaoSchemaType>({
        resolver: zodResolver(cartaoSchema),
        mode: "onSubmit",
        reValidateMode: "onSubmit",
    })

    return(
        <ScreenWrapper>
            <View style={{ flex: 1, paddingInline: 15, paddingBlock: 15 }}>
            <HeaderVoltar titulo={idCartao? 'Editar Cartão':'Adicionar Cartão'}/>

                <View>
                    <InputText
                    control={control}
                    name="nomeCartao"
                    label="Nome do Cartão"
                    clearErrors={clearErrors}
                    placeholder="Nome do Cartão"
                    error={errors.nomeCartao?.message}
                    />

                    
                </View>
            </View>
        </ScreenWrapper>
    )
}