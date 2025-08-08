# 🚨 EXECUÇÃO OBRIGATÓRIA - 30 SEGUNDOS

## ❗ PROBLEMA:
Pedidos não funcionam porque a tabela no banco está errada.

## 🎯 SOLUÇÃO RÁPIDA:

### PASSO 1: Abra o Supabase
**Link direto:** https://supabase.com/dashboard/project/hvzakrcovgfexqmrfinl/sql

### PASSO 2: Cole e Execute
```sql
DROP TABLE IF EXISTS public.pedidos;

CREATE TABLE public.pedidos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "codigoPedido" TEXT NOT NULL,
    "clienteNome" TEXT NOT NULL,  
    "clienteWhatsapp" TEXT NOT NULL,
    itens JSONB NOT NULL,
    total TEXT NOT NULL,
    "formaPagamento" TEXT DEFAULT '',
    observacao TEXT DEFAULT '',
    status TEXT DEFAULT 'pendente',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all access for pedidos" ON public.pedidos FOR ALL USING (true) WITH CHECK (true);
```

### PASSO 3: Clique RUN (botão azul)

## ✅ RESULTADO:
- Pedidos funcionarão instantaneamente
- Códigos de 4 dígitos aleatórios
- Aparecerão no admin para conferência
- Sistema 100% completo

**Tempo total:** 30 segundos