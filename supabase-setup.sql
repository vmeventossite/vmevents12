-- Criar tabelas se não existirem
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    "orderIndex" INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    "categoryId" INTEGER REFERENCES categories(id),
    "isPaused" BOOLEAN DEFAULT false,
    "orderIndex" INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS bairros (
    id SERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    taxa DECIMAL(10,2) NOT NULL,
    "orderIndex" INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS pedidos (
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
    total DECIMAL(10,2) NOT NULL,
    "taxaEntrega" DECIMAL(10,2) DEFAULT 0,
    "formaPagamento" TEXT DEFAULT '',
    troco DECIMAL(10,2) DEFAULT 0,
    observacao TEXT DEFAULT '',
    status TEXT DEFAULT 'pendente',
    "discountAmount" DECIMAL(10,2) DEFAULT 0,
    "dataCriacao" TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS "pageVisits" (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT NOW(),
    "userAgent" TEXT DEFAULT '',
    "clientOrigin" TEXT DEFAULT ''
);

-- Inserir dados iniciais se não existirem
INSERT INTO categories (name, "orderIndex") 
SELECT 'Caipirinhas', 0 
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Caipirinhas');

INSERT INTO categories (name, "orderIndex") 
SELECT 'Copão', 1 
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Copão');

INSERT INTO bairros (nome, taxa, "orderIndex") 
SELECT 'Centro', 3.00, 0 
WHERE NOT EXISTS (SELECT 1 FROM bairros WHERE nome = 'Centro');
