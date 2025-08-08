# 🔧 CORRIJA OS PEDIDOS - 1 MINUTO

## ⚠️ PROBLEMA ATUAL:
- Produtos funcionando ✅
- Pedidos com erro ❌ (colunas do banco incorretas)

## 🎯 SOLUÇÃO RÁPIDA:

### EXECUTE no Supabase Dashboard:
**Link:** https://supabase.com/dashboard/project/hvzakrcovgfexqmrfinl

1. **SQL Editor** (menu esquerdo)
2. **New query** 
3. Cole EXATO:

```sql
DROP TABLE IF EXISTS public.pedidos;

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

ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all access for pedidos" ON public.pedidos FOR ALL USING (true) WITH CHECK (true);
```

4. **RUN** (botão azul)

## ✅ RESULTADO:
- Sistema funcionará 100%
- Pedidos aparecerão no admin
- Checkout funcionando

**Demora:** 30 segundos para executar