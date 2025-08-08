import { Request, Response } from 'express';

// Dados temporários em memória até executar SQL no Supabase
let tempProducts = [
  { id: 1, name: 'Caipirinha de Limão', price: '12.00', isPaused: false },
  { id: 2, name: 'Caipirinha de Morango', price: '14.00', isPaused: false },
  { id: 3, name: 'Caipirinha de Kiwi', price: '15.00', isPaused: false },
  { id: 4, name: 'Caipirinha de Maracujá', price: '13.50', isPaused: false },
  { id: 5, name: 'Caipirinha de Abacaxi', price: '13.00', isPaused: false },
  { id: 6, name: 'Copão Brahma 600ml', price: '8.00', isPaused: false },
  { id: 7, name: 'Copão Skol 600ml', price: '7.50', isPaused: false },
  { id: 8, name: 'Copão Antarctica 600ml', price: '8.50', isPaused: false },
  { id: 9, name: 'Copão Original 600ml', price: '9.00', isPaused: false },
  { id: 10, name: 'Copão Heineken 600ml', price: '12.00', isPaused: false }
];

let tempPedidos: any[] = [];
let nextProductId = 11;

export const setupTemporaryRoutes = (app: any) => {
  // GET /api/products - Listar produtos
  app.get('/api/products', (req: Request, res: Response) => {
    console.log('📦 Listando produtos temporários:', tempProducts.length);
    res.json(tempProducts);
  });

  // POST /api/products - Criar produto
  app.post('/api/products', (req: Request, res: Response) => {
    const { name, price, isPaused = false } = req.body;
    
    if (!name || !price) {
      return res.status(400).json({ error: 'Nome e preço são obrigatórios' });
    }

    const newProduct = {
      id: nextProductId++,
      name,
      price,
      isPaused
    };

    tempProducts.push(newProduct);
    console.log('✅ Produto criado:', newProduct);
    res.status(201).json(newProduct);
  });

  // PUT /api/products/:id - Atualizar produto
  app.put('/api/products/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const productIndex = tempProducts.findIndex(p => p.id === id);
    
    if (productIndex === -1) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    tempProducts[productIndex] = { ...tempProducts[productIndex], ...req.body };
    console.log('📝 Produto atualizado:', tempProducts[productIndex]);
    res.json(tempProducts[productIndex]);
  });

  // DELETE /api/products/:id - Excluir produto
  app.delete('/api/products/:id', (req: Request, res: Response) => {
    const id = parseInt(req.params.id);
    const productIndex = tempProducts.findIndex(p => p.id === id);
    
    if (productIndex === -1) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }

    const deleted = tempProducts.splice(productIndex, 1)[0];
    console.log('🗑️ Produto excluído:', deleted);
    res.json({ message: 'Produto excluído com sucesso' });
  });

  // GET /api/pedidos - Listar pedidos
  app.get('/api/pedidos', (req: Request, res: Response) => {
    console.log('📋 Listando pedidos temporários:', tempPedidos.length);
    res.json(tempPedidos);
  });

  // POST /api/pedidos - Criar pedido
  app.post('/api/pedidos', (req: Request, res: Response) => {
    const { codigoPedido, clienteNome, clienteWhatsapp, itens, total, formaPagamento, observacao } = req.body;
    
    if (!codigoPedido || !clienteNome || !clienteWhatsapp || !itens || !total) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }

    const newPedido = {
      id: `temp-${Date.now()}`,
      codigoPedido,
      clienteNome,
      clienteWhatsapp,
      itens,
      total,
      formaPagamento: formaPagamento || '',
      observacao: observacao || '',
      status: 'pendente',
      dataCriacao: new Date().toISOString()
    };

    tempPedidos.push(newPedido);
    console.log('🛒 Pedido criado:', { codigo: codigoPedido, cliente: clienteNome, total });
    res.status(201).json(newPedido);
  });

  console.log('🔄 Sistema temporário ativo - dados em memória até SQL do Supabase');
};