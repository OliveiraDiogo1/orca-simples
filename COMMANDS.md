#!/bin/bash

# 📚 COMANDOS ÚTEIS - ORÇA SIMPLES

## 🚀 DESENVOLVIMENTO

# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Fazer build para produção
npm run build

# Pré-visualizar build de produção
npm run preview

# Lint e fix do código
npm run lint

## 🌐 DEPLOY

# Deploy para Vercel
vercel

# Deploy para Netlify
netlify deploy

# Deploy para GitHub Pages
npm run build
git add dist/
git commit -m "Deploy"
git push

## 🗄️ SUPABASE

# Backup da base de dados
# (Feito automaticamente pelo Supabase)

# Conectar com CLI do Supabase
supabase projects list
supabase link --project-ref seu-id
supabase db pull

## 📦 PACKAGE MANAGER

# Se usar npm
npm install
npm run dev
npm run build

# Se usar yarn
yarn install
yarn dev
yarn build

# Se usar pnpm
pnpm install
pnpm dev
pnpm build

## 🔍 TROUBLESHOOTING

# Limpar cache do npm
npm cache clean --force

# Reinstalar dependências
rm -rf node_modules
npm install

# Verificar versão do Node
node --version

# Verificar versão do npm
npm --version

## 📊 ESTRUTURA RECOMENDADA

# Para adicionar um novo componente:
# 1. Criar em src/components/
# 2. Importar na página que precisa
# 3. Reutilizar em várias páginas

# Para adicionar uma nova página:
# 1. Criar em src/pages/
# 2. Adicionar rota em src/router/index.js
# 3. Proteger com meta.requiresAuth se necessário

## 💡 DICAS

# Usar Vue DevTools no navegador
# Instale a extensão: Vue.js devtools

# Ver logs do Supabase
# Dashboard → Logs (menu lateral)

# Testar autenticação offline
# DevTools → Network → Offline

# Rodar em port diferente
npm run dev -- --port 3000

## 🔄 GIT

# Ver status
git status

# Adicionar alterações
git add .

# Fazer commit
git commit -m "Descrição das alterações"

# Push para GitHub
git push origin main

# Ver histórico
git log

# Criar novo branch
git checkout -b feature/nova-funcionalidade

# Mudar para outro branch
git checkout main

# Deletar branch
git branch -D feature/nova-funcionalidade

---

Nota: Estes comandos funcionam em Windows (PowerShell/CMD), Mac e Linux!
