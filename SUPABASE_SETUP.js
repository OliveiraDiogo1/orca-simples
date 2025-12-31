/**
 * GUIA DE CONFIGURAÇÃO DO SUPABASE
 * 
 * Este arquivo contém instruções detalhadas para configurar o banco de dados
 * e armazenamento do Supabase para a aplicação Orça Simples.
 */

// ============================================================================
// PASSO 1: CRIAR AS TABELAS
// ============================================================================

// Execute este SQL no painel do Supabase (SQL Editor)

const CREATE_TABLES_SQL = `
-- Extensão para gerar UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de perfis de utilizadores
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  full_name TEXT,
  company_name TEXT,
  email TEXT,
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Índices para melhor performance
CREATE INDEX idx_user_profiles_id ON user_profiles(id);

-- Tabela de orçamentos
CREATE TABLE orcamentos (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  client_name TEXT NOT NULL,
  client_email TEXT,
  client_phone TEXT,
  items JSONB NOT NULL,
  notes TEXT,
  total DECIMAL(10, 2) NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Índices para melhor performance
CREATE INDEX idx_orcamentos_user_id ON orcamentos(user_id);
CREATE INDEX idx_orcamentos_status ON orcamentos(status);
CREATE INDEX idx_orcamentos_created_at ON orcamentos(created_at);

-- Atualizar timestamps automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orcamentos_updated_at BEFORE UPDATE ON orcamentos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
`;

// ============================================================================
// PASSO 2: CONFIGURAR POLÍTICAS DE ACESSO (RLS)
// ============================================================================

const RLS_POLICIES_SQL = `
-- Habilitar Row Level Security (RLS)
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE orcamentos ENABLE ROW LEVEL SECURITY;

-- Políticas para user_profiles
CREATE POLICY "Users can view their own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);

-- Políticas para orcamentos
CREATE POLICY "Users can view their own orcamentos"
  ON orcamentos FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own orcamentos"
  ON orcamentos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own orcamentos"
  ON orcamentos FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own orcamentos"
  ON orcamentos FOR DELETE
  USING (auth.uid() = user_id);
`;

// ============================================================================
// PASSO 3: CONFIGURAR BUCKET DE ARMAZENAMENTO
// ============================================================================

const STORAGE_SETUP_SQL = `
-- Criar bucket para logos das empresas
INSERT INTO storage.buckets (id, name, public) 
VALUES ('company-logos', 'company-logos', true);

-- Políticas para upload de logos
CREATE POLICY "Users can upload their own logo"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'company-logos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own logo"
  ON storage.objects
  FOR SELECT
  WITH CHECK (
    bucket_id = 'company-logos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own logo"
  ON storage.objects
  FOR UPDATE
  WITH CHECK (
    bucket_id = 'company-logos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own logo"
  ON storage.objects
  FOR DELETE
  WITH CHECK (
    bucket_id = 'company-logos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );
`;

// ============================================================================
// PASSO 4: ESTRUTURA DOS DADOS
// ============================================================================

/**
 * Exemplo de um utilizador registado:
 * {
 *   id: "uuid-do-usuario",
 *   full_name: "João Silva",
 *   company_name: "Silva Construções Lda.",
 *   email: "joao@silva.pt",
 *   logo_url: "https://supabase.com/...",
 *   created_at: "2024-01-15T10:30:00Z"
 * }
 */

/**
 * Exemplo de um orçamento:
 * {
 *   id: "uuid-do-orcamento",
 *   user_id: "uuid-do-usuario",
 *   client_name: "Cliente XYZ",
 *   client_email: "cliente@xyz.com",
 *   client_phone: "+351 912345678",
 *   items: [
 *     {
 *       description: "Reparação de cobertura",
 *       quantity: 1,
 *       unit_price: 500.00
 *     },
 *     {
 *       description: "Pintura interior",
 *       quantity: 50,
 *       unit_price: 25.00
 *     }
 *   ],
 *   notes: "Prazo de validade: 30 dias\nForma de pagamento: 50% ao assinar",
 *   total: 1750.00,
 *   status: "pending",
 *   created_at: "2024-01-15T11:45:00Z"
 * }
 */

// ============================================================================
// PASSO 5: CONFIGURAR VARIÁVEIS DE AMBIENTE
// ============================================================================

/**
 * Crie um arquivo .env.local na raiz do projeto com:
 * 
 * VITE_SUPABASE_URL=https://seu-projeto.supabase.co
 * VITE_SUPABASE_ANON_KEY=sua-chave-anonima-publica
 * 
 * Como encontrar:
 * 1. Vá para o painel do Supabase
 * 2. Clique em "Settings" no menu lateral esquerdo
 * 3. Clique em "API"
 * 4. Copie a "Project URL" e a "anon" key
 */

// ============================================================================
// DICAS E RECOMENDAÇÕES
// ============================================================================

/**
 * 1. SEGURANÇA:
 *    - Nunca exponha a chave secreta (service role key) no frontend
 *    - Use a chave anônima (anon key) no cliente
 *    - As políticas RLS protegem os dados automaticamente
 * 
 * 2. PERFORMANCE:
 *    - Os índices melhoram a velocidade das queries
 *    - Limite os dados recuperados (use select específicos)
 *    - Use paginação para listas grandes
 * 
 * 3. BACKUP:
 *    - O Supabase faz backup automático dos dados
 *    - Configure notificações em "Settings" → "Database"
 * 
 * 4. QUOTAS:
 *    - O plano gratuito inclui:
 *      - 500 MB de armazenamento
 *      - 1 GB de bandwidth por mês
 *      - 50,000 queries por mês
 *    - Upgrade quando necessário
 */

export {};
