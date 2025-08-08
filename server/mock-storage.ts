// Sistema temporário com dados mockados até as tabelas do Supabase serem criadas

export interface Category {
  id: number;
  name: string;
  orderIndex: number;
}

export interface Product {
  id: number;
  name: string;
  price: string;
  categoryId: number;
  isPaused: boolean;
  orderIndex: number;
}

export interface Pedido {
  id: string;
  codigoPedido: string;
  clienteNome: string;
  clienteWhatsapp: string;
  clienteEndereco: string;
  clienteNumero: string;
  clienteComplemento: string;
  clienteBairro: string;
  clienteReferencia: string;
  itens: any[];
  total: string;
  taxaEntrega: string;
  formaPagamento: string;
  troco: string;
  observacao: string;
  status: string;
  discountAmount: string;
  dataCriacao: string;
}

export interface Bairro {
  id: number;
  nome: string;
  taxa: string;
  orderIndex: number;
}

// Dados temporários
const mockCategories: Category[] = [
  { id: 1, name: 'Caipirinhas', orderIndex: 0 },
  { id: 2, name: 'Copão', orderIndex: 1 }
];

const mockProducts: Product[] = [
  // Caipirinhas
  { id: 1, name: 'Caipirinha de Limão', price: '12.00', categoryId: 1, isPaused: false, orderIndex: 0 },
  { id: 2, name: 'Caipirinha de Morango', price: '14.00', categoryId: 1, isPaused: false, orderIndex: 1 },
  { id: 3, name: 'Caipirinha de Kiwi', price: '15.00', categoryId: 1, isPaused: false, orderIndex: 2 },
  { id: 4, name: 'Caipirinha de Maracujá', price: '13.50', categoryId: 1, isPaused: false, orderIndex: 3 },
  { id: 5, name: 'Caipirinha de Abacaxi', price: '13.00', categoryId: 1, isPaused: false, orderIndex: 4 },
  { id: 6, name: 'Caipirinha de Cajá', price: '14.50', categoryId: 1, isPaused: false, orderIndex: 5 },
  { id: 7, name: 'Caipirinha de Caju', price: '15.50', categoryId: 1, isPaused: false, orderIndex: 6 },
  { id: 8, name: 'Caipirinha de Manga', price: '14.00', categoryId: 1, isPaused: false, orderIndex: 7 },
  { id: 9, name: 'Caipirinha de Tangerina', price: '13.50', categoryId: 1, isPaused: false, orderIndex: 8 },
  { id: 10, name: 'Caipirinha de Uva', price: '14.50', categoryId: 1, isPaused: false, orderIndex: 9 },
  
  // Copão
  { id: 11, name: 'Copão Brahma 600ml', price: '8.00', categoryId: 2, isPaused: false, orderIndex: 0 },
  { id: 12, name: 'Copão Skol 600ml', price: '7.50', categoryId: 2, isPaused: false, orderIndex: 1 },
  { id: 13, name: 'Copão Antarctica 600ml', price: '8.50', categoryId: 2, isPaused: false, orderIndex: 2 },
  { id: 14, name: 'Copão Original 600ml', price: '9.00', categoryId: 2, isPaused: false, orderIndex: 3 },
  { id: 15, name: 'Copão Heineken 600ml', price: '12.00', categoryId: 2, isPaused: false, orderIndex: 4 },
  { id: 16, name: 'Copão Stella Artois 600ml', price: '13.00', categoryId: 2, isPaused: false, orderIndex: 5 },
  { id: 17, name: 'Copão Budweiser 600ml', price: '11.00', categoryId: 2, isPaused: false, orderIndex: 6 },
  { id: 18, name: 'Copão Corona 600ml', price: '14.00', categoryId: 2, isPaused: false, orderIndex: 7 }
];

const mockBairros: Bairro[] = [
  { id: 1, nome: 'Centro', taxa: '3.00', orderIndex: 0 }
];

