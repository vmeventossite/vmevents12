-- EXECUTE no Supabase Dashboard para corrigir tabela pedidos
-- https://supabase.com/dashboard/project/hvzakrcovgfexqmrfinl

-- 1. Excluir tabela pedidos se existir (para recriar com colunas corretas)
DROP TABLE IF EXISTS public.pedidos;

-- 2. Criar tabela pedidos com nomes corretos das colunas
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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Configurar políticas
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all access for pedidos" ON public.pedidos FOR ALL USING (true) WITH CHECK (true);

-- 4. Inserir pedido de teste
INSERT INTO public.pedidos (codigoPedido, clienteNome, clienteWhatsapp, itens, total, formaPagamento, observacao) 
VALUES ('TEST001', 'Cliente Teste', '11999999999', '[{"name":"Produto Teste","quantity":1,"price":"10.00"}]', '10.00', 'Dinheiro', 'Pedido de teste');

-- 5. Verificar se funcionou
SELECT * FROM public.pedidos;