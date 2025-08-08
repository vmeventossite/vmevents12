-- ===============================================
-- SUPABASE SQL SETUP - EXECUTE NO SQL EDITOR
-- ===============================================

-- 1. CRIAR TABELAS
CREATE TABLE IF NOT EXISTS public.categories (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    "orderIndex" INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    price TEXT NOT NULL,
    "categoryId" INTEGER REFERENCES categories(id),
    "isPaused" BOOLEAN DEFAULT false,
    "orderIndex" INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.bairros (
    id SERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    taxa TEXT NOT NULL,
    "orderIndex" INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.pedidos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "codigoPedido" TEXT NOT NULL,
    "clienteNome" TEXT NOT NULL,
    "clienteWhatsapp" TEXT NOT NULL,
    "clienteEndereco" TEXT DEFAULT '',
    "clienteNumero" TEXT DEFAULT '',
    "clienteComplemento" TEXT DEFAULT '',
    "clienteBairro" TEXT DEFAULT '',
    "clienteReferencia" TEXT DEFAULT '',
    itens JSONB NOT NULL,
    total TEXT NOT NULL,
    "taxaEntrega" TEXT DEFAULT '0',
    "formaPagamento" TEXT DEFAULT '',
    troco TEXT DEFAULT '0',
    observacao TEXT DEFAULT '',
    status TEXT DEFAULT 'pendente',
    "discountAmount" TEXT DEFAULT '0.00',
    "dataCriacao" TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public."pageVisits" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT NOW(),
    "userAgent" TEXT DEFAULT '',
    "clientOrigin" TEXT DEFAULT ''
);

-- 2. INSERIR DADOS BÁSICOS
INSERT INTO public.categories (name, "orderIndex") 
VALUES ('Caipirinhas', 0), ('Copão', 1);

INSERT INTO public.bairros (nome, taxa, "orderIndex") 
VALUES ('Centro', '3.00', 0);

-- 3. INSERIR PRODUTOS (usando IDs 1 e 2 das categorias)
INSERT INTO public.products (name, price, "categoryId", "isPaused", "orderIndex") VALUES 
('Caipirinha de Limão', '12.00', 1, false, 0),
('Caipirinha de Morango', '14.00', 1, false, 1),
('Caipirinha de Kiwi', '15.00', 1, false, 2),
('Caipirinha de Maracujá', '13.50', 1, false, 3),
('Caipirinha de Abacaxi', '13.00', 1, false, 4),
('Copão Brahma 600ml', '8.00', 2, false, 0),
('Copão Skol 600ml', '7.50', 2, false, 1),
('Copão Antarctica 600ml', '8.50', 2, false, 2),
('Copão Original 600ml', '9.00', 2, false, 3),
('Copão Heineken 600ml', '12.00', 2, false, 4);

-- 4. HABILITAR RLS (Row Level Security) PARA PERMITIR ACESSO
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bairros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."pageVisits" ENABLE ROW LEVEL SECURITY;

-- 5. CRIAR POLÍTICAS PARA PERMITIR ACESSO TOTAL
CREATE POLICY "Allow all operations on categories" ON public.categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on products" ON public.products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on bairros" ON public.bairros FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on pedidos" ON public.pedidos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on pageVisits" ON public."pageVisits" FOR ALL USING (true) WITH CHECK (true);

-- 6. VERIFICAR RESULTADOS
SELECT 'Categorias:' as tabela, COUNT(*) as total FROM public.categories
UNION ALL
SELECT 'Produtos:' as tabela, COUNT(*) as total FROM public.products  
UNION ALL
SELECT 'Bairros:' as tabela, COUNT(*) as total FROM public.bairros;

-- ===============================================
-- INSTRUÇÕES PARA EXECUTAR:
-- 1. Abra: https://supabase.com/dashboard/project/vjjcffkkszsrcvdxxgxy
-- 2. Clique em "SQL Editor" 
-- 3. Cole ESTE SQL COMPLETO
-- 4. Clique "Run"
-- 5. Sistema estará 100% funcional
-- ===============================================