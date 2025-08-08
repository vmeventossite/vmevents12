#!/usr/bin/env node
/**
 * Script para importar dados do sistema original para o PostgreSQL
 * Uso: node scripts/import-data.js <arquivo-dados.json>
 */

import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

async function importData(dataFile) {
  try {
    console.log('🔄 Iniciando importação de dados...');
    
    // Ler arquivo de dados
    const dataPath = path.resolve(dataFile);
    if (!fs.existsSync(dataPath)) {
      throw new Error(`Arquivo não encontrado: ${dataPath}`);
    }
    
    const rawData = fs.readFileSync(dataPath, 'utf8');
    const data = JSON.parse(rawData);
    
    console.log(`📊 Dados carregados: ${Object.keys(data).join(', ')}`);
    
    // Importar categorias
    if (data.categories && data.categories.length > 0) {
      console.log('📁 Importando categorias...');
      for (const category of data.categories) {
        await pool.query(
          'INSERT INTO categories (name, order_index) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [category.name, category.order_index || category.orderIndex || 0]
        );
      }
      console.log(`✅ ${data.categories.length} categorias importadas`);
    }
    
    // Importar produtos
    if (data.products && data.products.length > 0) {
      console.log('🍕 Importando produtos...');
      for (const product of data.products) {
        await pool.query(
          'INSERT INTO products (name, price, category_id, is_paused, order_index) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING',
          [
            product.name,
            product.price,
            product.category_id || product.categoryId,
            product.is_paused || product.isPaused || false,
            product.order_index || product.orderIndex || 0
          ]
        );
      }
      console.log(`✅ ${data.products.length} produtos importados`);
    }
    
    // Importar bairros
    if (data.bairros && data.bairros.length > 0) {
      console.log('🏘️ Importando bairros...');
      for (const bairro of data.bairros) {
        await pool.query(
          'INSERT INTO bairros (nome, taxa, order_index) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
          [bairro.nome, bairro.taxa, bairro.order_index || bairro.orderIndex || 0]
        );
      }
      console.log(`✅ ${data.bairros.length} bairros importados`);
    }
    
    // Importar pedidos (se houver)
    if (data.pedidos && data.pedidos.length > 0) {
      console.log('📋 Importando pedidos...');
      for (const pedido of data.pedidos) {
        await pool.query(
          'INSERT INTO pedidos ("codigoPedido", "clienteNome", "clienteEndereco", "clienteNumero", "clienteComplemento", "clienteReferencia", "clienteBairro", "taxaEntrega", "clienteWhatsapp", "formaPagamento", troco, observacao, itens, total, status, "discountAmount") VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) ON CONFLICT DO NOTHING',
          [
            pedido.codigo_pedido || pedido.codigoPedido,
            pedido.cliente_nome || pedido.clienteNome,
            pedido.cliente_endereco || pedido.clienteEndereco,
            pedido.cliente_numero || pedido.clienteNumero,
            pedido.cliente_complemento || pedido.clienteComplemento,
            pedido.cliente_referencia || pedido.clienteReferencia,
            pedido.cliente_bairro || pedido.clienteBairro,
            pedido.taxa_entrega || pedido.taxaEntrega,
            pedido.cliente_whatsapp || pedido.clienteWhatsapp,
            pedido.forma_pagamento || pedido.formaPagamento,
            pedido.troco || 0,
            pedido.observacao || '',
            JSON.stringify(pedido.itens),
            pedido.total,
            pedido.status || 'pendente',
            pedido.discount_amount || pedido.discountAmount || 0
          ]
        );
      }
      console.log(`✅ ${data.pedidos.length} pedidos importados`);
    }
    
    console.log('🎉 Importação concluída com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro na importação:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Verificar argumentos
const dataFile = process.argv[2];
if (!dataFile) {
  console.log(`
Uso: node scripts/import-data.js <arquivo-dados.json>

Exemplo de arquivo JSON esperado:
{
  "categories": [
    { "name": "Pizzas", "order_index": 0 }
  ],
  "products": [
    { "name": "Pizza Margherita", "price": 25.90, "category_id": 1, "is_paused": false }
  ],
  "bairros": [
    { "nome": "Centro", "taxa": 5.00 }
  ]
}
`);
  process.exit(1);
}

importData(dataFile);