# EstiMates

Aplicação web para criar e gerir orçamentos. Pensada para quem tem muitos orçamentos e clientes: listas com pesquisa, filtros, ordenação e paginação, painel com indicadores e gráficos, validade e IVA nos documentos, e exportação para PDF com o logótipo da empresa.

## Funcionalidades

- **Painel:** valor orçamentado e aprovado, taxa de aprovação e o que está por decidir, com comparação face ao período anterior. Evolução mensal, estado dos orçamentos, aprovação por escalão de valor, principais clientes e uma lista "Para tratar" (a expirar, expirados, aprovados por concluir, clientes inativos).
- **Orçamentos:** separadores por estado, filtros por data, validade e valor, colunas ordenáveis, ações em massa (alterar estado, exportar, eliminar), exportação CSV e anulação das alterações.
- **Documento:** número sequencial (ORC-0001), data de emissão, validade, subtotal, IVA (23%) e total. Pré-visualização em direto no editor e PDF para enviar.
- **Clientes:** NIF, tipo (particular ou empresa), histórico de orçamentos e valor aprovado. O cliente novo escrito num orçamento fica guardado automaticamente.
- **Teclado:** `Ctrl K` procura em tudo, `N` novo orçamento, `/` pesquisa na lista, `G` e depois `P`, `O` ou `C` navegam entre áreas, `?` mostra os atalhos.

## Tecnologias

Vue 3 (Composition API), Vue Router, Vite, Supabase (autenticação, base de dados e armazenamento) e jsPDF. Estilos em CSS próprio, com tokens de design para tema claro e escuro (`src/style.css`). Os gráficos são SVG, sem bibliotecas.

## Começar

Requisitos: Node.js 18 ou superior.

```bash
npm install
cp .env.example .env.local
npm run dev
```

A aplicação fica em <http://localhost:5173>.

### Variáveis de ambiente (`.env.local`)

| Variável | Descrição |
| --- | --- |
| `VITE_SUPABASE_URL` | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Chave pública (anon) do Supabase |
| `VITE_GEOAPIFY_KEY` | Opcional. Ativa as sugestões de morada. Restrinja a chave ao seu domínio no painel da Geoapify, porque fica visível no browser. |

## Configurar o Supabase

1. Execute [supabase/schema.sql](supabase/schema.sql) no SQL Editor. O script pode ser repetido e **tem de ser executado também em bases de dados já existentes**: acrescenta os campos usados pela interface (número do orçamento, validade, data de decisão, NIF, ligação do orçamento ao cliente), preenche os orçamentos existentes e cria os gatilhos que mantêm o número sequencial e a data de decisão. Se faltar, a aplicação mostra um aviso a pedir a atualização.
2. Em **Authentication → URL Configuration**, defina o **Site URL** (`http://localhost:5173` em desenvolvimento) e adicione `/**` do mesmo domínio aos **Redirect URLs**. O link de recuperação de palavra-passe abre `/update-password`.
3. Se usar um fornecedor de email com *click tracking* (por exemplo SendGrid), desative-o para os emails de recuperação: reescreve os links e invalida o token.

## Scripts

| Comando | Ação |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Pré-visualização do build |
| `npm test` | Testes unitários da lógica (executor nativo do Node) |

## Estrutura

```text
src/
  components/   Interface partilhada (layout, tabelas, paleta de comandos, gráfico, documento)
  composables/  Estado e lógica reutilizável (dados, filtros das listas, ações, atalhos, tema)
  lib/          Cliente Supabase
  pages/        Uma página por rota
  router/       Rotas e proteção de acesso
  services/     Geração do PDF (carregado apenas quando é usado)
  utils/        Formatação, regras de orçamento e validade, análise do painel, validações
  style.css     Tokens de design e classes de componentes
supabase/       Esquema SQL
tests/          Testes unitários
```

## Notas

- Os dados são carregados uma vez e filtrados no browser, o que mantém as listas instantâneas. Para contas com vários milhares de orçamentos, o passo seguinte é passar a filtragem e a paginação para o servidor.
- O IVA está fixo em 23% (`VAT_RATE` em `src/utils/orcamento.js`). Os valores guardados são sempre sem IVA.

## Deploy

O `vercel.json` encaminha todas as rotas para `index.html`. Defina as variáveis de ambiente no projeto e use `npm run build` como comando de build.
