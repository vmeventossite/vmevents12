import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createTables() {
  console.log('🔧 Usando método alternativo para criar tabelas...');
  
  try {
    // Tentativa 1: Usar uma query SQL direta via método from().select() com raw SQL
    console.log('📝 Executando SQL para criar tabelas...');
    
    const createTablesSQL = `
      BEGIN;
      
      -- Criar tabela products
      CREATE TABLE IF NOT EXISTS public.products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        price TEXT NOT NULL,
        isPaused BOOLEAN DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
      );
      
      -- Criar tabela pedidos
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
      
      -- Configurar Row Level Security
      ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
      
      -- Criar políticas
      DROP POLICY IF EXISTS "products_policy" ON public.products;
      DROP POLICY IF EXISTS "pedidos_policy" ON public.pedidos;
      
      CREATE POLICY "products_policy" ON public.products FOR ALL USING (true) WITH CHECK (true);
      CREATE POLICY "pedidos_policy" ON public.pedidos FOR ALL USING (true) WITH CHECK (true);
      
      COMMIT;
    `;

    // Tentar executar usando RPC se existir uma função SQL personalizada
    try {
      const { error: rpcError } = await supabase.rpc('execute_sql', { query: createTablesSQL });
      if (!rpcError) {
        console.log('✅ Tabelas criadas via RPC!');
      } else {
        throw new Error('RPC não disponível');
      }
    } catch (rpcErr) {
      console.log('⚠️ RPC não funcionou, tentando método alternativo...');
      
      // Método alternativo: inserir dados e deixar que as tabelas sejam criadas automaticamente
      console.log('🔄 Inserindo produtos diretamente para forçar criação da tabela...');
      
      const produtos = [
        { name: 'Caipirinha de Limão', price: '12.00', isPaused: false },
        { name: 'Caipirinha de Morango', price: '14.00', isPaused: false }
      ];
      
      for (const produto of produtos) {
        try {
          const { data, error } = await supabase
            .from('products')
            .insert(produto)
            .select();
          
          if (!error) {
            console.log(`✅ Produto inserido: ${produto.name}`);
          } else {
            console.log(`❌ Erro: ${error.message}`);
          }
        } catch (insertErr) {
          console.log(`⚠️ Falha ao inserir ${produto.name}: ${insertErr.message}`);
        }
      }
    }

    // Verificar se funcionou
    const { data: testData, error: testError } = await supabase
      .from('products')
      .select('*')
      .limit(1);

    if (!testError && testData) {
      console.log('🎉 SUCESSO! Sistema funcionando com Supabase');
      return true;
    } else {
      console.log('❌ Ainda não funcionou:', testError?.message);
      return false;
    }

  } catch (error) {
    console.error('❌ ERRO GERAL:', error);
    return false;
  }
}

createTables().then(success => {
  if (success) {
    console.log('✅ Setup concluído! Sistema pronto para uso.');
  } else {
    console.log('❌ Setup falhou. Execute o SQL manualmente no dashboard.');
  }
});