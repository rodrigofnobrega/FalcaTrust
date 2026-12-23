# FalcaTrust
Falcatrust: gestão de finanças pessoais para descobrir qual falcatrua sumiu com o seu salário. Registre gastos, acompanhe o orçamento e pare de se enganar.

## Como rodar

Requer Node.js 22.13 ou superior da linha 22, ou 24 em diante.

```sh
npm install
npm run dev
```

O app abre em http://localhost:5173.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Verifica os tipos e gera o build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` | ESLint |
| `npm run typecheck` | Verificação de tipos |
| `npm test` | Testes |

## Instalação e uso offline

O build de produção é um PWA: pode ser instalado na tela inicial e, depois do primeiro acesso, funciona sem internet. O navegador exige HTTPS ou `localhost`. O servidor de desenvolvimento não registra o service worker; para testar, use `npm run build` e `npm run preview`.

Uma nova versão é baixada em segundo plano quando o app abre com internet e passa a valer depois que ele é fechado e aberto de novo. Recarregar a página não basta. Os lançamentos ficam no IndexedDB, que a atualização não altera.

## Backup

Em Ajustes, "Exportar dados" baixa um arquivo `falcatrust-AAAA-MM-DD.json` com categorias, lançamentos, recorrências e o saldo informado no mês. "Importar dados" confere o arquivo e, depois de uma confirmação, troca tudo o que está no aparelho pelo conteúdo dele.

## Publicação

O app fica em https://rodrigofnobrega.github.io/FalcaTrust/. Cada atualização da `main` publica uma nova versão pelo workflow `.github/workflows/publicar.yml`, desde que lint, tipos e testes passem.
