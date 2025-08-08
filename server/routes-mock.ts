import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { supabase } from "./supabase";
import { z } from "zod";

// Sistema com fallback para dados temporários se Supabase não estiver disponível
console.log('🚀 SISTEMA COM FALLBACK: Tentará Supabase, fallback para dados temporários');

const productSchema = z.object({
  name: z.string(),
  price: z.string(),
  isPaused: z.boolean().default(false)
});

const pedidoSchema = z.object({
  codigoPedido: z.string(),
  clienteNome: z.string(),
  clienteWhatsapp: z.string(),
  itens: z.array(z.any()),
  total: z.string(),
  formaPagamento: z.string().default(''),
  observacao: z.string().default(''),
  status: z.string().default('pendente')
});

// Dados temporários de fallback
const mockProducts = [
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

let mockPedidos: any[] = [];
let nextPedidoId = 1;

export async function registerRoutes(app: Express): Promise<Server> {
  // Products API
  app.get("/api/products", async (req: Request, res: Response) => {
    try {
      const { data: products, error } = await supabase
        .from('products')
        .select('*')
        .eq('isPaused', false);
      
      if (error || !products) {
        console.log(`[FALLBACK] Using mock products: ${mockProducts.length} items`);
        return res.json(mockProducts.filter(p => !p.isPaused));
      }
      
      console.log(`[SUPABASE] GET /api/products: ${products?.length || 0} products`);
      res.json(products);
    } catch (error) {
      console.log(`[FALLBACK] Using mock products due to error`);
      res.json(mockProducts.filter(p => !p.isPaused));
    }
  });

  app.post("/api/products", async (req: Request, res: Response) => {
    try {
      const productData = productSchema.parse(req.body);
      const { data: product, error } = await supabase
        .from('products')
        .insert([productData])
        .select()
        .single();
      
      if (error) {
        // Fallback para dados temporários
        const newProduct = {
          id: mockProducts.length + 1,
          ...productData
        };
        mockProducts.push(newProduct);
        return res.status(201).json(newProduct);
      }
      
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ error: "Failed to create product" });
    }
  });

  app.put("/api/products/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const productData = productSchema.partial().parse(req.body);
      
      const { data: product, error } = await supabase
        .from('products')
        .update(productData)
        .eq('id', id)
        .select()
        .single();
      
      if (error) {
        // Fallback para dados temporários
        const productIndex = mockProducts.findIndex(p => p.id === id);
        if (productIndex === -1) {
          return res.status(404).json({ error: "Product not found" });
        }
        mockProducts[productIndex] = { ...mockProducts[productIndex], ...productData };
        return res.json(mockProducts[productIndex]);
      }
      
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  // Pedidos API
  app.get("/api/pedidos", async (req: Request, res: Response) => {
    try {
      const { data: pedidos, error } = await supabase
        .from('pedidos')
        .select('*')
        .order('dataCriacao', { ascending: false });
      
      if (error || !pedidos) {
        console.log(`[FALLBACK] Using mock pedidos: ${mockPedidos.length} items`);
        return res.json(mockPedidos.sort((a, b) => new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime()));
      }
      
      console.log(`[SUPABASE] GET /api/pedidos: ${pedidos?.length || 0} pedidos`);
      res.json(pedidos);
    } catch (error) {
      console.log(`[FALLBACK] Using mock pedidos due to error`);
      res.json(mockPedidos.sort((a, b) => new Date(b.dataCriacao).getTime() - new Date(a.dataCriacao).getTime()));
    }
  });

  app.post("/api/pedidos", async (req: Request, res: Response) => {
    try {
      const pedidoData = pedidoSchema.parse(req.body);
      
      const { data: pedido, error } = await supabase
        .from('pedidos')
        .insert([pedidoData])
        .select()
        .single();
      
      if (error) {
        // Fallback para dados temporários
        const newPedido = {
          id: `temp-${nextPedidoId++}`,
          ...pedidoData,
          dataCriacao: new Date().toISOString()
        };
        mockPedidos.push(newPedido);
        console.log(`[FALLBACK] Created pedido ${newPedido.id} in memory`);
        return res.status(201).json(newPedido);
      }
      
      console.log(`[SUPABASE] Created pedido ${pedido.id}`);
      res.status(201).json(pedido);
    } catch (error) {
      console.error("Error creating pedido:", error);
      res.status(500).json({ error: "Failed to create pedido" });
    }
  });

  app.put("/api/pedidos/:id", async (req: Request, res: Response) => {
    try {
      const id = req.params.id;
      const pedidoData = pedidoSchema.partial().parse(req.body);
      
      const { data: pedido, error } = await supabase
        .from('pedidos')
        .update(pedidoData)
        .eq('id', id)
        .select()
        .single();
      
      if (error) {
        // Fallback para dados temporários
        const pedidoIndex = mockPedidos.findIndex(p => p.id === id);
        if (pedidoIndex === -1) {
          return res.status(404).json({ error: "Pedido not found" });
        }
        mockPedidos[pedidoIndex] = { ...mockPedidos[pedidoIndex], ...pedidoData };
        return res.json(mockPedidos[pedidoIndex]);
      }
      
      res.json(pedido);
    } catch (error) {
      console.error("Error updating pedido:", error);
      res.status(500).json({ error: "Failed to update pedido" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}