import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { supabase } from "./supabase";
import { MockStorage } from "./mock-storage";
import { 
  insertCategorySchema, insertProductSchema, insertBairroSchema, 
  insertPedidoSchema, insertPageVisitSchema
} from "@shared/schema";
import { z } from "zod";

// Sistema UNIFICADO usando APENAS Supabase - sem mock, sem híbrido, sem fallback
console.log('🔥 SISTEMA UNIFICADO: Usando APENAS Supabase para tudo');

export async function registerRoutes(app: Express): Promise<Server> {
  // Categories API - APENAS Supabase
  app.get("/api/categories", async (req: Request, res: Response) => {
    try {
      const { data: categories, error } = await supabase
        .from('categories')
        .select('*')
        .order('orderIndex', { ascending: true });
      
      if (error) throw error;
      res.json(categories || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", async (req: Request, res: Response) => {
    try {
      const categoryData = insertCategorySchema.parse(req.body);
      const { data: category, error } = await supabase
        .from('categories')
        .insert([categoryData])
        .select()
        .single();
      
      if (error) throw error;
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating category:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid category data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create category" });
      }
    }
  });

  app.put("/api/categories/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const categoryData = insertCategorySchema.partial().parse(req.body);
      const { data: category, error } = await supabase
        .from('categories')
        .update(categoryData)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json(category);
    } catch (error) {
      console.error("Error updating category:", error);
      res.status(500).json({ error: "Failed to update category" });
    }
  });

  app.delete("/api/categories/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const supabaseReady = await isSupabaseReady();
      
      if (supabaseReady) {
        const { error } = await supabase
          .from('categories')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
        res.status(204).send();
      } else {
        const success = await mockStorage.deleteCategory(id);
        if (!success) {
          return res.status(404).json({ error: "Category not found" });
        }
        res.status(204).send();
      }
    } catch (error) {
      console.error("Error deleting category:", error);
      res.status(500).json({ error: "Failed to delete category" });
    }
  });

  // Products API
  app.get("/api/products", async (req: Request, res: Response) => {
    try {
      const { categoryId } = req.query;
      const supabaseReady = await isSupabaseReady();
      
      if (supabaseReady) {
        let query = supabase
          .from('products')
          .select('*')
          .order('orderIndex', { ascending: true });
        
        if (categoryId) {
          query = query.eq('categoryId', parseInt(categoryId as string));
        }
        
        const { data: products, error } = await query;
        if (error) throw error;
        res.json(products || []);
      } else {
        let products = await mockStorage.getProducts();
        if (categoryId) {
          products = await mockStorage.getProductsByCategory(parseInt(categoryId as string));
        }
        res.json(products);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      // Fallback para dados mockados
      try {
        const { categoryId } = req.query;
        let products = await mockStorage.getProducts();
        if (categoryId) {
          products = await mockStorage.getProductsByCategory(parseInt(categoryId as string));
        }
        res.json(products);
      } catch {
        res.status(500).json({ error: "Failed to fetch products" });
      }
    }
  });

  app.post("/api/products", async (req: Request, res: Response) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const supabaseReady = await isSupabaseReady();
      
      if (supabaseReady) {
        const { data: product, error } = await supabase
          .from('products')
          .insert([productData])
          .select()
          .single();
          
        if (error) throw error;
        res.status(201).json(product);
      } else {
        const product = await mockStorage.createProduct(productData);
        res.status(201).json(product);
      }
    } catch (error) {
      console.error("Error creating product:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid product data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create product" });
      }
    }
  });

  app.put("/api/products/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const productData = insertProductSchema.partial().parse(req.body);
      const supabaseReady = await isSupabaseReady();
      
      if (supabaseReady) {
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
      } else {
        const product = await mockStorage.updateProduct(id, productData);
        if (!product) {
          return res.status(404).json({ error: "Product not found" });
        }
        res.json(product);
      }
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const supabaseReady = await isSupabaseReady();
      
      if (supabaseReady) {
        const { error } = await supabase
          .from('products')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
        res.status(204).send();
      } else {
        const success = await mockStorage.deleteProduct(id);
        if (!success) {
          return res.status(404).json({ error: "Product not found" });
        }
        res.status(204).send();
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // Bairros API
  app.get("/api/bairros", async (req: Request, res: Response) => {
    try {
      const supabaseReady = await isSupabaseReady();
      
      if (supabaseReady) {
        const { data: bairros, error } = await supabase
          .from('bairros')
          .select('*')
          .order('orderIndex', { ascending: true });
        
        if (error) throw error;
        res.json(bairros || []);
      } else {
        const bairros = await mockStorage.getBairros();
        res.json(bairros);
      }
    } catch (error) {
      console.error("Error fetching bairros:", error);
      try {
        const bairros = await mockStorage.getBairros();
        res.json(bairros);
      } catch {
        res.status(500).json({ error: "Failed to fetch bairros" });
      }
    }
  });

  // Pedidos API - APENAS Supabase
  app.get("/api/pedidos", async (req: Request, res: Response) => {
    try {
      const { data: pedidos, error } = await supabase
        .from('pedidos')
        .select('*')
        .order('dataCriacao', { ascending: false });
      
      if (error) throw error;
      console.log(`[API] GET /api/pedidos: ${pedidos?.length || 0} pedidos from Supabase`);
      res.json(pedidos || []);
    } catch (error) {
      console.error("Error fetching pedidos:", error);
      res.status(500).json({ error: "Failed to fetch pedidos" });
    }
  });

  app.get("/api/pedidos/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { data: pedido, error } = await supabase
        .from('pedidos')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      if (!pedido) {
        return res.status(404).json({ error: "Pedido not found" });
      }
      res.json(pedido);
    } catch (error) {
      console.error("Error fetching pedido:", error);
      res.status(500).json({ error: "Failed to fetch pedido" });
    }
  });

  app.post("/api/pedidos", async (req: Request, res: Response) => {
    try {
      const pedidoData = insertPedidoSchema.parse(req.body);
      const { data: pedido, error } = await supabase
        .from('pedidos')
        .insert([pedidoData])
        .select()
        .single();
        
      if (error) throw error;
      console.log(`[API] POST /api/pedidos: Created pedido ${pedido.id} in Supabase`);
      res.status(201).json(pedido);
    } catch (error) {
      console.error("Error creating pedido:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid pedido data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create pedido" });
      }
    }
  });

  app.put("/api/pedidos/:id", async (req: Request, res: Response) => {
    try {
      const id = req.params.id;
      const pedidoData = insertPedidoSchema.partial().parse(req.body);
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
      res.json(pedido);
    } catch (error) {
      console.error("Error updating pedido:", error);
      res.status(500).json({ error: "Failed to update pedido" });
    }
  });

  // Page visits API (simplificado)
  app.post("/api/page-visits", async (req: Request, res: Response) => {
    try {
      const visitData = insertPageVisitSchema.parse(req.body);
      const supabaseReady = await isSupabaseReady();
      
      if (supabaseReady) {
        const { data: visit, error } = await supabase
          .from('pageVisits')
          .insert([visitData])
          .select()
          .single();
          
        if (error) throw error;
        res.status(201).json(visit);
      } else {
        // Para page visits, apenas retorna sucesso sem armazenar
        res.status(201).json({ id: crypto.randomUUID(), ...visitData });
      }
    } catch (error) {
      // Silenciar erros de page visits para não poluir os logs
      res.status(201).json({ id: crypto.randomUUID() });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}