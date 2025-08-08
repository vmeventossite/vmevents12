# 🚀 Deploy Manual no Vercel - Guia Passo a Passo

## ✅ Seu projeto está 100% pronto para deployment!

### Resumo do que você tem:
- ✅ Sistema de bebidas funcionando perfeitamente
- ✅ 12 produtos com imagens específicas
- ✅ Sistema de customização (Caipirinhas, Copões, Licor 43)
- ✅ Admin completo com controle de pedidos
- ✅ Todos os botões legíveis (sem texto invisível)
- ✅ Arquivos de configuração: `vercel.json`, `.gitignore`, `README.md`

---

## 📂 PASSO 1: Download do Projeto

1. **No Replit**, clique nos 3 pontos (...) no canto superior direito
2. Selecione **"Download as ZIP"**
3. Extraia o arquivo ZIP no seu computador
4. Renomeie a pasta para `vmeventos-bebidas` (nome mais claro)

---

## 🐙 PASSO 2: Upload para GitHub

### Opção A: Interface Web do GitHub (Mais Fácil)

1. **Acesse**: https://github.com/vmeventossite
2. **Clique**: "New repository" (botão verde)
3. **Nome**: `vmeventos-bebidas`
4. **Descrição**: "Sistema de pedidos de bebidas - React + Supabase"
5. **Marque**: "Add a README file"
6. **Clique**: "Create repository"

7. **Upload dos arquivos**:
   - Clique "uploading an existing file"
   - Arraste TODOS os arquivos da pasta extraída
   - **Commit message**: "✅ Sistema completo de bebidas - pronto para Vercel"
   - Clique "Commit changes"

### Opção B: Git Local (Se tiver Git instalado)

```bash
# No terminal, dentro da pasta do projeto:
git init
git add .
git commit -m "✅ Sistema completo de bebidas"
git branch -M main
git remote add origin https://github.com/vmeventossite/vmeventos-bebidas.git
git push -u origin main
```

---

## ⚡ PASSO 3: Deploy no Vercel

1. **Acesse**: https://vercel.com
2. **Faça login** com sua conta (GitHub, GitLab, etc.)
3. **Clique**: "New Project"
4. **Importe** o repositório `vmeventos-bebidas`

### Configurações Importantes:

**Framework Preset**: `Other` (não Vite, porque temos Express)

**Build Command**:
```
npm run build
```

**Output Directory**:
```
dist/public
```

**Install Command**:
```
npm install
```

---

## 🔑 PASSO 4: Variáveis de Ambiente

No Vercel, vá em **Settings → Environment Variables** e adicione:

```
SUPABASE_URL=https://hvzakrcovgfexqmrfinl.supabase.co
SUPABASE_SERVICE_ROLE_KEY=seu_service_role_key_aqui
SUPABASE_ANON_KEY=seu_anon_key_aqui
VITE_SUPABASE_URL=https://hvzakrcovgfexqmrfinl.supabase.co
VITE_SUPABASE_ANON_KEY=seu_anon_key_aqui
DATABASE_URL=sua_database_url_completa
```

### Como obter as chaves do Supabase:

1. **Acesse**: https://supabase.com/dashboard
2. **Entre no seu projeto**
3. **Vá em**: Settings → API
4. **Copie**:
   - `URL` (SUPABASE_URL)
   - `anon public` (SUPABASE_ANON_KEY)
   - `service_role` (SUPABASE_SERVICE_ROLE_KEY)

---

## 🎯 PASSO 5: Deploy

1. **Clique**: "Deploy"
2. **Aguarde**: O build (3-5 minutos)
3. **Seu app estará disponível** em: `https://vmeventos-bebidas.vercel.app`

---

## ✅ Verificação Final

Após o deploy, teste:

1. **Página inicial**: Produtos carregando com imagens
2. **Customização**: Modais de Caipirinha, Copão, Licor 43
3. **Carrinho**: Adicionar produtos e ver preços
4. **Checkout**: Formulário funcionando
5. **Admin**: Login com senha `adega123`
6. **Admin**: Controle de produtos e pedidos

---

## 🔄 Deploy Automático

Após configurado, qualquer mudança no GitHub fará deploy automático!

---

## 📞 Suporte

Se algo não funcionar:

1. **Verifique**: Variáveis de ambiente no Vercel
2. **Confira**: Se todas as chaves do Supabase estão corretas  
3. **Teste**: As funções no ambiente de produção

---

### 🎉 Seu sistema está pronto para produção!

- **Frontend**: Interface completa e responsiva
- **Backend**: APIs funcionando perfeitamente  
- **Database**: Supabase configurado
- **Admin**: Controle total dos pedidos
- **Deploy**: Automático via Vercel

**Domínio final**: Após deploy, você pode configurar um domínio personalizado no Vercel!