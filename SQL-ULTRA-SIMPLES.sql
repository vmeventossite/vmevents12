-- EXECUTE LINHA POR LINHA no Supabase Dashboard
-- https://supabase.com/dashboard/project/vjjcffkkszsrcvdxxgxy

-- 1. Criar tabela products (execute uma linha de cada vez)
CREATE TABLE public.products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    price TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Criar tabela pedidos
CREATE TABLE public.pedidos (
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

-- 3. Permitir acesso
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read access for all users" ON public.products FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON public.products FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update access for all users" ON public.products FOR UPDATE USING (true);
CREATE POLICY "Enable delete access for all users" ON public.products FOR DELETE USING (true);

ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read access for all users" ON public.pedidos FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all users" ON public.pedidos FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update access for all users" ON public.pedidos FOR UPDATE USING (true);
CREATE POLICY "Enable delete access for all users" ON public.pedidos FOR DELETE USING (true);

-- 4. Inserir um produto de teste
INSERT INTO public.products (name, price) VALUES ('Produto Teste', '1.00');