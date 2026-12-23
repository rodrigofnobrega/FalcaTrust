---
name: FalcaTrust
description: Finanças pessoais em fundo limpo, com roxo no que é ativo ou medido.
colors:
  primaria: "#A62EBA"
  primaria-forte: "#8F249F"
  ativo: "#A62EBA"
  ativo-escuro: "#DE92EC"
  selecao: "#F8E9FB"
  selecao-escuro: "#43204B"
  saida: "#C4152B"
  saida-escuro: "#FF8A91"
  entrada: "#0B6B3A"
  entrada-escuro: "#62D498"
  perigo: "#C4152B"
  perigo-forte: "#A31023"
  fundo: "#FFFFFF"
  fundo-escuro: "#151017"
  superficie: "#F4F0F5"
  superficie-escuro: "#1F1822"
  elevado: "#FFFFFF"
  elevado-escuro: "#2B212F"
  marcador: "#FFFFFF"
  marcador-escuro: "#4A3A4F"
  divisao: "#E6DFE8"
  divisao-escuro: "#3D3141"
  controle: "#877B8C"
  controle-escuro: "#857689"
  texto: "#1F1A21"
  texto-escuro: "#F5F0F6"
  apoio: "#665C69"
  apoio-escuro: "#B9ADBD"
typography:
  total:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "46px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  titulo:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  secao:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.25
  corpo:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.4
  apoio:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  interno: "10px"
  base: "12px"
  folha: "20px"
  pilula: "28px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  margem: "20px"
  lg: "24px"
  xl: "32px"
components:
  botao-primario:
    backgroundColor: "{colors.primaria}"
    textColor: "#FFFFFF"
    rounded: "{rounded.base}"
    height: "48px"
    padding: "0 20px"
  botao-primario-hover:
    backgroundColor: "{colors.primaria-forte}"
  botao-secundario:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "{rounded.base}"
    height: "48px"
    padding: "0 20px"
  botao-perigo:
    backgroundColor: "{colors.perigo}"
    textColor: "#FFFFFF"
    rounded: "{rounded.base}"
    height: "48px"
    padding: "0 20px"
  botao-lancar:
    backgroundColor: "{colors.primaria}"
    textColor: "#FFFFFF"
    rounded: "{rounded.pilula}"
    height: "56px"
    padding: "0 22px 0 18px"
  campo:
    backgroundColor: "{colors.fundo}"
    textColor: "{colors.texto}"
    rounded: "{rounded.base}"
    height: "48px"
    padding: "0 14px"
---

# Design System: FalcaTrust

## Overview

Interface clara e familiar, com muito respiro. O saldo da conta é o maior elemento da tela, e o resto explica para onde o dinheiro foi. A régua de acabamento é o Apple Wallet e o app Saúde: hierarquia evidente, gráficos simples por período e nenhum enfeite.

A personalidade vem do texto e do movimento. O visual não pode lembrar banco, planilha, algo infantil nem um painel cheio de cartões e gradientes.

- Tema claro e escuro. O padrão segue o sistema, e a pessoa pode fixar um deles.
- Conteúdo direto sobre o fundo, separado por espaço e não por caixas.
- Componentes próprios sobre a base nativa do navegador, sem biblioteca.
- Toda mudança de estado é animada com `cubic-bezier`.

### Tokens para o Tailwind

Tailwind 4, em `src/index.css`. O bloco gera classes como `bg-fundo`, `text-saida`, `rounded-base` e `ease-entrada`.

