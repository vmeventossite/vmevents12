# Sistema de Pedidos de Bebidas

Uma plataforma moderna de pedidos de bebidas com interface imersiva e sistema de gestão completo.

## Stack Tecnológico

- **Frontend**: React + TypeScript + Vite
- **Backend**: Node.js + Express
- **Banco de Dados**: Supabase (PostgreSQL)
- **Styling**: Tailwind CSS + Shadcn/ui
- **ORM**: Drizzle ORM
- **Deploy**: Vercel

## Configuração para Produção

### Variáveis de Ambiente

Para o funcionamento correto da aplicação, configure as seguintes variáveis de ambiente:

#### Supabase
```
SUPABASE_URL=sua_supabase_url
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key
SUPABASE_ANON_KEY=sua_anon_key

# Para o frontend (Vite)
VITE_SUPABASE_URL=sua_supabase_url
VITE_SUPABASE_ANON_KEY=sua_anon_key

# Database URL para Drizzle
DATABASE_URL=postgresql://[user]:[password]@[host]:[port]/[database]
```

### Deploy no Vercel

1. **Conecte o repositório ao Vercel**
2. **Configure as variáveis de ambiente** no dashboard do Vercel
3. **Configure os comandos de build**:
   - Build Command: `npm run build`
   - Output Directory: `dist/public`
   - Install Command: `npm install`

### Estrutura da Base de Dados

O projeto utiliza as seguintes tabelas principais:

- **products**: Produtos disponíveis (bebidas)
- **pedidos**: Pedidos realizados pelos clientes
- **categories**: Categorias dos produtos
- **bairros**: Bairros para cálculo de taxa de entrega

### Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Iniciar em produção
npm start

# Push do schema para o banco
npm run db:push
```

### Funcionalidades

- ✅ Catálogo de produtos com imagens específicas para cada bebida
- ✅ Sistema de carrinho com customizações (gelo, álcool)
- ✅ Cálculo automático de preços com acréscimos
- ✅ Gestão de pedidos em tempo real
- ✅ Interface administrativa
- ✅ Sistema de entrega com cálculo de taxa por bairro
- ✅ Design responsivo e animações modernas

### Produtos Disponíveis

- **Caipirinhas**: Vodka e Cachaça (mesma imagem para ambas)
- **Copões Premium**: Absolut, Jack Daniels (tradicional, Apple, Honey), Red Label, Tanqueray, White Horse, Smirnoff, Passport
- **Licor 43**: Dose individual e Drink preparado

Cada produto possui sua imagem específica correspondente à marca e apresentação.

## Desenvolvimento Local

1. Clone o repositório
2. Instale as dependências: `npm install`
3. Configure as variáveis de ambiente
4. Execute: `npm run dev`
5. Acesse: `http://localhost:5000`

## Estrutura do Projeto

```
├── client/          # Frontend React
├── server/          # Backend Express
├── shared/          # Tipos e schemas compartilhados
├── attached_assets/ # Imagens dos produtos
└── dist/           # Build de produção
```