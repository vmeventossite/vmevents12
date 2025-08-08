// Temporary compatibility layer for Supabase migration
// This provides stub implementations to prevent build errors

import { 
  categoriesApi, 
  productsApi, 
  bairrosApi, 
  pedidosApi, 
  // iceFlavorsApi, 
  // alcoholOptionsApi,
  // clientOriginsApi,
  // analyticsApi,
  settingsApi 
} from './api';

// Re-export APIs for compatibility with imports
export { categoriesApi, productsApi, bairrosApi, pedidosApi };

// Re-export API functions with old names for compatibility
export const fetchCategories = categoriesApi.getAll;
export const addCategory = categoriesApi.create;
export const updateCategory = categoriesApi.update;
export const deleteCategory = categoriesApi.delete;

export const fetchProducts = (categoryId?: number) => productsApi.getAll(categoryId);
export const fetchAllProducts = () => productsApi.getAll();
export const addProduct = productsApi.create;
export const updateProduct = productsApi.update;
export const deleteProduct = productsApi.delete;
export const updateProductOrder = (id: number, orderIndex: number) => 
  productsApi.update(id, { orderIndex });

export const fetchBairros = bairrosApi.getAll;
export const addBairro = bairrosApi.create;
export const updateBairro = bairrosApi.update;
export const deleteBairro = bairrosApi.delete;
export const updateBairroOrder = (id: number, orderIndex: number) => 
  bairrosApi.update(id, { orderIndex });

export const savePedido = pedidosApi.create;
export const fetchPedidos = pedidosApi.getAll;
export const fetchPedidoById = pedidosApi.get;
export const updatePedidoStatus = (id: number, status: string) => pedidosApi.update(id, { status });
export const deletePedido = pedidosApi.delete;

export const toggleProductPause = (id: number, isPaused: boolean) => 
  productsApi.update(id, { isPaused });

// Additional API stubs
export const iceFlavorsApi = {
  getAll: () => Promise.resolve([]),
  create: (data: any) => Promise.resolve({ id: 1, ...data }),
  update: (id: number, data: any) => Promise.resolve(true),
  delete: (id: number) => Promise.resolve(true)
};

export const alcoholOptionsApi = {
  getAll: () => Promise.resolve([]),
  create: (data: any) => Promise.resolve({ id: 1, ...data }),
  update: (id: number, data: any) => Promise.resolve(true),
  delete: (id: number) => Promise.resolve(true)
};

export const clientOriginsApi = {
  getAll: () => Promise.resolve([]),
  create: (data: any) => Promise.resolve({ id: 1, ...data }),
  update: (id: number, data: any) => Promise.resolve(true),
  delete: (id: number) => Promise.resolve(true)
};

// Type definitions for compatibility
export interface SupabaseCategory {
  id: number;
  name: string;
  order_index: number | null;
}

export interface SupabaseProduct {
  id: number;
  name: string;
  price: number;
  category_id: number;
  is_paused: boolean | null;
  order_index: number | null;
}

export interface SupabaseBairro {
  id: number;
  nome: string;
  taxa: number;
  order_index: number | null;
}

// Supabase client stub
export const supabase = {
  from: (table: string) => ({
    select: (columns: string) => ({
      eq: (column: string, value: any) => ({
        single: () => Promise.resolve({ data: null, error: new Error('Supabase not available') }),
        order: (column: string, options?: any) => Promise.resolve({ data: [], error: new Error('Supabase not available') }),
        limit: (count: number) => Promise.resolve({ data: [], error: new Error('Supabase not available') }),
        gte: (column: string, value: any) => Promise.resolve({ data: [], error: new Error('Supabase not available') })
      }),
      order: (column: string, options?: any) => Promise.resolve({ data: [], error: new Error('Supabase not available') }),
      limit: (count: number) => Promise.resolve({ data: [], error: new Error('Supabase not available') })
    }),
    insert: (data: any) => Promise.resolve({ data: null, error: new Error('Supabase not available') }),
    update: (data: any) => ({
      eq: (column: string, value: any) => Promise.resolve({ data: null, error: new Error('Supabase not available') })
    }),
    delete: () => ({
      eq: (column: string, value: any) => Promise.resolve({ data: null, error: new Error('Supabase not available') })
    })
  }),
  channel: (name: string) => ({
    on: (event: string, options: any, callback: Function) => ({
      subscribe: (callback: Function) => {
        callback('CHANNEL_ERROR');
        return { status: 'error' };
      }
    })
  }),
  removeChannel: (channel: any) => {}
};