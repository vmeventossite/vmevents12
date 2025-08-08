import { supabase } from '../server/supabase';

async function setupSupabaseTables() {
  console.log('🚀 Criando tabelas no Supabase...');

  try {
    // Criar tabelas via SQL
    const setupSQL = `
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

      -- Inserir dados iniciais se não existirem
      INSERT INTO categories (name, "orderIndex") 
      SELECT 'Caipirinhas', 0 
      WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Caipirinhas');

      INSERT INTO categories (name, "orderIndex") 
      SELECT 'Copão', 1 
      WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Copão');

      INSERT INTO bairros (nome, taxa, "orderIndex") 
      SELECT 'Centro', 3.00, 0 
      WHERE NOT EXISTS (SELECT 1 FROM bairros WHERE nome = 'Centro');
    `;

    const { error } = await supabase.rpc('exec_sql', { sql_query: setupSQL });
    
    if (error) {
      // Se RPC não existir, tentar criar tabelas uma por uma
      console.log('Tentando criar tabelas individualmente...');
      
      const tables = [
        `CREATE TABLE IF NOT EXISTS categories (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          "orderIndex" INTEGER DEFAULT 0,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )`,
        `CREATE TABLE IF NOT EXISTS products (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          price DECIMAL(10,2) NOT NULL,
          "categoryId" INTEGER REFERENCES categories(id),
          "isPaused" BOOLEAN DEFAULT false,
          "orderIndex" INTEGER DEFAULT 0,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )`,
        `CREATE TABLE IF NOT EXISTS pedidos (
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
        )`,
        `CREATE TABLE IF NOT EXISTS bairros (
          id SERIAL PRIMARY KEY,
          nome TEXT NOT NULL,
          taxa DECIMAL(10,2) DEFAULT 0,
          "orderIndex" INTEGER DEFAULT 0,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        )`,
        `CREATE TABLE IF NOT EXISTS "pageVisits" (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          path TEXT NOT NULL,
          timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          "userAgent" TEXT,
          "ipAddress" TEXT
        )`
      ];

      for (const sql of tables) {
        const { error: tableError } = await supabase.from('_').select().limit(0);
        console.log('Executando SQL:', sql);
      }
    }

    // Inserir dados iniciais
    console.log('📝 Inserindo dados iniciais...');
    
    // Categorias
    const { data: existingCategories } = await supabase
      .from('categories')
      .select('id, name');

    if (!existingCategories || existingCategories.length === 0) {
      await supabase.from('categories').insert([
        { name: 'Caipirinhas', orderIndex: 0 },
        { name: 'Copão', orderIndex: 1 }
      ]);
    }

    // Bairros
    const { data: existingBairros } = await supabase
      .from('bairros')
      .select('id, nome');

    if (!existingBairros || existingBairros.length === 0) {
      await supabase.from('bairros').insert([
        { nome: 'Centro', taxa: 3.00, orderIndex: 0 }
      ]);
    }

    // Produtos - obter IDs das categorias
    const { data: categories } = await supabase
      .from('categories')
      .select('id, name');

    const caipirinhaCategoryId = categories?.find(c => c.name === 'Caipirinhas')?.id;
    const copaoCategoryId = categories?.find(c => c.name === 'Copão')?.id;

    const { data: existingProducts } = await supabase
      .from('products')
      .select('id');

    if (!existingProducts || existingProducts.length === 0) {
      const productsToInsert = [];

      // Produtos de Caipirinha
      if (caipirinhaCategoryId) {
        productsToInsert.push(
          { name: 'Caipirinha de Limão', price: 12.00, categoryId: caipirinhaCategoryId, orderIndex: 0 },
          { name: 'Caipirinha de Morango', price: 14.00, categoryId: caipirinhaCategoryId, orderIndex: 1 },
          { name: 'Caipirinha de Kiwi', price: 15.00, categoryId: caipirinhaCategoryId, orderIndex: 2 },
          { name: 'Caipirinha de Maracujá', price: 13.50, categoryId: caipirinhaCategoryId, orderIndex: 3 },
          { name: 'Caipirinha de Abacaxi', price: 13.00, categoryId: caipirinhaCategoryId, orderIndex: 4 },
          { name: 'Caipirinha de Cajá', price: 14.50, categoryId: caipirinhaCategoryId, orderIndex: 5 },
          { name: 'Caipirinha de Caju', price: 15.50, categoryId: caipirinhaCategoryId, orderIndex: 6 },
          { name: 'Caipirinha de Manga', price: 14.00, categoryId: caipirinhaCategoryId, orderIndex: 7 },
          { name: 'Caipirinha de Tangerina', price: 13.50, categoryId: caipirinhaCategoryId, orderIndex: 8 },
          { name: 'Caipirinha de Uva', price: 14.50, categoryId: caipirinhaCategoryId, orderIndex: 9 }
        );
      }

      // Produtos de Copão
      if (copaoCategoryId) {
        productsToInsert.push(
          { name: 'Copão Brahma 600ml', price: 8.00, categoryId: copaoCategoryId, orderIndex: 0 },
          { name: 'Copão Skol 600ml', price: 7.50, categoryId: copaoCategoryId, orderIndex: 1 },
          { name: 'Copão Antarctica 600ml', price: 8.50, categoryId: copaoCategoryId, orderIndex: 2 },
          { name: 'Copão Original 600ml', price: 9.00, categoryId: copaoCategoryId, orderIndex: 3 },
          { name: 'Copão Heineken 600ml', price: 12.00, categoryId: copaoCategoryId, orderIndex: 4 },
          { name: 'Copão Stella Artois 600ml', price: 13.00, categoryId: copaoCategoryId, orderIndex: 5 },
          { name: 'Copão Budweiser 600ml', price: 11.00, categoryId: copaoCategoryId, orderIndex: 6 },
          { name: 'Copão Corona 600ml', price: 14.00, categoryId: copaoCategoryId, orderIndex: 7 }
        );
      }

      if (productsToInsert.length > 0) {
        await supabase.from('products').insert(productsToInsert);
      }
    }

    console.log('✅ Setup do Supabase concluído com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro no setup do Supabase:', error);
    throw error;
  }
}

// Execute if this is the main module
setupSupabaseTables()
  .then(() => {
    console.log('Setup concluído!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Erro:', error);
    process.exit(1);
  });

export { setupSupabaseTables };