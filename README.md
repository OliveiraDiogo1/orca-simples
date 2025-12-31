# 📊 Orça Simples - Gestor de Orçamentos

Uma aplicação web intuitiva para criar e gerir orçamentos profissionais com facilidade.

## ✨ Características

- **Autenticação Segura**: Registo e login com segurança
- **Dashboard Intuitivo**: Visualize seus orçamentos rapidamente
- **Criar Orçamentos**: Interface simples para criar orçamentos profissionais
- **Armazenamento em Nuvem**: Todos os dados salvos no Supabase
- **Logo da Empresa**: Adicione a logo da sua empresa aos orçamentos
- **Gestão de Perfil**: Altere suas informações e palavra-passe
- **Responsivo**: Funciona em desktop e dispositivos móveis

## 🚀 Início Rápido

### Pré-requisitos

- Node.js 16+
- npm ou yarn

### 1. Instalação

```bash
# Instale as dependências
npm install
```

### 2. Configuração do Supabase

#### Crie uma conta no Supabase

1. Vá para [https://supabase.com](https://supabase.com)
2. Clique em "Sign up"
3. Crie um novo projeto

#### Configure as tabelas

Execute os seguintes comandos SQL no painel do Supabase (SQL Editor):

```sql
-- Tabela de perfis de utilizadores
create table user_profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  company_name text,
  email text,
  logo_url text,
  created_at timestamp default now()
);

-- Tabela de orçamentos
create table orcamentos (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid not null references auth.users on delete cascade,
  client_name text not null,
  client_email text,
  client_phone text,
  items jsonb not null,
  notes text,
  total decimal(10, 2) not null,
  status text default 'pending',
  created_at timestamp default now(),
  updated_at timestamp default now()
);

-- Criar bucket para logos
insert into storage.buckets (id, name, public) values ('company-logos', 'company-logos', true);

-- Política de acesso para logos
create policy "Users can upload their own logo"
on storage.objects
for insert
with check (
  bucket_id = 'company-logos' AND
  auth.uid() = owner
);

create policy "Users can view their own logo"
on storage.objects
for select
with check (
  bucket_id = 'company-logos' AND
  auth.uid() = owner
);
```

#### Copie as credenciais

1. Vá para "Settings" → "API"
2. Copie a **Project URL** e a **Anon Key**
3. Crie um arquivo `.env.local` na raiz do projeto:

```env
VITE_SUPABASE_URL=sua_project_url
VITE_SUPABASE_ANON_KEY=sua_anon_key
```

### 3. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`

## 📁 Estrutura do Projeto

```
orca-simples-pai/
├── src/
│   ├── components/       # Componentes reutilizáveis
│   ├── pages/           # Páginas da aplicação
│   │   ├── Home.vue     # Landing page
│   │   ├── Login.vue    # Página de login
│   │   ├── Register.vue # Página de registo
│   │   ├── Dashboard.vue # Dashboard principal
│   │   ├── Orcamentos.vue # Lista de orçamentos
│   │   ├── NovoOrcamento.vue # Criar novo orçamento
│   │   ├── VerOrcamento.vue  # Visualizar orçamento
│   │   └── Perfil.vue   # Perfil do utilizador
│   ├── router/          # Configuração de rotas
│   ├── lib/             # Utilitários e configurações
│   ├── App.vue          # Componente raiz
│   ├── main.js          # Entrada da aplicação
│   └── style.css        # Estilos globais
├── public/              # Arquivos estáticos
├── index.html           # HTML principal
├── package.json         # Dependências do projeto
├── vite.config.js       # Configuração do Vite
├── tailwind.config.js   # Configuração do Tailwind CSS
├── postcss.config.js    # Configuração do PostCSS
└── .env.example         # Exemplo de variáveis de ambiente
```

## 🔑 Funcionalidades Principais

### 📝 Autenticação
- **Registo**: Crie uma conta com email e palavra-passe
- **Login**: Acesse sua conta
- **Segurança**: Senhas armazenadas com segurança no Supabase

### 💼 Gestão de Perfil
- **Informações Pessoais**: Atualize seu nome e empresa
- **Logo da Empresa**: Faça upload da logo da sua empresa
- **Segurança**: Altere sua palavra-passe

### 📊 Dashboard
- **Resumo Rápido**: Veja estatísticas importantes
- **Orçamentos Recentes**: Acesso rápido aos últimos orçamentos
- **Ações Rápidas**: Crie novos orçamentos diretamente

### 📄 Orçamentos
- **Criar**: Crie orçamentos profissionais com múltiplos itens
- **Visualizar**: Veja os detalhes completos
- **Gerir**: Atualize o status (Pendente, Aprovado, Rejeitado, Completado)
- **Eliminar**: Remova orçamentos quando necessário
- **Pesquisar**: Procure orçamentos por cliente ou status

## 🛠️ Tecnologias Utilizadas

- **Vue.js 3**: Framework JavaScript reativo
- **Vite**: Ferramenta de build rápida
- **Tailwind CSS**: Framework de CSS utilitário
- **Supabase**: Backend como serviço (autenticação + base de dados)
- **Vue Router**: Roteamento de aplicação única

## 📱 Responsividade

A aplicação é totalmente responsiva e funciona em:
- Desktop (laptops e computadores)
- Tablets
- Dispositivos móveis

## 🔒 Segurança

- Autenticação segura com Supabase Auth
- Senhas armazenadas com hash seguro
- Proteção de rotas (redirecionamento automático para login)
- CORS configurado
- Dados armazenados na nuvem

## 🚀 Deploy

### Opção 1: Vercel (Recomendado)

```bash
# Instale o Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Opção 2: Netlify

```bash
# Instale o Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy
```

## 📚 Próximas Melhorias

- [ ] Geração de PDF dos orçamentos
- [ ] Envio de orçamentos por email
- [ ] Histórico de alterações
- [ ] Integração com sistema de pagamentos
- [ ] Modo escuro
- [ ] Múltiplos idiomas
- [ ] Relatórios e análises

## 📞 Suporte

Para dúvidas ou problemas, consulte a [documentação do Supabase](https://supabase.com/docs) ou [documentação do Vue.js](https://vuejs.org/).

## 📄 Licença

MIT License - sinta-se livre para usar este projeto

---

Desenvolvido com ❤️ para gestão de orçamentos simples e intuitiva.
