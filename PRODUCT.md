# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React com TypeScript, Vite, React Router, Tailwind CSS, Dexie (IndexedDB), date-fns, Recharts, Zod, Vitest e ESLint, com service worker próprio. Hospedagem no GitHub Pages.

## Users

Uma pessoa cuidando do próprio dinheiro, quase sempre no celular. Dois momentos principais:

- No fim do dia, com calma, lançando vários gastos de uma vez.
- Ao conferir o mês, para ver para onde o dinheiro foi.

Registrar um gasto na hora da compra acontece, mas é secundário.

## Product Purpose

PWA de finanças pessoais para registrar entradas e saídas e descobrir qual falcatrua sumiu com o salário. Deu certo quando a pessoa lança o dia sem esforço e entende o mês de relance.

## Positioning

Extremamente simples e só da pessoa: sem login, sem servidor, com os dados guardados apenas no aparelho.

## Operating Context

- Quatro telas: Resumo, Histórico, Novo lançamento e Ajustes.
- O período alterna entre dia, semana (domingo a sábado), mês e ano.
- Funciona sem internet e pode ser instalado na tela inicial.

## Capabilities and Constraints

- Saldo da conta no mês atual, informado pela pessoa e atualizado pelos lançamentos. Recomeça do zero todo dia 1º.
- Lançamentos, categorias, recorrências mensais, filtros, gráficos e backup em JSON.
- Interface em português, moeda em real (R$), valores em centavos inteiros.
- Telas a partir de 360 px.
- Componentes próprios sempre que possível, inclusive select e calendário, sobre a base nativa do navegador e sem biblioteca de componentes.
- Fora do escopo: login, backend, integração com bancos, orçamento e metas, várias moedas, anexos e notificações.

## Brand Commitments

- Nome: FalcaTrust.
- Cor base: #A62EBA.
- Tema claro e escuro, com escolha manual. O padrão segue o sistema.
- Animações com curvas `cubic-bezier`.
- Saídas em vermelho, sempre com sinal e ícone.
- Humor de "falcatrua" nos textos do app inteiro.
- Não pode parecer banco, planilha, algo infantil nem um painel cheio de cartões e gradientes.

## Evidence on Hand

O ícone do app (`public/icone.svg`) é um F com um pedaço sumindo na diagonal, a mesma direção da seta de saída. Não há dados reais. Todo lançamento mostrado em prévias é fictício.

## Product Principles

1. O quanto há na conta vem primeiro; o resto explica para onde o dinheiro foi.
2. Lançar vários gastos seguidos não pode cansar.
3. O humor está nas palavras e nunca atrapalha ler um valor ou corrigir um erro.
4. Nada depende só da cor para ser entendido.

## Accessibility & Inclusion

- Contraste WCAG AA nos textos, nos dois temas.
- Alvos de toque de pelo menos 44 px.
- Entrada e saída distintas sem depender da cor.
- Respeito a `prefers-reduced-motion`.
