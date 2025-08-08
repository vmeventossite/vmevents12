import { createClient } from '@supabase/supabase-js';

// Configuração direta do Supabase
const SUPABASE_URL = 'https://vjjcffkkszsrcvdxxgxy.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZqamNmZmtrc3pzcmN2ZHh4Z3h5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzMyMDk5MSwiZXhwIjoyMDY4ODk2OTkxfQ.zuToNduxxxZbMumsSo3yfcJczKZEMpa3wVkeYVlBw_A';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function createSchemaAndPopulate() {
  console.log('🔧 Criando schema completo no Supabase...');

  try {
    // Usar a API direta do PostgREST para executar SQL
    console.log('📝 Executando DDL via RPC...');

    // Criar função para executar SQL diretamente
    const createSQLFunction = `
      CREATE OR REPLACE FUNCTION execute_sql(query text)
      RETURNS text
      LANGUAGE plpgsql
      SECURITY DEFINER
      AS $$
      BEGIN
        EXECUTE query;
        RETURN 'SUCCESS';
      END;
      $$;
    `;

    // Tentar executar via SQL direto
    const { error: funcError } = await supabase.rpc('execute_sql', { 
      query: createSQLFunction 
    });

    if (funcError) {
      console.log('❌ RPC não disponível. Usando inserção direta...');
    }

    // Criar tabelas uma por vez usando inserção direta
    console.log('📋 1. Criando categorias...');
    
    // Primeiro, verificar se já existem dados
    const { data: existingCats } = await supabase.from('categories').select('*').limit(1);
    
    if (!existingCats || existingCats.length === 0) {
      // Inserir categorias
      const { error: catError } = await supabase.from('categories').insert([
        { name: 'Caipirinhas', orderIndex: 0 },
        { name: 'Copão', orderIndex: 1 }
      ]);
      
      if (catError) {
        console.error('❌ Erro ao inserir categorias:', catError);
        throw catError;
      } else {
        console.log('✅ Categorias criadas com sucesso!');
      }
    }

    console.log('📋 2. Criando bairros...');
    const { data: existingBairros } = await supabase.from('bairros').select('*').limit(1);
    
    if (!existingBairros || existingBairros.length === 0) {
      const { error: bairroError } = await supabase.from('bairros').insert([
        { nome: 'Centro', taxa: 3.00, orderIndex: 0 }
      ]);
      
      if (bairroError) {
        console.error('❌ Erro ao inserir bairros:', bairroError);
        throw bairroError;
      } else {
        console.log('✅ Bairros criados com sucesso!');
      }
    }

    console.log('📋 3. Obtendo categorias para produtos...');
    const { data: categories, error: getCatError } = await supabase.from('categories').select('*');
    
    if (getCatError) {
      console.error('❌ Erro ao obter categorias:', getCatError);
      throw getCatError;
    }

    const caipirinhaCat = categories.find(c => c.name === 'Caipirinhas');
    const copaoCat = categories.find(c => c.name === 'Copão');

    console.log('📦 4. Criando produtos...');
    const { data: existingProducts } = await supabase.from('products').select('*').limit(1);
    
    if (!existingProducts || existingProducts.length === 0) {
      const products = [];

      // Produtos de Caipirinha
      if (caipirinhaCat) {
        products.push(
          { name: 'Caipirinha de Limão', price: 12.00, categoryId: caipirinhaCat.id, orderIndex: 0 },
          { name: 'Caipirinha de Morango', price: 14.00, categoryId: caipirinhaCat.id, orderIndex: 1 },
          { name: 'Caipirinha de Kiwi', price: 15.00, categoryId: caipirinhaCat.id, orderIndex: 2 },
          { name: 'Caipirinha de Maracujá', price: 13.50, categoryId: caipirinhaCat.id, orderIndex: 3 },
          { name: 'Caipirinha de Abacaxi', price: 13.00, categoryId: caipirinhaCat.id, orderIndex: 4 },
          { name: 'Caipirinha de Cajá', price: 14.50, categoryId: caipirinhaCat.id, orderIndex: 5 },
          { name: 'Caipirinha de Caju', price: 15.50, categoryId: caipirinhaCat.id, orderIndex: 6 },
          { name: 'Caipirinha de Manga', price: 14.00, categoryId: caipirinhaCat.id, orderIndex: 7 },
          { name: 'Caipirinha de Tangerina', price: 13.50, categoryId: caipirinhaCat.id, orderIndex: 8 },
          { name: 'Caipirinha de Uva', price: 14.50, categoryId: caipirinhaCat.id, orderIndex: 9 }
        );
      }

      // Produtos de Copão
      if (copaoCat) {
        products.push(
          { name: 'Copão Brahma 600ml', price: 8.00, categoryId: copaoCat.id, orderIndex: 0 },
          { name: 'Copão Skol 600ml', price: 7.50, categoryId: copaoCat.id, orderIndex: 1 },
          { name: 'Copão Antarctica 600ml', price: 8.50, categoryId: copaoCat.id, orderIndex: 2 },
          { name: 'Copão Original 600ml', price: 9.00, categoryId: copaoCat.id, orderIndex: 3 },
          { name: 'Copão Heineken 600ml', price: 12.00, categoryId: copaoCat.id, orderIndex: 4 },
          { name: 'Copão Stella Artois 600ml', price: 13.00, categoryId: copaoCat.id, orderIndex: 5 },
          { name: 'Copão Budweiser 600ml', price: 11.00, categoryId: copaoCat.id, orderIndex: 6 },
          { name: 'Copão Corona 600ml', price: 14.00, categoryId: copaoCat.id, orderIndex: 7 }
        );
      }

      if (products.length > 0) {
        // Inserir produtos em lotes menores para evitar timeout
        const batchSize = 5;
        for (let i = 0; i < products.length; i += batchSize) {
          const batch = products.slice(i, i + batchSize);
          const { error: prodError } = await supabase.from('products').insert(batch);
          
          if (prodError) {
            console.error(`❌ Erro ao inserir produtos lote ${Math.floor(i/batchSize) + 1}:`, prodError);
            throw prodError;
          } else {
            console.log(`✅ Lote ${Math.floor(i/batchSize) + 1} de produtos inserido (${batch.length} produtos)`);
          }
          
          // Pequena pausa entre lotes
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        console.log(`✅ Total: ${products.length} produtos criados!`);
      }
    }

    // Verificar se tudo foi criado corretamente
    console.log('🔍 Verificando dados criados...');
    
    const { data: finalCategories } = await supabase.from('categories').select('*');
    const { data: finalProducts } = await supabase.from('products').select('*');
    const { data: finalBairros } = await supabase.from('bairros').select('*');
    
    console.log(`📊 Resultado final:`);
    console.log(`   - Categorias: ${finalCategories?.length || 0}`);
    console.log(`   - Produtos: ${finalProducts?.length || 0}`);
    console.log(`   - Bairros: ${finalBairros?.length || 0}`);
    
    if (finalCategories?.length && finalProducts?.length && finalBairros?.length) {
      console.log('🎉 SCHEMA CRIADO COM SUCESSO NO SUPABASE!');
      console.log('✅ O sistema agora está usando dados reais do Supabase');
    } else {
      throw new Error('Nem todos os dados foram criados corretamente');
    }

  } catch (error) {
    console.error('❌ Erro crítico no setup:', error);
    console.log('');
    console.log('📋 SOLUÇÃO MANUAL:');
    console.log('1. Acesse: https://supabase.com/dashboard/project/vjjcffkkszsrcvdxxgxy');
    console.log('2. Vá para SQL Editor');
    console.log('3. Execute o SQL do arquivo supabase-schema.sql');
    throw error;
  }
}

createSchemaAndPopulate();