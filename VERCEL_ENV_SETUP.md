# 🔑 Configuração de Variáveis de Ambiente no Vercel

## ✅ PASSO A PASSO PARA CONFIGURAR O SUPABASE NO VERCEL

### 1. Acessar as Configurações do Vercel

1. **Vá para**: https://vercel.com/dashboard
2. **Clique** no seu projeto (vmeventos-bebidas ou similar)
3. **Clique** na aba **"Settings"**
4. **Clique** em **"Environment Variables"** no menu lateral

### 2. Adicionar as Variáveis do Supabase

Adicione cada uma dessas variáveis clicando em **"Add New"**:

#### Variáveis Obrigatórias:

```bash
# URL do Supabase
SUPABASE_URL=https://hvzakrcovgfexqmrfinl.supabase.co

# Chave Pública (Anon Key)
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2emFrcmNvdmdmZXhxbXJmaW5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjMxNDgxNjEsImV4cCI6MjAzODcyNDE2MX0.your_anon_key_here

# Chave de Serviço (Service Role Key)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2emFrcmNvdmdmZXhxbXJmaW5sIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyMzE0ODE2MSwiZXhwIjoyMDM4NzI0MTYxfQ.your_service_role_key_here

# Para o Frontend (com prefixo VITE_)
VITE_SUPABASE_URL=https://hvzakrcovgfexqmrfinl.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2emFrcmNvdmdmZXhxbXJmaW5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjMxNDgxNjEsImV4cCI6MjAzODcyNDE2MX0.your_anon_key_here
```

### 3. Como Obter as Chaves do Supabase

1. **Acesse**: https://supabase.com/dashboard
2. **Entre** no seu projeto (hvzakrcovgfexqmrfinl)
3. **Vá em**: Settings → API
4. **Copie**:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** → `SUPABASE_ANON_KEY` e `VITE_SUPABASE_ANON_KEY`
   - **service_role** → `SUPABASE_SERVICE_ROLE_KEY`

### 4. Configurar no Vercel

Para cada variável:
1. **Name**: Nome da variável (ex: `SUPABASE_URL`)
2. **Value**: Valor copiado do Supabase
3. **Environment**: Selecione **"Production"**, **"Preview"** e **"Development"**
4. **Clique**: "Save"

### 5. Redeploy Automático

Após salvar todas as variáveis:
- O Vercel fará **redeploy automático**
- Aguarde 2-3 minutos
- Teste o sistema novamente

## ✅ Checklist de Variáveis

- [ ] `SUPABASE_URL`
- [ ] `SUPABASE_ANON_KEY`
- [ ] `SUPABASE_SERVICE_ROLE_KEY`
- [ ] `VITE_SUPABASE_URL`
- [ ] `VITE_SUPABASE_ANON_KEY`

## 🔍 Como Testar

Após o redeploy:
1. **Acesse** seu site no Vercel
2. **Verifique** se os produtos carregam
3. **Teste** o carrinho e checkout
4. **Acesse** o admin: `/admin` (senha: `adega123`)

## 🚨 Problemas Comuns

- **Produtos não carregam**: Verifique `VITE_SUPABASE_*` (frontend)
- **Admin não funciona**: Verifique `SUPABASE_SERVICE_ROLE_KEY` (backend)
- **Erro 500**: Chaves incorretas ou malformadas

## 📞 Suporte

Se ainda não funcionar:
1. Verifique os **logs do Vercel** (Functions tab)
2. Confirme se as chaves estão corretas no Supabase
3. Teste em modo desenvolvimento local primeiro