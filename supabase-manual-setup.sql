-- SQL para executar MANUALMENTE no Supabase Dashboard
-- Vá para: https://supabase.com/dashboard/project/vjjcffkkszsrcvdxxgxy
-- SQL Editor → Nova consulta → Cole este código → Execute

-- 1. Criar tabela de produtos
CREATE TABLE IF NOT EXISTS public.products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    price TEXT NOT NULL,
    isPaused BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Criar tabela de pedidos  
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

-- 3. Configurar Row Level Security
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;

-- 4. Criar políticas para permitir acesso total
DROP POLICY IF EXISTS "products_policy" ON public.products;
DROP POLICY IF EXISTS "pedidos_policy" ON public.pedidos;

CREATE POLICY "products_policy" ON public.products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "pedidos_policy" ON public.pedidos FOR ALL USING (true) WITH CHECK (true);

-- 5. Inserir produtos iniciais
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

-- 6. Verificar se funcionou
SELECT COUNT(*) as total_products FROM public.products;
SELECT COUNT(*) as total_pedidos FROM public.pedidos;