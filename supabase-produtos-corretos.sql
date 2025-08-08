-- Script para limpar e inserir os produtos corretos
-- Executar no Supabase SQL Editor

-- 0. Adicionar coluna category se não existir
ALTER TABLE products ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'produto';

-- 1. Limpar produtos existentes
DELETE FROM products;

-- 2. Inserir produtos corretos
INSERT INTO products (name, price, category) VALUES
-- Caipirinhas (modal com escolha de fruta)
('Caipirinha de Vodka', '25.00', 'caipirinha'),
('Caipirinha de Cachaça', '25.00', 'caipirinha'),

-- Copões (modal com gelo + energético, Red Bull +R$15)
('Copão de Passport', '20.00', 'copao'),
('Copão de White', '25.00', 'copao'),
('Copão de Jack', '35.00', 'copao'),
('Copão de Jack Mel', '35.00', 'copao'),
('Copão de Jack Maçã Verde', '35.00', 'copao'),
('Copão de Vodka', '15.00', 'copao'),
('Copão Absolut', '25.00', 'copao'),

-- Licor 43 (sem modal para dose simples, modal com fruta para drink)
('Dose de Licor 43', '25.00', 'dose'),
('Drink de Licor 43', '45.00', 'licor43');

-- 3. Verificar inserção
SELECT * FROM products ORDER BY category, name;