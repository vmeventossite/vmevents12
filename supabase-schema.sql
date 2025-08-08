-- Criar tabelas para o sistema de restaurante

-- Tabela de categorias
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  "orderIndex" INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de produtos
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  "categoryId" INTEGER REFERENCES categories(id),
  "isPaused" BOOLEAN DEFAULT false,
  "orderIndex" INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de pedidos
CREATE TABLE IF NOT EXISTS pedidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "codigoPedido" TEXT NOT NULL,
  "clienteNome" TEXT NOT NULL,
  "clienteWhatsapp" TEXT NOT NULL,
  "clienteEndereco" TEXT DEFAULT '',
  "clienteNumero" TEXT DEFAULT '',
  "clienteComplemento" TEXT DEFAULT '',
  "clienteBairro" TEXT DEFAULT 'Não informado',
  "clienteReferencia" TEXT DEFAULT '',
  itens JSONB NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  "taxaEntrega" DECIMAL(10,2) DEFAULT 0,
  "formaPagamento" TEXT DEFAULT 'Não informado',
  troco DECIMAL(10,2) DEFAULT 0,
  observacao TEXT DEFAULT '',
  status TEXT DEFAULT 'pendente',
  "discountAmount" DECIMAL(10,2) DEFAULT 0,
  "dataCriacao" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de bairros
CREATE TABLE IF NOT EXISTS bairros (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  taxa DECIMAL(10,2) DEFAULT 0,
  "orderIndex" INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de visitas de página
CREATE TABLE IF NOT EXISTS "pageVisits" (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "userAgent" TEXT,
  "ipAddress" TEXT
);

-- Inserir dados iniciais
INSERT INTO categories (name, "orderIndex") VALUES 
('Caipirinhas', 0),
('Copão', 1);

INSERT INTO bairros (nome, taxa, "orderIndex") VALUES 
('Centro', 3.00, 0);

-- Inserir produtos de Caipirinha
INSERT INTO products (name, price, "categoryId", "orderIndex") VALUES
('Caipirinha de Limão', 12.00, 1, 0),
('Caipirinha de Morango', 14.00, 1, 1),
('Caipirinha de Kiwi', 15.00, 1, 2),
('Caipirinha de Maracujá', 13.50, 1, 3),
('Caipirinha de Abacaxi', 13.00, 1, 4),
('Caipirinha de Cajá', 14.50, 1, 5),
('Caipirinha de Caju', 15.50, 1, 6),
('Caipirinha de Manga', 14.00, 1, 7),
('Caipirinha de Tangerina', 13.50, 1, 8),
('Caipirinha de Uva', 14.50, 1, 9);

-- Inserir produtos de Copão  
INSERT INTO products (name, price, "categoryId", "orderIndex") VALUES
('Copão Brahma 600ml', 8.00, 2, 0),
('Copão Skol 600ml', 7.50, 2, 1),
('Copão Antarctica 600ml', 8.50, 2, 2),
('Copão Original 600ml', 9.00, 2, 3),
('Copão Heineken 600ml', 12.00, 2, 4),
('Copão Stella Artois 600ml', 13.00, 2, 5),
('Copão Budweiser 600ml', 11.00, 2, 6),
('Copão Corona 600ml', 14.00, 2, 7);