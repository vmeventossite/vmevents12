# 🔑 Como Obter as Chaves do Supabase

## 1. Acesse o Dashboard do Supabase
🔗 https://supabase.com/dashboard

## 2. Selecione seu Projeto
- Projeto: **hvzakrcovgfexqmrfinl** 
- URL: https://hvzakrcovgfexqmrfinl.supabase.co

## 3. Vá para Settings → API
1. No menu lateral, clique em **"Settings"**
2. Clique em **"API"**

## 4. Copie as Chaves
Você verá duas chaves importantes:

### Chave Pública (anon public)
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2emFrcmNvdmdmZXhxbXJmaW5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjMxNDgxNjEsImV4cCI6MjAzODcyNDE2MX0.[resto_da_chave]
```

### Chave de Serviço (service_role secret)
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2emFrcmNvdmdmZXhxbXJmaW5sIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyMzE0ODE2MSwiZXhwIjoyMDM4NzI0MTYxfQ.[resto_da_chave]
```

## 5. Configurar no Vercel
No painel do Vercel (Settings → Environment Variables), adicione:

```bash
SUPABASE_URL=https://hvzakrcovgfexqmrfinl.supabase.co
SUPABASE_ANON_KEY=[cole_a_chave_anon_aqui]
SUPABASE_SERVICE_ROLE_KEY=[cole_a_chave_service_role_aqui]
VITE_SUPABASE_URL=https://hvzakrcovgfexqmrfinl.supabase.co
VITE_SUPABASE_ANON_KEY=[cole_a_mesma_chave_anon_aqui]
```

## ⚠️ IMPORTANTE
- A **chave anon** é segura para usar no frontend
- A **chave service_role** é secreta e só deve ser usada no backend
- Nunca compartilhe a chave service_role publicamente

## 🔄 Após Configurar
1. O Vercel fará redeploy automático
2. Aguarde 2-3 minutos
3. Teste o sistema - os produtos devem carregar automaticamente