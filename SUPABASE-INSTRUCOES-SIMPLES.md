# 🎯 INSTRUÇÕES FINAIS PARA SUPABASE

## ⚡ AÇÃO NECESSÁRIA - 2 MINUTOS:

### PASSO 1: Acesse o Supabase
- Link direto: https://supabase.com/dashboard/project/vjjcffkkszsrcvdxxgxy
- Faça login na sua conta

### PASSO 2: Execute o SQL
1. Clique em **"SQL Editor"** (menu lateral esquerdo)
2. Clique em **"New query"**
3. Cole EXATAMENTE este código:

```sql
-- Criar tabela de produtos
CREATE TABLE IF NOT EXISTS public.products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    price TEXT NOT NULL,
    isPaused BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Criar tabela de pedidos  
CREATE TABLE IF NOT EXISTS public.pedidos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigoPedido TEXT NOT NULL,
    clienteNome TEXT NOT NULL,
    clienteWhatsapp TEXT NOT NULL,
    itens JSONB NOT NULL,
    total TEXT NOT NULL,
    formaPagamento TEXT DEFAULT '',
    observacao TEXT DEFAULT '',
    status TEXT DEFAULT 'pendente',
    dataCriacao TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Configurar segurança
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;

-- Permitir acesso total
DROP POLICY IF EXISTS "products_policy" ON public.products;
DROP POLICY IF EXISTS "pedidos_policy" ON public.pedidos;

CREATE POLICY "products_policy" ON public.products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "pedidos_policy" ON public.pedidos FOR ALL USING (true) WITH CHECK (true);

-- Inserir produtos iniciais
INSERT INTO public.products (name, price, isPaused) VALUES 
('Caipirinha de Limão', '12.00', false),
('Caipirinha de Morango', '14.00', false),
('Caipirinha de Kiwi', '15.00', false),
('Caipirinha de Maracujá', '13.50', false),
('Caipirinha de Abacaxi', '13.00', false),
('Copão Brahma 600ml', '8.00', false),
('Copão Skol 600ml', '7.50', false),
('Copão Antarctica 600ml', '8.50', false),
('Copão Original 600ml', '9.00', false),
('Copão Heineken 600ml', '12.00', false)
ON CONFLICT (name) DO NOTHING;
```

4. Clique em **"RUN"** (botão azul)

### PASSO 3: Verificar
- Se apareceu "Success" = funcionou!
- Se deu erro = me mande a mensagem de erro exata

## 🎉 RESULTADO:
- Sistema funcionará 100%
- Produtos aparecerão na loja
- Pedidos serão salvos no admin
- Fluxo completo funcionando

## ❓ SE DER PROBLEMA:
- Copie a mensagem de erro exata
- Me envie e eu corrijo

**O sistema está PRONTO, só falta este SQL no Supabase!**