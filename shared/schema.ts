import { pgTable, text, serial, integer, boolean, numeric, uuid, timestamp, json, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Categories table
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  orderIndex: integer("order_index").default(0),
});

// Products table
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  categoryId: integer("category_id").references(() => categories.id),
  isPaused: boolean("is_paused").default(false),
  orderIndex: integer("order_index"),
});

// Bairros (neighborhoods) table
export const bairros = pgTable("bairros", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull(),
  taxa: numeric("taxa", { precision: 10, scale: 2 }).notNull(),
  orderIndex: integer("order_index"),
});

// Ice flavors table
export const iceFlavors = pgTable("ice_flavors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
});

// Alcohol options table
export const alcoholOptions = pgTable("alcohol_options", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  extraCost: numeric("extra_cost", { precision: 10, scale: 2 }).default("0"),
});

// Pedidos (orders) table
export const pedidos = pgTable("pedidos", {
  id: uuid("id").primaryKey().defaultRandom(),
  codigoPedido: text("codigo_pedido").notNull(),
  clienteNome: text("cliente_nome").notNull(),
  clienteWhatsapp: text("cliente_whatsapp").notNull(),
  clienteEndereco: text("cliente_endereco"),
  clienteNumero: text("cliente_numero"),
  clienteComplemento: text("cliente_complemento"),
  clienteBairro: text("cliente_bairro"),
  clienteReferencia: text("cliente_referencia"),
  itens: json("itens").notNull(),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  taxaEntrega: numeric("taxa_entrega", { precision: 10, scale: 2 }),
  formaPagamento: text("forma_pagamento"),
  troco: text("troco"),
  observacao: text("observacao"),
  status: text("status").default("novo"),
  discountAmount: numeric("discount_amount", { precision: 10, scale: 2 }),
  dataCriacao: timestamp("data_criacao").defaultNow(),
}, (table) => ({
  codigoPedidoIdx: index("pedidos_codigo_pedido_idx").on(table.codigoPedido),
  statusIdx: index("pedidos_status_idx").on(table.status),
}));

// System settings table
export const systemSettings = pgTable("system_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
});

// Page visits table for analytics
export const pageVisits = pgTable("page_visits", {
  id: uuid("id").primaryKey().defaultRandom(),
  usuarioId: text("usuario_id"),
  pagina: text("pagina").notNull(),
  acao: text("acao").notNull(),
  detalhes: json("detalhes"),
  dataHora: timestamp("data_hora").defaultNow(),
});

// Client origins table
export const clientOrigins = pgTable("client_origins", {
  id: uuid("id").primaryKey().defaultRandom(),
  origin: text("origin").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
}));

// Insert schemas
export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
});

export const insertBairroSchema = createInsertSchema(bairros).omit({
  id: true,
});

export const insertPedidoSchema = createInsertSchema(pedidos).omit({
  id: true,
  dataCriacao: true,
});

export const insertSystemSettingSchema = createInsertSchema(systemSettings).omit({
  id: true,
});

export const insertPageVisitSchema = createInsertSchema(pageVisits).omit({
  id: true,
  dataHora: true,
});

export const insertClientOriginSchema = createInsertSchema(clientOrigins).omit({
  id: true,
  createdAt: true,
});

export const insertIceFlavorSchema = createInsertSchema(iceFlavors).omit({
  id: true,
});

export const insertAlcoholOptionSchema = createInsertSchema(alcoholOptions).omit({
  id: true,
});

// Types
export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;

export type Bairro = typeof bairros.$inferSelect;
export type InsertBairro = z.infer<typeof insertBairroSchema>;

export type Pedido = typeof pedidos.$inferSelect;
export type InsertPedido = z.infer<typeof insertPedidoSchema>;

export type SystemSetting = typeof systemSettings.$inferSelect;
export type InsertSystemSetting = z.infer<typeof insertSystemSettingSchema>;

export type PageVisit = typeof pageVisits.$inferSelect;
export type InsertPageVisit = z.infer<typeof insertPageVisitSchema>;

export type ClientOrigin = typeof clientOrigins.$inferSelect;
export type InsertClientOrigin = z.infer<typeof insertClientOriginSchema>;

export type IceFlavor = typeof iceFlavors.$inferSelect;
export type InsertIceFlavor = z.infer<typeof insertIceFlavorSchema>;

export type AlcoholOption = typeof alcoholOptions.$inferSelect;
export type InsertAlcoholOption = z.infer<typeof insertAlcoholOptionSchema>;
