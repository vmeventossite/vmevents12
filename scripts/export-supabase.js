#!/usr/bin/env node
/**
 * Script para exportar dados do Supabase (se você ainda tem acesso)
 * Uso: node scripts/export-supabase.js
 */

// Exemplo de como você pode exportar seus dados do Supabase
// Se você ainda tem acesso ao projeto original

const fs = require('fs');

async function exportFromSupabase() {
  console.log('📤 Script de exemplo para exportar dados do Supabase');
  console.log('');
  console.log('Se você tem acesso ao Supabase original, use este código:');
  console.log('');
  console.log(`
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'YOUR_SUPABASE_URL',
  'YOUR_SUPABASE_ANON_KEY'
)

async function exportData() {
  const data = {};
  
  // Exportar categorias
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('order_index');
  data.categories = categories;
  
  // Exportar produtos
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .order('category_id, order_index');
  data.products = products;
  
  // Exportar bairros
  const { data: bairros } = await supabase
    .from('bairros')
    .select('*')
    .order('order_index');
  data.bairros = bairros;
  
  // Exportar pedidos recentes (opcional)
  const { data: pedidos } = await supabase
    .from('pedidos')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  data.pedidos = pedidos;
  
  // Salvar arquivo
  const fs = require('fs');
  fs.writeFileSync('dados-restaurante.json', JSON.stringify(data, null, 2));
  console.log('Dados exportados para dados-restaurante.json');
}

exportData();
`);
  
  console.log('');
  console.log('Ou, se você tem um backup/dump do banco, me envie e eu ajudo a convertê-lo!');
}

exportFromSupabase();