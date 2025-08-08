-- SISTEMA SIMPLIFICADO - APENAS PRODUTOS E PEDIDOS

-- 1. Criar tabela de produtos (sem categorias)
CREATE TABLE IF NOT EXISTS public.products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    price TEXT NOT NULL,
    "isPaused" BOOLEAN DEFAULT false
);

-- 2. Criar tabela de pedidos
CREATE TABLE IF NOT EXISTS public.pedidos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "codigoPedido" TEXT NOT NULL,
    "clienteNome" TEXT NOT NULL,
    "clienteWhatsapp" TEXT NOT NULL,
    itens JSONB NOT NULL,
    total TEXT NOT NULL,
    "formaPagamento" TEXT DEFAULT '',
    observacao TEXT DEFAULT '',
    status TEXT DEFAULT 'pendente',
    "dataCriacao" TIMESTAMP DEFAULT NOW()
);

-- 3. Inserir produtos básicos
INSERT INTO public.products (name, price, "isPaused") VALUES 
('Caipirinha de Limão', '12.00', false),
('Caipirinha de Morango', '14.00', false),
('Caipirinha de Kiwi', '15.00', false),
('Caipirinha de Maracujá', '13.50', false),
('Caipirinha de Abacaxi', '13.00', false),
('Copão Brahma 600ml', '8.00', false),
('Copão Skol 600ml', '7.50', false),
('Copão Antarctica 600ml', '8.50', false),
('Copão Original 600ml', '9.00', false),
('Copão Heineken 600ml', '12.00', false);

-- 4. Configurar permissões
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all on products" ON public.products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on pedidos" ON public.pedidos FOR ALL USING (true) WITH CHECK (true);

-- EXECUTE NO SUPABASE SQL EDITOR