```css
@import "tailwindcss";

@theme static {
  --color-primaria: #A62EBA;
  --color-primaria-forte: #8F249F;
  --color-ativo: light-dark(#A62EBA, #DE92EC);
  --color-selecao: light-dark(#F8E9FB, #43204B);
  --color-saida: light-dark(#C4152B, #FF8A91);
  --color-entrada: light-dark(#0B6B3A, #62D498);
  --color-perigo: #C4152B;
  --color-perigo-forte: #A31023;
  --color-fundo: light-dark(#FFFFFF, #151017);
  --color-superficie: light-dark(#F4F0F5, #1F1822);
  --color-elevado: light-dark(#FFFFFF, #2B212F);
  --color-marcador: light-dark(#FFFFFF, #4A3A4F);
  --color-divisao: light-dark(#E6DFE8, #3D3141);
  --color-controle: light-dark(#877B8C, #857689);
  --color-texto: light-dark(#1F1A21, #F5F0F6);
  --color-apoio: light-dark(#665C69, #B9ADBD);

  --font-sans: Figtree, system-ui, sans-serif;
  --text-total: 46px;
  --text-total--line-height: 1.15;
  --text-total--letter-spacing: -0.03em;
  --text-total--font-weight: 700;
  --text-titulo: 28px;
  --text-titulo--line-height: 1.2;
  --text-titulo--letter-spacing: -0.02em;
  --text-titulo--font-weight: 700;
  --text-secao: 20px;
  --text-secao--line-height: 1.25;
  --text-secao--font-weight: 700;
  --text-corpo: 16px;
  --text-corpo--line-height: 1.4;
  --text-rotulo: 14px;
  --text-rotulo--line-height: 1.4;

  --radius-interno: 10px;
  --radius-base: 12px;
  --radius-folha: 20px;
  --radius-pilula: 28px;

  --shadow-elevado: 0 8px 28px light-dark(rgb(31 26 33 / 0.16), rgb(0 0 0 / 0.5));

  --ease-entrada: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-saida: cubic-bezier(0.4, 0, 1, 1);
  --ease-troca: cubic-bezier(0.65, 0, 0.35, 1);
}

:root {
  color-scheme: light dark;
  --tempo-toque: 120ms;
  --tempo-estado: 200ms;
  --tempo-tela: 320ms;
  --tempo-valor: 480ms;
}

:root[data-tema="claro"] {
  color-scheme: light;
}

:root[data-tema="escuro"] {
  color-scheme: dark;
}
```

As durações são usadas como `duration-(--tempo-estado)`. Sem `data-tema`, vale o tema do sistema.

## Colors

Neutros com um leve tom de roxo e uma única cor de marca. As proporções abaixo são o contraste no tema claro e no escuro.

- **Primária** (`primaria`): preenchimento de ações e barras de gráfico, igual nos dois temas. Texto branco sobre ela: 5,64:1.
- **Ativo** (`ativo`): roxo usado como texto, ícone ou contorno de foco. Sobre o fundo: 5,64:1 e 8,43:1. No escuro, #A62EBA não serve para texto, porque dá só 3,33:1.
- **Seleção** (`selecao`): fundo do item atual na navegação.
- **Saída** (`saida`): 6,02:1 e 8,31:1.
- **Entrada** (`entrada`): 6,61:1 e 10,18:1.
- **Texto** (`texto`): 17,10:1 e 16,70:1. **Apoio** (`apoio`): 6,36:1 e 8,74:1.
- **Controle** (`controle`): contorno de campos e interruptor desligado, com pelo menos 3:1. **Divisão** (`divisao`) é só decorativa e nunca delimita um controle.

**Regra do roxo.** Roxo marca só o que é ativo ou medido: ação principal, item atual, foco e barras.

**Regra da saída.** Saída sempre tem vermelho, sinal de menos e seta para cima. Entrada sempre tem verde, sinal de mais e seta para baixo. Leitores de tela ouvem "Saída" ou "Entrada".

**Regra do saldo.** O saldo da conta usa `texto` e, quando negativo, `saida` com sinal de menos e sem seta, porque não é uma saída. O saldo do período usa sempre `texto`, com o rótulo "Sobrou" ou "Faltou" e sem sinal.

**Regra do erro.** Erro usa o mesmo vermelho da saída, mas sempre com ícone de alerta, mensagem e contorno de 2 px no campo. Nunca usa seta nem sinal.

**Regra dos gráficos.** Os gráficos usam só `primaria`. Cada categoria aparece com nome e valor ao lado da barra, então a cor não precisa identificá-la.

