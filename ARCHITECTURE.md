# 📋 Estrutura e Funcionalidades da Aplicação

## 🗺️ Mapa de Navegação

```
┌─────────────────────────────────────────────────────────────┐
│                    ORÇA SIMPLES                             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  HOME (Público)                                              │
│  ├─ Landing Page com preview                                │
│  ├─ Link para Login                                         │
│  └─ Link para Registar                                      │
│                                                              │
│  AUTENTICAÇÃO                                               │
│  ├─ Registar                                                │
│  │  ├─ Nome Completo                                        │
│  │  ├─ Email                                                │
│  │  ├─ Nome da Empresa                                      │
│  │  └─ Palavra-passe                                        │
│  └─ Login                                                   │
│     ├─ Email                                                │
│     └─ Palavra-passe                                        │
│                                                              │
│  PROTEGIDAS (Requer Login)                                  │
│  ├─ DASHBOARD                                               │
│  │  ├─ Olá, [Nome do Utilizador]                           │
│  │  ├─ Estatísticas:                                        │
│  │  │  ├─ Total de Orçamentos                               │
│  │  │  ├─ Este Mês                                          │
│  │  │  └─ Valor Total                                       │
│  │  ├─ Orçamentos Recentes (tabela)                         │
│  │  ├─ Botão: ➕ Novo Orçamento                            │
│  │  └─ Link: Ver Todos os Orçamentos                        │
│  │                                                           │
│  ├─ ORÇAMENTOS (Lista)                                      │
│  │  ├─ Pesquisa por cliente                                 │
│  │  ├─ Filtro por status                                    │
│  │  ├─ Tabela de orçamentos                                 │
│  │  └─ Ações: Ver, Eliminar                                 │
│  │                                                           │
│  ├─ NOVO ORÇAMENTO                                          │
│  │  ├─ Informações do Cliente:                              │
│  │  │  ├─ Nome                                              │
│  │  │  ├─ Email                                             │
│  │  │  └─ Telefone                                          │
│  │  ├─ Itens do Orçamento:                                  │
│  │  │  ├─ Descrição                                         │
│  │  │  ├─ Quantidade                                        │
│  │  │  ├─ Preço Unitário                                    │
│  │  │  └─ Cálculo automático de subtotal                    │
│  │  ├─ Notas Adicionais                                     │
│  │  ├─ Preview ao lado (Total em tempo real)                │
│  │  └─ Botão: Criar Orçamento                               │
│  │                                                           │
│  ├─ VER ORÇAMENTO                                           │
│  │  ├─ Cabeçalho profissional com logo                      │
│  │  ├─ Detalhes do cliente                                  │
│  │  ├─ Tabela de itens                                      │
│  │  ├─ Total final                                          │
│  │  ├─ Notas                                                │
│  │  ├─ Status atual                                         │
│  │  ├─ Ações:                                               │
│  │  │  ├─ Descarregar PDF (em breve)                       │
│  │  │  ├─ Editar (em breve)                                │
│  │  │  ├─ Mudar Status                                      │
│  │  │  └─ Eliminar                                          │
│  │                                                           │
│  └─ PERFIL                                                  │
│     ├─ Informações Pessoais:                                │
│     │  ├─ Nome Completo (editável)                          │
│     │  ├─ Email (apenas leitura)                            │
│     │  └─ Nome da Empresa (editável)                        │
│     ├─ Logo da Empresa:                                     │
│     │  ├─ Preview da logo atual                             │
│     │  ├─ Upload de nova logo                               │
│     │  └─ Remover logo                                      │
│     ├─ Segurança da Conta:                                  │
│     │  ├─ Alterar palavra-passe                             │
│     │  └─ Confirmação de nova palavra-passe                 │
│     └─ Botão: Guardar Alterações                            │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## 📊 Fluxo de Dados

```
Utilizador
    │
    ├─ Registar/Login
    │   │
    │   └─→ Supabase Auth
    │       (Credenciais armazenadas)
    │
    ├─ Adicionar Logo
    │   │
    │   └─→ Supabase Storage
    │       (Ficheiros de imagem)
    │
    ├─ Atualizar Perfil
    │   │
    │   └─→ Supabase DB (user_profiles)
    │       (Dados da empresa)
    │
    └─ Criar/Editar Orçamento
        │
        └─→ Supabase DB (orcamentos)
            (Dados dos orçamentos)
```

## 🎨 Componentes Principais

### Páginas
- `Home.vue` - Landing page pública
- `Login.vue` - Autenticação
- `Register.vue` - Registo de nova conta
- `Dashboard.vue` - Painel principal
- `Orcamentos.vue` - Lista de orçamentos
- `NovoOrcamento.vue` - Criar novo
- `VerOrcamento.vue` - Detalhes do orçamento
- `Perfil.vue` - Perfil do utilizador

### Estilos
- `Tailwind CSS` - Componentes pré-feitos
- `style.css` - Estilos globais
- Paleta de cores azul/indigo

### Biblioteca de Roteamento
- `Vue Router` - Navegação entre páginas
- Proteção automática de rotas
- Redirecionamento em caso de não autenticado

## 💾 Base de Dados

### Tabelas

**user_profiles**
```
id            | UUID (chave primária)
full_name     | Texto
company_name  | Texto
email         | Texto
logo_url      | Texto (URL da imagem)
created_at    | Timestamp
updated_at    | Timestamp
```

**orcamentos**
```
id            | UUID (chave primária)
user_id       | UUID (referência a utilizador)
client_name   | Texto
client_email  | Texto
client_phone  | Texto
items         | JSON (array de itens)
notes         | Texto
total         | Decimal
status        | Texto (pending/approved/rejected/completed)
created_at    | Timestamp
updated_at    | Timestamp
```

## 🔐 Segurança

- **Autenticação**: Supabase Auth com email/password
- **RLS (Row Level Security)**: Cada utilizador vê só os seus dados
- **HTTPS**: Encriptação de dados em trânsito
- **Tokens**: JWT para manter sessão

## ⚡ Performance

- **Lazy Loading**: Páginas carregadas sob demanda
- **Vite**: Build tool extremamente rápido
- **Índices**: Base de dados otimizada
- **Caching**: Dados em cache no cliente

## 📱 Responsividade

| Tamanho | Breakpoint | Uso |
|---------|-----------|-----|
| Móvel | < 640px | Telefones |
| Tablet | 640px - 1024px | Tablets |
| Desktop | > 1024px | Computadores |

Todos os componentes usam `grid` e `flex` do Tailwind para adaptar-se.

## 🌐 Fluxo de Autenticação

```
1. Utilizador clica "Registar"
   ↓
2. Preenche formulário (nome, email, empresa, password)
   ↓
3. Cria conta no Supabase Auth
   ↓
4. Cria perfil em user_profiles
   ↓
5. Redireciona para Dashboard
   ↓
6. Token JWT armazenado localmente
   ↓
7. Próximas páginas verificam se tem token válido
   ↓
8. Se inválido, redireciona para Login
```

## 📈 Estados de um Orçamento

```
PENDING (Pendente)
    ↓
APPROVED (Aprovado) ou REJECTED (Rejeitado)
    ↓
COMPLETED (Completado)
```

---

**Nota**: Esta aplicação está pronta para ser expandida com mais funcionalidades!
