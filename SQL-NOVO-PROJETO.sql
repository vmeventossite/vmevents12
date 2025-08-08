-- SQL para o projeto correto: hvzakrcovgfexqmrfinl.supabase.co
-- Execute no Supabase Dashboard: https://supabase.com/dashboard/project/hvzakrcovgfexqmrfinl

-- 1. Criar tabela products
CREATE TABLE IF NOT EXISTS public.products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    price TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Criar tabela pedidos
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

-- 3. Configurar políticas de acesso
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;

-- Permitir acesso total (para desenvolvimento)
CREATE POLICY "Enable all access for products" ON public.products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Enable all access for pedidos" ON public.pedidos FOR ALL USING (true) WITH CHECK (true);

-- 4. Inserir produtos iniciais
INSERT INTO public.products (name, price) VALUES 
('Caipirinha de Limão', '12.00'),
('Caipirinha de Morango', '14.00'),
('Caipirinha de Kiwi', '15.00'),
('Caipirinha de Maracujá', '13.50'),
('Caipirinha de Abacaxi', '13.00'),
('Copão Brahma 600ml', '8.00'),
('Copão Skol 600ml', '7.50'),
('Copão Antarctica 600ml', '8.50'),
('Copão Original 600ml', '9.00'),
('Copão Heineken 600ml', '12.00')
ON CONFLICT (name) DO NOTHING;

-- 5. Verificar se funcionou
SELECT COUNT(*) as total_products FROM public.products;
SELECT name, price FROM public.products LIMIT 3;