## Typography

Figtree em tudo, nos pesos 400, 500, 600 e 700. Os arquivos da fonte vão no build, importados pelo CSS, para funcionar sem internet.

- **Total** (46/700): saldo da conta. Cai para 40 px a partir de R$ 10.000,00, para caber em 360 px.
- **Título** (28/700): nome da tela e campo de valor.
- **Seção** (20/700): títulos dentro da tela e dos diálogos.
- **Corpo** (16/400): textos e listas. Valores em 600.
- **Rótulo** (14/400 ou 600): apoio, datas e rótulos de campo. Só o eixo dos gráficos e a navegação podem usar 12 ou 13 px.

Todo valor usa `tabular-nums`, para os algarismos ficarem alinhados e não dançarem ao mudar.

## Layout

- Uma coluna, com largura máxima de 360 px na prévia e margem lateral de 20 px.
- Espaços em múltiplos de 4. Entre seções, 32 px acima do título e 8 px abaixo.
- Navegação fixa de 72 px embaixo e botão Lançar 16 px acima dela, no Resumo e no Histórico. O conteúdo reserva espaço para os dois.
- Alvos de toque de pelo menos 44 px. Botões e campos têm 48 px.
- Os elementos fixos respeitam `env(safe-area-inset-*)`.

## Elevation & Depth

Telas são planas. Só tem sombra o que flutua: listas abertas, calendário e botão Lançar usam `shadow-elevado` ou uma sombra mais curta. Diálogos escurecem o fundo com rgb(21 16 23 / 0.5). No tema escuro, a folha tem um contorno de 1 px em `divisao`, porque fica quase da cor do fundo escurecido.

### Movimento

- `ease-entrada`: o que aparece ou chega ao lugar. `ease-saida`: o que some. `ease-troca`: cor, repetição e o espaço que se fecha.
- A saída é sempre mais rápida que a entrada.

- **Botões:** cor em 120 ms. Ao tocar, encolhem para 97%.
- **Listas e calendário:** abrem em 200 ms a partir do campo e fecham em 120 ms.
- **Folha e diálogo:** entram em 320 ms e saem em 200 ms.
- **Troca de tela:** a atual some em 120 ms, parada onde estava, e a nova desliza em 320 ms, no sentido da aba escolhida. Entrar em uma tela de Ajustes avança e voltar retrocede. A navegação e o botão Lançar não se movem.
- **Bloco no lugar de outro**, como a lista e o estado vazio: o antigo some em 120 ms e o novo surge em 320 ms, só com opacidade.
- **Mensagem de erro, aviso e botão condicional:** abrem o próprio espaço em 200 ms e o fecham em 120 ms. Durante a saída, o texto antigo continua visível, sem receber foco nem ser lido.
- **Mudança de valor:** os algarismos do saldo rolam até o novo valor em 480 ms. Ao trocar de período, as barras se ajustam no mesmo tempo.
- **Carregamento:** blocos no formato do conteúdo pulsam a cada 1,4 s, e o conteúdo surge em 320 ms.
- **Lista:** o item novo abre espaço em 320 ms e recebe um destaque roxo que some. O excluído fecha o espaço em 200 ms, junto com o dia que ficou vazio. Os dois esperam a folha sair. Carregar, filtrar, buscar e trocar de período não animam item por item, nem mais de cinco itens de uma vez.

Com `prefers-reduced-motion`, deslocamento, escala, altura, rolagem de algarismos e ajuste de barras são desligados. Ficam só mudanças de cor e opacidade.

Tudo anima com CSS: `@starting-style` na entrada, `transition-behavior: allow-discrete` em diálogos e listas abertas, `grid-template-rows` no espaço. O que o React tira da tela vai dentro do componente `Presenca`, que o segura até a saída acabar. A View Transitions API ficou de fora porque a tela nova não aceita toque enquanto ela roda. Navegador sem suporte mostra o estado final, sem animar.

## Shapes

