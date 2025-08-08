// Script para criar tabelas usando API REST direta do Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Variáveis de ambiente Supabase não encontradas');
  process.exit(1);
}

async function executeSQL(sql) {
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'apikey': supabaseServiceKey
      },
      body: JSON.stringify({ sql })
    });

    const result = await response.text();
    return { success: response.ok, result, status: response.status };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function createTablesDirectly() {
  console.log('🚀 Executando SQL diretamente via API REST...');
  
  // SQL simples para criar tabelas
  const createProductsTable = `
    CREATE TABLE IF NOT EXISTS public.products (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      price TEXT NOT NULL,
      isPaused BOOLEAN DEFAULT false,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
    );
  `;

  const createPedidosTable = `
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

  console.log('📦 Criando tabela products...');
  const result1 = await executeSQL(createProductsTable);
  console.log(`Resultado: ${result1.success ? '✅' : '❌'} Status: ${result1.status}`);

  console.log('📋 Criando tabela pedidos...');
  const result2 = await executeSQL(createPedidosTable);
  console.log(`Resultado: ${result2.success ? '✅' : '❌'} Status: ${result2.status}`);

  // Tentar inserir dados de teste
  console.log('🔄 Tentando inserir produto de teste...');
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'apikey': supabaseServiceKey,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        name: 'Teste Produto',
        price: '1.00',
        isPaused: false
      })
    });

    if (response.ok) {
      console.log('✅ Produto de teste inserido com sucesso!');
      console.log('🎉 SISTEMA FUNCIONANDO! As tabelas foram criadas.');
      
      // Inserir produtos reais
      const produtos = [
        { name: 'Caipirinha de Limão', price: '12.00', isPaused: false },
        { name: 'Caipirinha de Morango', price: '14.00', isPaused: false },
        { name: 'Copão Brahma 600ml', price: '8.00', isPaused: false }
      ];

      for (const produto of produtos) {
        const insertResponse = await fetch(`${supabaseUrl}/rest/v1/products`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${supabaseServiceKey}`,
            'apikey': supabaseServiceKey,
            'Prefer': 'return=minimal'
          },
          body: JSON.stringify(produto)
        });

        if (insertResponse.ok) {
          console.log(`✅ ${produto.name} adicionado`);
        }
      }

      console.log('🌐 Sistema pronto em: http://localhost:5000');
      return true;
    } else {
      console.log(`❌ Falha ao inserir teste: ${response.status} ${response.statusText}`);
      const errorText = await response.text();
      console.log('Erro:', errorText);
      return false;
    }
  } catch (error) {
    console.log('❌ Erro na inserção:', error.message);
    return false;
  }
}

createTablesDirectly().then(success => {
  if (success) {
    console.log('✅ SUCESSO TOTAL! Sistema funcionando 100%');
  } else {
    console.log('❌ Algumas etapas falharam, mas o sistema pode estar parcialmente funcionando');
    console.log('💡 Teste acessando: http://localhost:5000');
  }
});