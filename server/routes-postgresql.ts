import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { Client } from 'pg';
import { z } from "zod";

// Sistema UNIFICADO usando APENAS PostgreSQL local via node-postgres
console.log('🔥 SISTEMA POSTGRESQL PURO: Conectando diretamente ao banco local');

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
  // Rotas simplificadas
  app.get("/api/categories", (req: Request, res: Response) => {
    res.json([]);
  });

  app.get("/api/bairros", (req: Request, res: Response) => {
    res.json([]);
  });

  app.post("/api/page-visits", (req: Request, res: Response) => {
    res.status(200).json({ id: 'mock-visit-id' });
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
        [pedidoData.codigoPedido, pedidoData.clienteNome, pedidoData.clienteWhatsapp, JSON.stringify(pedidoData.itens), pedidoData.total, pedidoData.formaPagamento, pedidoData.observacao, pedidoData.status]
      );
      
      await client.end();
      console.log(`[POSTGRESQL] POST /api/pedidos: Created pedido ${result.rows[0].id}`);
      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error("Error creating pedido:", error);
      res.status(500).json({ error: "Failed to create pedido" });
    }
  });

  // Products API - APENAS PostgreSQL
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
      const productData = insertProductSchema.parse(req.body);
      const [product] = await db.insert(products).values(productData).returning();
      res.status(201).json(product);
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
      const [product] = await db.update(products)
        .set(productData)
        .where(eq(products.id, id))
        .returning();
      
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
      await db.delete(products).where(eq(products.id, id));
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // Bairros API - APENAS PostgreSQL
  app.get("/api/bairros", async (req: Request, res: Response) => {
    try {
      const bairrosList = await db.select().from(bairros).orderBy(bairros.orderIndex);
      res.json(bairrosList || []);
    } catch (error) {
      console.error("Error fetching bairros:", error);
      res.status(500).json({ error: "Failed to fetch bairros" });
    }
  });

  // Pedidos API - APENAS PostgreSQL
  app.get("/api/pedidos", async (req: Request, res: Response) => {
    try {
      const pedidosList = await db.select().from(pedidos).orderBy(pedidos.dataCriacao);
      console.log(`[API] GET /api/pedidos: ${pedidosList.length} pedidos from PostgreSQL`);
      res.json(pedidosList || []);
    } catch (error) {
      console.error("Error fetching pedidos:", error);
      res.status(500).json({ error: "Failed to fetch pedidos" });
    }
  });

  app.get("/api/pedidos/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const [pedido] = await db.select().from(pedidos).where(eq(pedidos.id, id));
      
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
      const [pedido] = await db.insert(pedidos).values(pedidoData).returning();
      console.log(`[API] POST /api/pedidos: Created pedido ${pedido.id} in PostgreSQL`);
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
      const [pedido] = await db.update(pedidos)
        .set(pedidoData)
        .where(eq(pedidos.id, id))
        .returning();
      
      if (!pedido) {
        return res.status(404).json({ error: "Pedido not found" });
      }
      res.json(pedido);
    } catch (error) {
      console.error("Error updating pedido:", error);
      res.status(500).json({ error: "Failed to update pedido" });
    }
  });

  // Page visits API
  app.post("/api/page-visits", async (req: Request, res: Response) => {
    try {
      const visitData = insertPageVisitSchema.parse(req.body);
      const [visit] = await db.insert(pageVisits).values(visitData).returning();
      res.status(201).json(visit);
    } catch (error) {
      console.error("Error creating page visit:", error);
      res.status(500).json({ error: "Failed to create page visit" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}