Cantos médios: 12 px em botões, campos e listas, 10 px no que fica dentro deles e 20 px em folhas e diálogos. Só o botão Lançar e o marcador da navegação são pílulas.

Ícones próprios em SVG, em grade de 24, traço de 2 px e pontas arredondadas. Aparecem com 18, 20 ou 22 px e nunca são emoji ou caractere de texto.

## Components

Todo componente tem os estados normal, hover, foco e pressionado. Os que se aplicam têm também desativado, carregando e erro. O foco é um contorno de 2 px em `ativo`.

- **Botão:** primário, secundário (`superficie`), de texto (`ativo`) e de perigo. Um primário por tela ou diálogo. Desativado usa `superficie` com `apoio`. Carregando mostra um indicador e troca o texto, como "Salvando".
- **Botão Lançar:** pílula de 56 px com ícone e texto, fixa.
- **Campo:** rótulo visível acima, contorno em `controle`. Em foco, contorno de 2 px em `ativo`. O campo de valor é maior, abre o teclado numérico e preenche a partir dos centavos.
- **Escolha de categoria:** botão com aparência de campo que abre uma folha com busca e a lista de categorias.
- **Select:** `select` nativo com aparência de campo, para listas curtas, como o dia do mês. Onde o navegador não deixa mudar a lista aberta, vale a do sistema. Aceita setas, Home, End, Enter, Esc e busca por digitação. O item atual tem cor e ícone de confirmação. Abre para cima quando falta espaço.
- **Calendário:** `popover` com mês de domingo a sábado e dias de 44 px. Aceita setas, Home, End, Page Up e Page Down. Hoje tem contorno; o dia escolhido é preenchido em `primaria`. Tocar no título sobe para a grade de meses e, dela, para a de anos.
- **Seletor de período:** no Resumo, o nome do período é um botão com seta que abre o calendário no nível da aba: dias, semana inteira, meses ou anos. Na semana, a linha é escolhida como um item só, mostra os dias do mês vizinho e marca hoje com sublinhado.
- **Seletor segmentado:** trilho em `superficie` e marcador que desliza. Usado em período e tipo.
- **Interruptor:** 48 por 28 px, em uma linha de 48 px toda tocável.
- **Item de lista:** descrição em destaque, categoria abaixo e valor à direita, com seta e sinal. Sem descrição, a categoria ocupa o lugar dela. Agrupado por dia. O toque abre a edição.
- **Barra de categoria:** nome e valor acima de uma barra de 8 px, proporcional à maior.
- **Folha de lançamento:** `dialog` que sobe da base. Tem "Salvar" e "Salvar e lançar outro", que mantém a data.
- **Diálogo de confirmação:** `dialog` central de até 320 px. Diz o que será perdido, começa com o foco em "Cancelar" e a ação tem o próprio nome, como "Excluir".
- **Navegação:** três itens com ícone e texto. O atual tem marcador em `selecao`, cor `ativo` e peso 600.
- **Estado vazio:** ícone, frase com humor, orientação e, quando ajudar, um botão.
- **Aviso:** mensagem curta no topo por 2,6 s, com `role="status"`.

## Do's and Don'ts

### Do:

- Usar o humor em todo o app: "Sumiram com", "Os suspeitos", "Quem levou?".
- Dizer o que fazer em toda mensagem de erro: "Valor zerado não engana ninguém. Digite quanto foi."
- Dizer com clareza o que uma exclusão apaga, mesmo com título bem-humorado como "Apagar as provas?".
- Conferir o contraste nos dois temas ao mudar qualquer cor.

### Don't:

- Não usar #A62EBA como texto no tema escuro. Use `ativo`.
- Não distinguir nada só pela cor.
- Não colocar conteúdo em cartões nem usar gradientes, mascotes ou confete.
- Não usar as curvas padrão do navegador, como `ease` e `linear`.
- Não animar largura, altura ou margem. Use `transform`, `opacity` e `clip-path`; a exceção é o espaço que uma linha da lista ou uma mensagem abre e fecha.
