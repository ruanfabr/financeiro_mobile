# Financeiro Mobile

App mobile de organização financeira pessoal: registrar ganhos e gastos, acompanhar parcelas e organizar tudo por categoria. Os dados ficam salvos no próprio aparelho, com SQLite.

> 🚧 **Em desenvolvimento.** O que está sendo feito fica nas [issues](https://github.com/ruanfabr/financeiro_mobile/issues) e nos [milestones](https://github.com/ruanfabr/financeiro_mobile/milestones).

## Funcionalidades

- [x] Lista de ganhos e gastos na tela principal, com navegação entre os meses (cada parcela aparece no mês em que vence)
- [x] Compra parcelada com opção de começar a cobrar no mês seguinte
- [x] Cadastro de ganho e de gasto
- [x] Tela de detalhe da movimentação
- [x] Excluir movimentação
- [x] Editar movimentação (ganho e gasto), com opção de editar só uma parcela ou todas as parcelas da compra
- [x] Acompanhar parcelas (barra de progresso e marcar movimentação como paga ou pendente)
- [x] Gráfico de rosca na tela principal com a proporção entre ganhos e gastos do mês
- [ ] Telas de "ver mais" para ganhos e gastos
- [ ] Gerenciamento de categorias
- [ ] Bancos de crédito (cadastro e lista em andamento)
- [ ] Login

## Tecnologias

- [Expo](https://docs.expo.dev/versions/v58.0.0/) SDK 58 + React Native
- TypeScript
- [Expo Router](https://docs.expo.dev/router/introduction/) para a navegação, baseada em arquivos
- [expo-sqlite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) para o banco local
- [react-hook-form](https://react-hook-form.com/) + [zod](https://zod.dev/) para os formulários e a validação
- [@gorhom/bottom-sheet](https://gorhom.dev/react-native-bottom-sheet/) para os menus que sobem da parte de baixo da tela
- [react-native-gifted-charts](https://gifted-charts.netlify.app/) + [react-native-svg](https://github.com/software-mansion/react-native-svg) para os gráficos
- [react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/) para as animações
- [expo-dev-client](https://docs.expo.dev/versions/v58.0.0/sdk/dev-client/) para rodar o app num development build próprio, em vez do Expo Go

## Como rodar

O que você precisa ter instalado:

- Node.js
- Android Studio (Android SDK e um emulador), ou um celular Android com depuração USB ativada

O projeto usa um **development build** (`expo-dev-client`): um app nativo próprio com as bibliotecas que o projeto usa, no lugar do Expo Go.

Instale as dependências e gere o build no emulador ou no celular conectado:

```bash
npm install
npm run android   # roda npx expo run:android
```

Só é preciso gerar o build de novo quando entrar uma biblioteca nativa nova ou mudar o `app.json`. No dia a dia, basta iniciar o servidor e abrir o app que já está instalado:

```bash
npx expo start --tunnel
```

O `--tunnel` permite conectar o celular mesmo quando ele não está na mesma rede que o computador.

Para instalar uma biblioteca nova, use sempre `npx expo install <lib>`. Esse comando escolhe a versão compatível com o SDK do Expo.

## Estrutura

```
src/
├── app/          # telas (cada arquivo é uma rota do Expo Router)
├── components/   # componentes reutilizáveis (header, botões, inputs...)
├── database/     # conexão com o SQLite e migrations
└── theme/        # cores e fontes
```

## Banco de dados

O banco é criado no aparelho na primeira vez que o app abre. As mudanças no formato do banco são feitas por **migrations** (em `src/database/migrations/`), e o `PRAGMA user_version` controla quais já foram executadas.

- Toda migration nova vai sempre no **final** da lista, em `migrations/index.tsx`.
- Nunca edite, reordene ou remova uma migration que já existe: quem já tem o app instalado não executa ela de novo.

Mais anotações sobre o banco estão em [anotacoes/banco-de-dados.md](anotacoes/banco-de-dados.md).

## Histórico

As mudanças feitas até agora e o motivo de cada uma estão no [CHANGELOG.md](CHANGELOG.md).

## Licença

[MIT](LICENSE)
