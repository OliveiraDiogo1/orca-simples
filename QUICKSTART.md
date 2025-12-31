# 🚀 GUIA RÁPIDO - Começar em 5 Minutos

## 1️⃣ Criar Conta no Supabase

1. Aceda a [https://supabase.com](https://supabase.com)
2. Clique em **"Sign up"** (no canto superior direito)
3. Complete o registo
4. Crie um novo projeto

## 2️⃣ Configurar a Base de Dados

1. No painel do Supabase, vá a **"SQL Editor"** (menu lateral)
2. Clique em **"New Query"**
3. Copie **TODO** o código do ficheiro `SUPABASE_SETUP.js` (incluindo todas as seções)
4. Cole no editor e clique em **"Run"**

⚠️ **Importante**: Execute na seguinte ordem:
- `CREATE_TABLES_SQL` (Passo 1)
- `RLS_POLICIES_SQL` (Passo 2)
- `STORAGE_SETUP_SQL` (Passo 3)

## 3️⃣ Obter as Credenciais

1. Vá a **"Settings"** (no menu lateral esquerdo)
2. Clique em **"API"**
3. Copie:
   - **Project URL** (a URL do seu projeto)
   - **anon public** (a chave anônima)

## 4️⃣ Configurar o Projeto

1. Na raiz do projeto, crie um ficheiro chamado `.env.local`
2. Cole o seguinte (substituindo pelos seus valores):

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
```

💡 **Dica**: Copie e cole o seguinte:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

E preencha com os valores copiados no passo anterior.

## 5️⃣ Instalar e Executar

```bash
# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

Aceda a **http://localhost:5173** no seu navegador! 🎉

## ✅ Próximos Passos

1. **Registar-se**: Use a página de registo para criar uma conta
2. **Fazer Login**: Entre com suas credenciais
3. **Completar Perfil**: Adicione sua logo e dados da empresa
4. **Criar Orçamento**: Faça seu primeiro orçamento!

## 🎨 Personalizar

### Alterar cores:
Abra `tailwind.config.js` e modifique:
```javascript
colors: {
  primary: '#seu-cor',      // Cor azul padrão
  secondary: '#outra-cor',  // Cor escura padrão
}
```

### Alterar nome da empresa:
- Procure "Orça Simples" nos ficheiros `.vue`
- Substitua pelo nome da sua empresa

## 🆘 Troubleshooting

### Erro: "Variáveis de ambiente não configuradas"
- Certifique-se que o ficheiro `.env.local` existe
- Verifique se as variáveis estão corretas
- Reinicie o servidor (`npm run dev`)

### Erro: "CORS error"
- Vá a Supabase → Settings → API → CORS
- Certifique-se que `http://localhost:5173` está na lista

### Base de dados vazia
- Verifique se executou todo o SQL do SUPABASE_SETUP.js
- Clique em "Refresh" no painel de tabelas

### Não consegue fazer upload de logo
- Vá a Supabase → Storage → Verifique se o bucket "company-logos" existe
- Verifique as políticas de acesso

## 📧 Para Suporte

1. Consulte o [README.md](README.md)
2. Veja a documentação do [Supabase](https://supabase.com/docs)
3. Consulte os [docs do Vue.js](https://vuejs.org/)

---

**Nota**: A primeira vez que fizer login pode demorar alguns segundos! ⏱️
