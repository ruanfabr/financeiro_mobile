import { HeaderVoltar } from "@/components/HeaderVoltar";
import { InputSelect } from "@/components/input/InputSelect";
import { InputText } from "@/components/input/InputText";
import { ScreenWrapper } from "@/components/ScreenWrapper";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { View, Text } from "react-native";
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

type categoriaCadastroForm = z.infer<typeof categoriaCadastroSchema>;

const opcoesTipoMovimentacao = [
    { label: "Ganho", value: 1 },
    { label: "Gasto", value: 2 },
    { label: "Ganho e Gasto", value: 3 },
]

export default function CriarCategoria() {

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

                
            </View>
        </View>
        </ScreenWrapper>
    )
}