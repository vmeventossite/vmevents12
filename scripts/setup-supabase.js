import { createClient } from '@supabase/supabase-js';

// Configuração do Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ ERRO: Variáveis SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são necessárias');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setupDatabase() {
  console.log('🚀 Iniciando setup automático do Supabase...');

  try {
    // 1. Criar tabela products
    console.log('📦 Criando tabela products...');
    const { error: productsError } = await supabase.rpc('create_products_table', {});
    
    // Como RPC pode não existir, vamos usar SQL direto
    const createProductsSQL = `
      CREATE TABLE IF NOT EXISTS public.products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        price TEXT NOT NULL,
        isPaused BOOLEAN DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
      );
    `;

    const { error: sqlError1 } = await supabase.rpc('exec_sql', { sql: createProductsSQL });
    if (sqlError1) {
      console.log('⚠️ Tentativa de criar products via RPC falhou, continuando...');
    }

    // 2. Criar tabela pedidos
    console.log('📋 Criando tabela pedidos...');
    const createPedidosSQL = `
      CREATE TABLE IF NOT EXISTS public.pedidos (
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
    `;

    const { error: sqlError2 } = await supabase.rpc('exec_sql', { sql: createPedidosSQL });
    if (sqlError2) {
      console.log('⚠️ Tentativa de criar pedidos via RPC falhou, continuando...');
    }

    // 3. Verificar se as tabelas existem testando inserção
    console.log('🔍 Testando conexão com products...');
    const { data: testProducts, error: testError } = await supabase
      .from('products')
      .select('*')
      .limit(1);

    if (testError) {
      console.log('❌ Tabela products não existe ainda. Erro:', testError.message);
      console.log('💡 SOLUÇÃO: Execute o SQL manualmente no dashboard do Supabase:');
      console.log('https://supabase.com/dashboard/project/vjjcffkkszsrcvdxxgxy');
      return;
    }

    // 4. Se chegou aqui, a tabela existe. Inserir produtos iniciais
    console.log('✅ Tabela products encontrada! Inserindo produtos iniciais...');
    
    const produtos = [
      { name: 'Caipirinha de Limão', price: '12.00', isPaused: false },
      { name: 'Caipirinha de Morango', price: '14.00', isPaused: false },
      { name: 'Caipirinha de Kiwi', price: '15.00', isPaused: false },
      { name: 'Caipirinha de Maracujá', price: '13.50', isPaused: false },
      { name: 'Caipirinha de Abacaxi', price: '13.00', isPaused: false },
      { name: 'Copão Brahma 600ml', price: '8.00', isPaused: false },
      { name: 'Copão Skol 600ml', price: '7.50', isPaused: false },
      { name: 'Copão Antarctica 600ml', price: '8.50', isPaused: false },
      { name: 'Copão Original 600ml', price: '9.00', isPaused: false },
      { name: 'Copão Heineken 600ml', price: '12.00', isPaused: false }
    ];

    // Inserir um por vez para evitar conflitos
    for (const produto of produtos) {
      const { data: existing } = await supabase
        .from('products')
        .select('id')
        .eq('name', produto.name)
        .single();

      if (!existing) {
        const { error: insertError } = await supabase
          .from('products')
          .insert(produto);

        if (insertError) {
          console.log(`⚠️ Erro ao inserir ${produto.name}:`, insertError.message);
        } else {
          console.log(`✅ Produto inserido: ${produto.name}`);
        }
      } else {
        console.log(`ℹ️ Produto já existe: ${produto.name}`);
      }
    }

    // 5. Verificar resultado final
    const { data: allProducts, count } = await supabase
      .from('products')
      .select('*', { count: 'exact' });

    console.log(`🎉 SUCESSO! ${count} produtos encontrados no banco:`);
    allProducts?.forEach(p => console.log(`  - ${p.name}: R$ ${p.price}`));

    console.log('✅ Setup do Supabase concluído com sucesso!');
    console.log('🌐 Sistema funcionando em: http://localhost:5000');
    
  } catch (error) {
    console.error('❌ ERRO no setup:', error);
    console.log('💡 Execute o SQL manualmente no dashboard do Supabase se o problema persistir');
  }
}

setupDatabase();