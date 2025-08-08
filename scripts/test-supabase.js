import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testConnection() {
  console.log('🧪 Testando conexão com Supabase após execução do SQL...');
  
  try {
    // Testar tabela products
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('*')
      .limit(5);

    if (productsError) {
      console.log('❌ Erro na tabela products:', productsError);
      return false;
    }

    console.log('✅ Tabela products encontrada!');
    console.log(`📦 ${products.length} produtos encontrados:`);
    products.forEach(p => console.log(`  - ${p.name}: R$ ${p.price}`));

    // Testar tabela pedidos
    const { data: pedidos, error: pedidosError } = await supabase
      .from('pedidos')
      .select('*')
      .limit(3);

    if (pedidosError) {
      console.log('❌ Erro na tabela pedidos:', pedidosError);
      return false;
    }

    console.log('✅ Tabela pedidos encontrada!');
    console.log(`📋 ${pedidos.length} pedidos encontrados`);

    console.log('🎉 SISTEMA FUNCIONANDO PERFEITAMENTE!');
    return true;

  } catch (error) {
    console.error('❌ Erro geral:', error);
    return false;
  }
}

testConnection();