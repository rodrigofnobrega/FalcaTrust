# Mockup das telas

Desenho navegável do app em 360 px, feito com o [design system](../../DESIGN.md) e dados fictícios. Serve para validar o layout e a navegação antes de implementar.

## Como abrir

Abra `docs/mockup/index.html` no navegador. Não precisa instalar nada nem ter internet. A página mostra o app em um quadro de 360 px e uma lista para ir direto a cada estado.

Para testar no celular, sirva a pasta com `npx vite docs/mockup --host` e abra no aparelho o endereço "Network" que aparecer, com `/app.html` no final.

Importar e exportar são simulados. O código daqui é só da prévia e não deve ser levado para `src/`.

## Navegação

```mermaid
flowchart LR
  subgraph Abas
    resumo[Resumo] <--> historico[Histórico] <--> ajustes[Ajustes]
  end
  resumo -->|Lançar| novo[Novo lançamento]
  historico -->|Lançar| novo
  historico -->|toque no item| edicao[Editar lançamento]
  edicao -->|Excluir| confirma[Confirmação]
  ajustes --> categorias[Categorias]
  ajustes --> recorrencias[Recorrências]
  ajustes -->|Importar| confirma
  categorias -->|Nova ou toque no item| categoria[Folha de categoria]
  recorrencias -->|toque no item| recorrencia[Editar recorrência]
  categoria -->|Excluir| confirma
  recorrencia -->|Excluir| confirma
```

- As três abas ficam sempre visíveis. Categorias e Recorrências são telas dentro de Ajustes, com botão de voltar.
- Formulários abrem em uma folha sobre a tela atual e, ao salvar, a pessoa continua onde estava.
- No Resumo, as setas andam um período por vez. Tocar no nome do período abre um seletor para ir direto a outro.
- O botão Lançar aparece só no Resumo e no Histórico.

## Telas

### Resumo

| Mês | Saldo negativo |
|---|---|
| <img src="capturas/resumo.png" width="240" alt="Resumo do mês com o que sobrou em destaque, entradas, saídas e gráficos"> | <img src="capturas/resumo-semana.png" width="240" alt="Resumo da semana em que faltou dinheiro, com o valor em vermelho"> |

| Vazio | Tema escuro |
|---|---|
| <img src="capturas/resumo-vazio.png" width="240" alt="Resumo sem nenhum lançamento"> | <img src="capturas/resumo-escuro.png" width="240" alt="Resumo do mês no tema escuro"> |

Tocar no nome do período abre o seletor da aba atual:

| Dia | Semana |
|---|---|
| <img src="capturas/escolher-dia.png" width="240" alt="Calendário aberto para escolher um dia"> | <img src="capturas/escolher-semana.png" width="240" alt="Calendário aberto com a semana inteira marcada"> |

| Mês | Ano |
|---|---|
| <img src="capturas/escolher-mes.png" width="240" alt="Grade com os doze meses do ano"> | <img src="capturas/escolher-ano.png" width="240" alt="Grade com doze anos"> |

### Histórico

| Lista | Filtro sem resultado | Vazio |
|---|---|---|
| <img src="capturas/historico.png" width="240" alt="Lançamentos agrupados por dia, com filtros por tipo e categoria"> | <img src="capturas/historico-sem-resultado.png" width="240" alt="Aviso de que os filtros não encontraram nada"> | <img src="capturas/historico-vazio.png" width="240" alt="Histórico sem nenhum lançamento"> |

### Lançamento

| Novo | Com erros | Com erros, tema escuro |
|---|---|---|
| <img src="capturas/lancamento.png" width="240" alt="Formulário de novo lançamento"> | <img src="capturas/lancamento-erro.png" width="240" alt="Formulário com erros de valor e categoria"> | <img src="capturas/lancamento-erro-escuro.png" width="240" alt="Formulário com erros no tema escuro"> |

| Recorrente | Exclusão |
|---|---|
| <img src="capturas/lancamento-recorrente.png" width="240" alt="Novo lançamento com a repetição mensal ligada"> | <img src="capturas/lancamento-exclusao.png" width="240" alt="Diálogo que confirma a exclusão de um lançamento"> |

### Ajustes

| Início | Confirmar importação | Arquivo inválido |
|---|---|---|
| <img src="capturas/ajustes.png" width="240" alt="Ajustes com tema, categorias, recorrências e backup"> | <img src="capturas/importar-confirmacao.png" width="240" alt="Diálogo que confirma a substituição dos dados"> | <img src="capturas/importar-erro.png" width="240" alt="Erro de arquivo que não é um backup"> |

### Categorias

| Lista | Edição |
|---|---|
| <img src="capturas/categorias.png" width="240" alt="Lista de categorias com a quantidade de usos"> | <img src="capturas/categoria-edicao.png" width="240" alt="Folha para renomear ou excluir uma categoria"> |

| Nome repetido | Exclusão de categoria em uso |
|---|---|
| <img src="capturas/categoria-erro.png" width="240" alt="Erro de nome de categoria repetido"> | <img src="capturas/categoria-exclusao.png" width="240" alt="Diálogo que pede a categoria que recebe os lançamentos"> |

### Recorrências

| Lista | Edição | Exclusão |
|---|---|---|
| <img src="capturas/recorrencias.png" width="240" alt="Lista de recorrências com dia, categoria e valor"> | <img src="capturas/recorrencia-edicao.png" width="240" alt="Folha para editar uma recorrência"> | <img src="capturas/recorrencia-exclusao.png" width="240" alt="Diálogo que confirma a exclusão de uma recorrência"> |

## Decisões para aprovar

- **Título do calendário:** tocar nele sobe de dias para meses e de meses para anos. Assim, qualquer data fica a poucos toques, também no formulário de lançamento.
- **Destaque do Resumo:** o número grande é o que sobrou no período (entradas menos saídas). Quando o saldo é negativo, o rótulo vira "Faltou" e o valor fica vermelho, sem sinal de menos.
- **Repetir todo mês** aparece só em lançamentos novos. Um lançamento salvo não guarda de qual recorrência veio, então ligar a opção na edição poderia criar uma recorrência repetida.
- **Recorrências** são criadas pelo formulário de lançamento. Em Ajustes, só é possível editar e excluir.
- **Folha no tema escuro:** ganhou um contorno em `divisao`, porque o fundo escurecido fica quase da mesma cor. O `DESIGN.md` ainda não prevê isso.

## Em aberto

- Com quais categorias o app começa. Sem nenhuma, não dá para salvar o primeiro lançamento. O mockup usa nove de exemplo.
