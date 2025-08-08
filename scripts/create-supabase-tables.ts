import { supabase } from '../server/supabase';

async function createTables() {
  console.log('🚀 Criando tabelas no Supabase via API...');

  try {
    // Primeiro, vamos tentar criar as tabelas usando SQL via RPC
    const sqlCommands = [
      // Categorias
      `CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        "orderIndex" INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );`,
      
      // Produtos
      `CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        "categoryId" INTEGER REFERENCES categories(id),
        "isPaused" BOOLEAN DEFAULT false,
        "orderIndex" INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );`,
      
      // Pedidos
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
      );`,
      
      // Bairros
      `CREATE TABLE IF NOT EXISTS bairros (
        id SERIAL PRIMARY KEY,
        nome TEXT NOT NULL,
        taxa DECIMAL(10,2) DEFAULT 0,
        "orderIndex" INTEGER DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );`,
      
      // Page visits
      `CREATE TABLE IF NOT EXISTS "pageVisits" (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        path TEXT NOT NULL,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        "userAgent" TEXT,
        "ipAddress" TEXT
      );`
    ];

    // Tentar executar via RPC se existe
    for (const sql of sqlCommands) {
      try {
        const { error } = await supabase.rpc('exec_sql', { sql_query: sql });
        if (error) {
          console.log(`RPC não disponível, usando inserção direta para tabelas...`);
          break;
        }
        console.log('✅ SQL executado:', sql.substring(0, 50) + '...');
      } catch (err) {
        console.log('RPC não disponível, continuando com inserção direta...');
        break;
      }
    }

    // Inserir dados iniciais
    console.log('📝 Inserindo dados iniciais...');

    // Inserir categorias
    const { data: existingCategories } = await supabase.from('categories').select('*');
    if (!existingCategories || existingCategories.length === 0) {
      const { error: catError } = await supabase.from('categories').insert([
        { name: 'Caipirinhas', orderIndex: 0 },
        { name: 'Copão', orderIndex: 1 }
      ]);
      if (catError) {
        console.error('Erro ao inserir categorias:', catError);
      } else {
        console.log('✅ Categorias inseridas');
      }
    }

    // Inserir bairro
    const { data: existingBairros } = await supabase.from('bairros').select('*');
    if (!existingBairros || existingBairros.length === 0) {
      const { error: bairroError } = await supabase.from('bairros').insert([
        { nome: 'Centro', taxa: 3.00, orderIndex: 0 }
      ]);
      if (bairroError) {
        console.error('Erro ao inserir bairros:', bairroError);
      } else {
        console.log('✅ Bairros inseridos');
      }
    }

    // Obter IDs das categorias
    const { data: categories } = await supabase.from('categories').select('*');
    if (!categories) {
      console.error('Não foi possível obter categorias');
      return;
    }

    const caipirinhaCat = categories.find(c => c.name === 'Caipirinhas');
    const copaoCat = categories.find(c => c.name === 'Copão');

    // Inserir produtos
    const { data: existingProducts } = await supabase.from('products').select('*');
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
        const { error: prodError } = await supabase.from('products').insert(products);
        if (prodError) {
          console.error('Erro ao inserir produtos:', prodError);
        } else {
          console.log('✅ Produtos inseridos:', products.length);
        }
      }
    }

    console.log('✅ Setup do Supabase concluído!');

  } catch (error) {
    console.error('❌ Erro no setup:', error);
  }
}

createTables();