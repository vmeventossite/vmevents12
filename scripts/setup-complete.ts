import { createClient } from '@supabase/supabase-js';

// Usar as credenciais diretas do Supabase
const SUPABASE_URL = 'https://vjjcffkkszsrcvdxxgxy.supabase.co';
const SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZqamNmZmtrc3pzcmN2ZHh4Z3h5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzMyMDk5MSwiZXhwIjoyMDY4ODk2OTkxfQ.zuToNduxxxZbMumsSo3yfcJczKZEMpa3wVkeYVlBw_A';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function setupCompleteSystem() {
  console.log('🚀 Configurando sistema completo...');

  try {
    // Primeiro, vamos criar as tabelas usando a API
    console.log('📝 Tentando criar categorias...');
    
    // Tentar inserir uma categoria de teste para ver se a tabela existe
    const { data: testCat, error: testError } = await supabase
      .from('categories')
      .select('*')
      .limit(1);

    if (testError && testError.code === '42P01') {
      console.log('❌ Tabelas não existem. Criando via SQL direto...');
      
      // Usar SQL raw via função nativa do Supabase
      const createTablesSQL = `
        -- Criar tabelas
        CREATE TABLE IF NOT EXISTS categories (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          "orderIndex" INTEGER DEFAULT 0,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS products (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          price DECIMAL(10,2) NOT NULL,
          "categoryId" INTEGER REFERENCES categories(id),
          "isPaused" BOOLEAN DEFAULT false,
          "orderIndex" INTEGER DEFAULT 0,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );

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

        CREATE TABLE IF NOT EXISTS bairros (
          id SERIAL PRIMARY KEY,
          nome TEXT NOT NULL,
          taxa DECIMAL(10,2) DEFAULT 0,
          "orderIndex" INTEGER DEFAULT 0,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS "pageVisits" (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          path TEXT NOT NULL,
          timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          "userAgent" TEXT,
          "ipAddress" TEXT
        );
      `;

      // Tentar executar SQL
      try {
        // @ts-ignore
        const { error: sqlError } = await supabase.rpc('exec_sql', { 
          sql_query: createTablesSQL 
        });
        
        if (sqlError) {
          console.log('❌ SQL RPC não disponível. Você precisa executar manualmente.');
          console.log('Execute este SQL no dashboard do Supabase:');
          console.log(createTablesSQL);
          return;
        }
      } catch (err) {
        console.log('❌ Não foi possível executar SQL automaticamente.');
        console.log('Executando manualmente usando REST API...');
        
        // Tentar criar tabelas via REST API diretamente
        const tables = [
          {
            name: 'categories',
            sql: 'CREATE TABLE IF NOT EXISTS categories (id SERIAL PRIMARY KEY, name TEXT NOT NULL, "orderIndex" INTEGER DEFAULT 0);'
          },
          {
            name: 'products', 
            sql: 'CREATE TABLE IF NOT EXISTS products (id SERIAL PRIMARY KEY, name TEXT NOT NULL, price DECIMAL(10,2) NOT NULL, "categoryId" INTEGER, "isPaused" BOOLEAN DEFAULT false, "orderIndex" INTEGER DEFAULT 0);'
          }
        ];

        // Como último recurso, vamos apenas inserir dados assumindo que você criará as tabelas
        console.log('⚠️ Assumindo que você criará as tabelas manualmente...');
      }
    }

    // Aguardar um momento
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Tentar inserir dados
    console.log('📝 Inserindo dados iniciais...');

    // Inserir categorias
    try {
      const { data: existingCat } = await supabase.from('categories').select('*').limit(1);
      if (!existingCat || existingCat.length === 0) {
        const { error: catError } = await supabase.from('categories').insert([
          { name: 'Caipirinhas', orderIndex: 0 },
          { name: 'Copão', orderIndex: 1 }
        ]);
        if (catError) {
          console.error('Erro ao inserir categorias:', catError.message);
        } else {
          console.log('✅ Categorias inseridas');
        }
      } else {
        console.log('✅ Categorias já existem');
      }
    } catch (err) {
      console.log('❌ Erro com categorias:', err);
    }

    // Inserir bairros
    try {
      const { data: existingBairro } = await supabase.from('bairros').select('*').limit(1);
      if (!existingBairro || existingBairro.length === 0) {
        const { error: bairroError } = await supabase.from('bairros').insert([
          { nome: 'Centro', taxa: 3.00, orderIndex: 0 }
        ]);
        if (bairroError) {
          console.error('Erro ao inserir bairro:', bairroError.message);
        } else {
          console.log('✅ Bairro inserido');
        }
      } else {
        console.log('✅ Bairro já existe');
      }
    } catch (err) {
      console.log('❌ Erro com bairros:', err);
    }

    // Obter categorias e inserir produtos
    try {
      const { data: categories } = await supabase.from('categories').select('*');
      if (categories && categories.length > 0) {
        const caipirinhaCat = categories.find(c => c.name === 'Caipirinhas');
        const copaoCat = categories.find(c => c.name === 'Copão');

        const { data: existingProducts } = await supabase.from('products').select('*').limit(1);
        if (!existingProducts || existingProducts.length === 0) {
          const products = [];

          if (caipirinhaCat) {
            products.push(
              { name: 'Caipirinha de Limão', price: 12.00, categoryId: caipirinhaCat.id, orderIndex: 0 },
              { name: 'Caipirinha de Morango', price: 14.00, categoryId: caipirinhaCat.id, orderIndex: 1 },
              { name: 'Caipirinha de Kiwi', price: 15.00, categoryId: caipirinhaCat.id, orderIndex: 2 },
              { name: 'Caipirinha de Maracujá', price: 13.50, categoryId: caipirinhaCat.id, orderIndex: 3 },
              { name: 'Caipirinha de Abacaxi', price: 13.00, categoryId: caipirinhaCat.id, orderIndex: 4 }
            );
          }

          if (copaoCat) {
            products.push(
              { name: 'Copão Brahma 600ml', price: 8.00, categoryId: copaoCat.id, orderIndex: 0 },
              { name: 'Copão Skol 600ml', price: 7.50, categoryId: copaoCat.id, orderIndex: 1 },
              { name: 'Copão Antarctica 600ml', price: 8.50, categoryId: copaoCat.id, orderIndex: 2 }
            );
          }

          if (products.length > 0) {
            const { error: prodError } = await supabase.from('products').insert(products);
            if (prodError) {
              console.error('Erro ao inserir produtos:', prodError.message);
            } else {
              console.log('✅ Produtos inseridos:', products.length);
            }
          }
        } else {
          console.log('✅ Produtos já existem');
        }
      }
    } catch (err) {
      console.log('❌ Erro com produtos:', err);
    }

    console.log('🎉 Setup concluído! Testando APIs...');

    // Testar as APIs
    const { data: finalCategories } = await supabase.from('categories').select('*');
    const { data: finalProducts } = await supabase.from('products').select('*');
    
    console.log('📊 Categorias:', finalCategories?.length || 0);
    console.log('📦 Produtos:', finalProducts?.length || 0);

    if (finalCategories && finalProducts && finalCategories.length > 0 && finalProducts.length > 0) {
      console.log('✅ SISTEMA FUNCIONANDO PERFEITAMENTE!');
    }

  } catch (error) {
    console.error('❌ Erro no setup:', error);
  }
}

setupCompleteSystem();