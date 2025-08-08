import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { Client } from 'pg';
import { z } from "zod";

// Sistema PostgreSQL PURO - sem Drizzle
console.log('🔥 SISTEMA POSTGRESQL DIRETO: Conectando via node-postgres');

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

async function getDbClient() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });
  await client.connect();
  return client;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Rotas simplificadas mock
  app.get("/api/categories", (req: Request, res: Response) => {
    res.json([]);
  });

  app.get("/api/bairros", (req: Request, res: Response) => {
    res.json([]);
  });

  app.post("/api/page-visits", (req: Request, res: Response) => {
    res.status(200).json({ id: 'mock-visit-id' });
  });

  // Products API - PostgreSQL direto
  app.get("/api/products", async (req: Request, res: Response) => {
    try {
      const client = await getDbClient();
      const result = await client.query('SELECT * FROM public.products WHERE "isPaused" = false ORDER BY id');
      await client.end();
      
      console.log(`[POSTGRESQL] GET /api/products: ${result.rows.length} products`);
      res.json(result.rows);
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.post("/api/products", async (req: Request, res: Response) => {
    try {
      const productData = productSchema.parse(req.body);
      const client = await getDbClient();
      
      const result = await client.query(
        'INSERT INTO public.products (name, price, "isPaused") VALUES ($1, $2, $3) RETURNING *',
        [productData.name, productData.price, productData.isPaused]
      );
      
      await client.end();
      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error("Error creating product:", error);
      res.status(500).json({ error: "Failed to create product" });
    }
  });

  app.put("/api/products/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const productData = productSchema.partial().parse(req.body);
      const client = await getDbClient();
      
      const updateFields = [];
      const values = [];
      let paramCount = 1;

      if (productData.name !== undefined) {
        updateFields.push(`name = $${paramCount++}`);
        values.push(productData.name);
      }
      if (productData.price !== undefined) {
        updateFields.push(`price = $${paramCount++}`);
        values.push(productData.price);
      }
      if (productData.isPaused !== undefined) {
        updateFields.push(`"isPaused" = $${paramCount++}`);
        values.push(productData.isPaused);
      }

      values.push(id);

      const result = await client.query(
        `UPDATE public.products SET ${updateFields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
        values
      );

      await client.end();
      
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(result.rows[0]);
    } catch (error) {
      console.error("Error updating product:", error);
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const client = await getDbClient();
      await client.query('DELETE FROM public.products WHERE id = $1', [id]);
      await client.end();
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // Pedidos API - PostgreSQL direto
  app.get("/api/pedidos", async (req: Request, res: Response) => {
    try {
      const client = await getDbClient();
      const result = await client.query('SELECT * FROM public.pedidos ORDER BY "dataCriacao" DESC');
      await client.end();
      
      console.log(`[POSTGRESQL] GET /api/pedidos: ${result.rows.length} pedidos`);
      res.json(result.rows);
    } catch (error) {
      console.error("Error fetching pedidos:", error);
      res.status(500).json({ error: "Failed to fetch pedidos" });
    }
  });

  app.post("/api/pedidos", async (req: Request, res: Response) => {
    try {
      const pedidoData = pedidoSchema.parse(req.body);
      const client = await getDbClient();
      
      const result = await client.query(
        'INSERT INTO public.pedidos ("codigoPedido", "clienteNome", "clienteWhatsapp", itens, total, "formaPagamento", observacao, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
        [
          pedidoData.codigoPedido, 
          pedidoData.clienteNome, 
          pedidoData.clienteWhatsapp, 
          JSON.stringify(pedidoData.itens), 
          pedidoData.total, 
          pedidoData.formaPagamento, 
          pedidoData.observacao, 
          pedidoData.status
        ]
      );
      
      await client.end();
      console.log(`[POSTGRESQL] POST /api/pedidos: Created pedido ${result.rows[0].id}`);
      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error("Error creating pedido:", error);
      res.status(500).json({ error: "Failed to create pedido" });
    }
  });

  app.put("/api/pedidos/:id", async (req: Request, res: Response) => {
    try {
      const id = req.params.id;
      const pedidoData = pedidoSchema.partial().parse(req.body);
      const client = await getDbClient();
      
      const updateFields = [];
      const values = [];
      let paramCount = 1;

      if (pedidoData.status !== undefined) {
        updateFields.push(`status = $${paramCount++}`);
        values.push(pedidoData.status);
      }
      if (pedidoData.observacao !== undefined) {
        updateFields.push(`observacao = $${paramCount++}`);
        values.push(pedidoData.observacao);
      }

      values.push(id);

      const result = await client.query(
        `UPDATE public.pedidos SET ${updateFields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
        values
      );

      await client.end();
      
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Pedido not found" });
      }
      res.json(result.rows[0]);
    } catch (error) {
      console.error("Error updating pedido:", error);
      res.status(500).json({ error: "Failed to update pedido" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}