const mockPedidos: Pedido[] = [];

export class MockStorage {
  async getCategories(): Promise<Category[]> {
    return [...mockCategories];
  }

  async createCategory(data: Partial<Category>): Promise<Category> {
    const newId = Math.max(...mockCategories.map(c => c.id)) + 1;
    const category: Category = {
      id: newId,
      name: data.name || '',
      orderIndex: data.orderIndex || 0
    };
    mockCategories.push(category);
    return category;
  }

  async updateCategory(id: number, data: Partial<Category>): Promise<Category | null> {
    const index = mockCategories.findIndex(c => c.id === id);
    if (index === -1) return null;
    
    mockCategories[index] = { ...mockCategories[index], ...data };
    return mockCategories[index];
  }

  async deleteCategory(id: number): Promise<boolean> {
    const index = mockCategories.findIndex(c => c.id === id);
    if (index === -1) return false;
    
    mockCategories.splice(index, 1);
    return true;
  }

  async getProducts(): Promise<Product[]> {
    return [...mockProducts];
  }

  async getProductsByCategory(categoryId: number): Promise<Product[]> {
    return mockProducts.filter(p => p.categoryId === categoryId);
  }

  async createProduct(data: Partial<Product>): Promise<Product> {
    const newId = Math.max(...mockProducts.map(p => p.id)) + 1;
    const product: Product = {
      id: newId,
      name: data.name || '',
      price: data.price || '0.00',
      categoryId: data.categoryId || 1,
      isPaused: data.isPaused || false,
      orderIndex: data.orderIndex || 0
    };
    mockProducts.push(product);
    return product;
  }

  async updateProduct(id: number, data: Partial<Product>): Promise<Product | null> {
    const index = mockProducts.findIndex(p => p.id === id);
    if (index === -1) return null;
    
    mockProducts[index] = { ...mockProducts[index], ...data };
    return mockProducts[index];
  }

  async deleteProduct(id: number): Promise<boolean> {
    const index = mockProducts.findIndex(p => p.id === id);
    if (index === -1) return false;
    
    mockProducts.splice(index, 1);
    return true;
  }

  async getBairros(): Promise<Bairro[]> {
    return [...mockBairros];
  }

  async getPedidos(): Promise<Pedido[]> {
    return [...mockPedidos].sort((a, b) => new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime());
  }

  async getPedido(id: string): Promise<Pedido | null> {
    return mockPedidos.find(p => p.id === id) || null;
  }

  async createPedido(data: Partial<Pedido>): Promise<Pedido> {
    const pedido: Pedido = {
      id: crypto.randomUUID(),
      codigoPedido: data.codigoPedido || `A${Math.floor(Math.random() * 9999)}`,
      clienteNome: data.clienteNome || '',
      clienteWhatsapp: data.clienteWhatsapp || '',
      clienteEndereco: data.clienteEndereco || '',
      clienteNumero: data.clienteNumero || '',
      clienteComplemento: data.clienteComplemento || '',
      clienteBairro: data.clienteBairro || 'Não informado',
      clienteReferencia: data.clienteReferencia || '',
      itens: data.itens || [],
      total: data.total || '0.00',
      taxaEntrega: data.taxaEntrega || '0.00',
      formaPagamento: data.formaPagamento || 'Não informado',
      troco: data.troco || '0',
      observacao: data.observacao || '',
      status: data.status || 'pendente',
      discountAmount: data.discountAmount || '0.00',
      dataCriacao: new Date().toISOString()
    };
    mockPedidos.push(pedido);
    return pedido;
  }

  async updatePedido(id: string, data: Partial<Pedido>): Promise<Pedido | null> {
    const index = mockPedidos.findIndex(p => p.id === id);
    if (index === -1) return null;
    
    mockPedidos[index] = { ...mockPedidos[index], ...data };
    return mockPedidos[index];
  }
}