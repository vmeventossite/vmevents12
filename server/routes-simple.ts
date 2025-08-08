import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { supabase } from "./supabase";
import { z } from "zod";

// Sistema EXCLUSIVAMENTE SUPABASE - sem dados temporários
console.log('🔥 SISTEMA SUPABASE PURO: Conectando exclusivamente ao Supabase');

const productSchema = z.object({
  name: z.string(),
  price: z.string()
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

export async function registerRoutes(app: Express): Promise<Server> {
  // Remover rotas desnecessárias - sistema simplificado
  app.get("/api/categories", (req: Request, res: Response) => {
    res.json([]);
  });

  app.get("/api/bairros", (req: Request, res: Response) => {
    res.json([]);
  });

  app.post("/api/page-visits", (req: Request, res: Response) => {
    res.status(200).json({ id: 'mock-visit-id' });
  });

  // Rota para executar SQL diretamente
  app.post("/api/execute-sql", async (req: Request, res: Response) => {
    try {
      const { sql } = req.body;
      const result = await supabase.rpc('exec_sql', { sql_query: sql });
      console.log(`[SQL] Executed: ${sql.substring(0, 100)}...`);
      res.json(result);
    } catch (error) {
      console.error("SQL execution error:", error);
      res.status(500).json({ error: "Failed to execute SQL" });
    }
  });
  // Products API
  app.get("/api/products", async (req: Request, res: Response) => {
    try {
      const { data: products, error } = await supabase
        .from('products')
        .select('id, name, price, created_at');
      
      if (error) {
        console.error("Supabase error:", error);
        if (error.code === '42P01') {
          return res.status(503).json({ 
            error: "Database not initialized", 
            message: "Execute SQL manually in Supabase dashboard",
            sql_file: "supabase-simple.sql"
          });
        }
        throw error;
      }
      
      // Adicionar isPaused = false para compatibilidade com frontend
      const productsWithPaused = (products || []).map(product => ({
        ...product,
        isPaused: false
      }));
      
      console.log(`[SUPABASE] GET /api/products: ${products?.length || 0} products`);
      res.json(productsWithPaused);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ error: "Failed to fetch products" });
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
      
      if (error) throw error;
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
      
      if (error) throw error;
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // Pedidos API
  app.get("/api/pedidos", async (req: Request, res: Response) => {
    try {
      const { data: pedidos, error } = await supabase
        .from('pedidos')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error("Supabase error:", error);
        if (error.code === '42P01') {
          return res.status(503).json({ 
            error: "Database not initialized", 
            message: "Execute SQL manually in Supabase dashboard",
            sql_file: "supabase-simple.sql"
          });
        }
        throw error;
      }
      
      console.log(`[SUPABASE] GET /api/pedidos: ${pedidos?.length || 0} pedidos`);
      res.json(pedidos || []);
    } catch (error) {
      console.error("Error fetching pedidos:", error);
      res.status(500).json({ error: "Failed to fetch pedidos" });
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
      
      if (error) throw error;
      console.log(`[API] POST /api/pedidos: Created pedido ${pedido.id}`);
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
      
      if (error) throw error;
      if (!pedido) {
        return res.status(404).json({ error: "Pedido not found" });
      }
      console.log(`[API] PUT /api/pedidos/${id}: Updated status to ${pedidoData.status || 'unchanged'}`);
      res.json(pedido);
    } catch (error) {
      console.error("Error updating pedido:", error);
      res.status(500).json({ error: "Failed to update pedido" });
    }
  });

  // Rota específica para atualizar status do pedido
  app.patch("/api/pedidos/:id/status", async (req: Request, res: Response) => {
    try {
      const id = req.params.id;
      const { status } = req.body;
      
      if (!['pendente', 'entregue', 'cancelado'].includes(status)) {
        return res.status(400).json({ error: "Status inválido" });
      }

      const { data: pedido, error } = await supabase
        .from('pedidos')
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      if (!pedido) {
        return res.status(404).json({ error: "Pedido not found" });
      }
      
      console.log(`[API] PATCH /api/pedidos/${id}/status: ${status}`);
      res.json(pedido);
    } catch (error) {
      console.error("Error updating pedido status:", error);
      res.status(500).json({ error: "Failed to update status" });
    }
  });

  // DELETE endpoint para deletar um pedido
  app.delete('/api/pedidos/:id', async (req, res) => {
    try {
      const { id } = req.params;
      console.log(`[API] DELETE /api/pedidos/${id}: Deletando pedido`);
      
      const { error } = await supabase
        .from('pedidos')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Erro do Supabase:', error);
        throw error;
      }
      
      console.log(`[API] DELETE /api/pedidos/${id}: Pedido deletado com sucesso`);
      res.json({ success: true, message: 'Pedido excluído com sucesso' });
    } catch (error) {
      console.error('Erro ao deletar pedido:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}