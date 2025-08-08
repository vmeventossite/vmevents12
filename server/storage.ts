import { 
  categories, products, bairros, pedidos, systemSettings, pageVisits, 
  clientOrigins, iceFlavors, alcoholOptions,
  type Category, type Product, type Bairro, type Pedido, type SystemSetting,
  type PageVisit, type ClientOrigin, type IceFlavor, type AlcoholOption,
  type InsertCategory, type InsertProduct, type InsertBairro, type InsertPedido,
  type InsertSystemSetting, type InsertPageVisit, type InsertClientOrigin,
  type InsertIceFlavor, type InsertAlcoholOption
} from "@shared/schema";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq, desc, asc } from "drizzle-orm";
import { Pool } from "pg";

// Create database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool);

export interface IStorage {
  // Categories
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: number, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: number): Promise<boolean>;

  // Products
  getProducts(): Promise<Product[]>;
  getProductsByCategory(categoryId: number): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: number): Promise<boolean>;

  // Bairros
  getBairros(): Promise<Bairro[]>;
  createBairro(bairro: InsertBairro): Promise<Bairro>;
  updateBairro(id: number, bairro: Partial<InsertBairro>): Promise<Bairro | undefined>;
  deleteBairro(id: number): Promise<boolean>;

  // Pedidos
  getPedidos(): Promise<Pedido[]>;
  getPedido(id: string): Promise<Pedido | undefined>;
  getPedidoByCodigo(codigoPedido: string): Promise<Pedido | undefined>;
  createPedido(pedido: InsertPedido): Promise<Pedido>;
  updatePedido(id: string, pedido: Partial<InsertPedido>): Promise<Pedido | undefined>;
  deletePedido(id: string): Promise<boolean>;

  // System Settings
  getSystemSettings(): Promise<SystemSetting[]>;
  getSystemSetting(key: string): Promise<SystemSetting | undefined>;
  createSystemSetting(setting: InsertSystemSetting): Promise<SystemSetting>;
  updateSystemSetting(key: string, value: string): Promise<SystemSetting | undefined>;

  // Page Visits
  createPageVisit(visit: InsertPageVisit): Promise<PageVisit>;
  getPageVisits(limit?: number): Promise<PageVisit[]>;

  // Client Origins
  createClientOrigin(origin: InsertClientOrigin): Promise<ClientOrigin>;

  // Ice Flavors
  getIceFlavors(): Promise<IceFlavor[]>;
  createIceFlavor(flavor: InsertIceFlavor): Promise<IceFlavor>;
  updateIceFlavor(id: number, flavor: Partial<InsertIceFlavor>): Promise<IceFlavor | undefined>;
  deleteIceFlavor(id: number): Promise<boolean>;

  // Alcohol Options
  getAlcoholOptions(): Promise<AlcoholOption[]>;
  createAlcoholOption(option: InsertAlcoholOption): Promise<AlcoholOption>;
  updateAlcoholOption(id: number, option: Partial<InsertAlcoholOption>): Promise<AlcoholOption | undefined>;
  deleteAlcoholOption(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Categories
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(asc(categories.orderIndex), asc(categories.name));
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const result = await db.insert(categories).values(category).returning();
    return result[0];
  }

  async updateCategory(id: number, category: Partial<InsertCategory>): Promise<Category | undefined> {
    const result = await db.update(categories).set(category).where(eq(categories.id, id)).returning();
    return result[0];
  }

  async deleteCategory(id: number): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id)).returning();
    return result.length > 0;
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return await db.select().from(products).orderBy(asc(products.orderIndex), asc(products.name));
  }

  async getProductsByCategory(categoryId: number): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.categoryId, categoryId)).orderBy(asc(products.orderIndex), asc(products.name));
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const result = await db.insert(products).values(product).returning();
    return result[0];
  }

  async updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product | undefined> {
    const result = await db.update(products).set(product).where(eq(products.id, id)).returning();
    return result[0];
  }

  async deleteProduct(id: number): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id)).returning();
    return result.length > 0;
  }

  // Bairros
  async getBairros(): Promise<Bairro[]> {
    return await db.select().from(bairros).orderBy(asc(bairros.orderIndex), asc(bairros.nome));
  }

  async createBairro(bairro: InsertBairro): Promise<Bairro> {
    const result = await db.insert(bairros).values(bairro).returning();
    return result[0];
  }

  async updateBairro(id: number, bairro: Partial<InsertBairro>): Promise<Bairro | undefined> {
    const result = await db.update(bairros).set(bairro).where(eq(bairros.id, id)).returning();
    return result[0];
  }

  async deleteBairro(id: number): Promise<boolean> {
    const result = await db.delete(bairros).where(eq(bairros.id, id)).returning();
    return result.length > 0;
  }

  // Pedidos
  async getPedidos(): Promise<Pedido[]> {
    return await db.select().from(pedidos).orderBy(desc(pedidos.dataCriacao));
  }

  async getPedido(id: string): Promise<Pedido | undefined> {
    const result = await db.select().from(pedidos).where(eq(pedidos.id, id));
    return result[0];
  }

  async getPedidoByCodigo(codigoPedido: string): Promise<Pedido | undefined> {
    const result = await db.select().from(pedidos).where(eq(pedidos.codigoPedido, codigoPedido));
    return result[0];
  }

  async createPedido(pedido: InsertPedido): Promise<Pedido> {
    const result = await db.insert(pedidos).values(pedido).returning();
    return result[0];
  }

  async updatePedido(id: string, pedido: Partial<InsertPedido>): Promise<Pedido | undefined> {
    const result = await db.update(pedidos).set(pedido).where(eq(pedidos.id, id)).returning();
    return result[0];
  }

  async deletePedido(id: string): Promise<boolean> {
    const result = await db.delete(pedidos).where(eq(pedidos.id, id)).returning();
    return result.length > 0;
  }

  // System Settings
  async getSystemSettings(): Promise<SystemSetting[]> {
    return await db.select().from(systemSettings).orderBy(asc(systemSettings.key));
  }

  async getSystemSetting(key: string): Promise<SystemSetting | undefined> {
    const result = await db.select().from(systemSettings).where(eq(systemSettings.key, key));
    return result[0];
  }

  async createSystemSetting(setting: InsertSystemSetting): Promise<SystemSetting> {
    const result = await db.insert(systemSettings).values(setting).returning();
    return result[0];
  }

  async updateSystemSetting(key: string, value: string): Promise<SystemSetting | undefined> {
    const result = await db.update(systemSettings).set({ value }).where(eq(systemSettings.key, key)).returning();
    return result[0];
  }

  // Page Visits
  async createPageVisit(visit: InsertPageVisit): Promise<PageVisit> {
    const result = await db.insert(pageVisits).values(visit).returning();
    return result[0];
  }

  async getPageVisits(limit: number = 100): Promise<PageVisit[]> {
    return await db.select().from(pageVisits).orderBy(desc(pageVisits.dataHora)).limit(limit);
  }

  // Client Origins
  async createClientOrigin(origin: InsertClientOrigin): Promise<ClientOrigin> {
    const result = await db.insert(clientOrigins).values(origin).returning();
    return result[0];
  }

  // Ice Flavors
  async getIceFlavors(): Promise<IceFlavor[]> {
    return await db.select().from(iceFlavors).orderBy(asc(iceFlavors.name));
  }

  async createIceFlavor(flavor: InsertIceFlavor): Promise<IceFlavor> {
    const result = await db.insert(iceFlavors).values(flavor).returning();
    return result[0];
  }

  async updateIceFlavor(id: number, flavor: Partial<InsertIceFlavor>): Promise<IceFlavor | undefined> {
    const result = await db.update(iceFlavors).set(flavor).where(eq(iceFlavors.id, id)).returning();
    return result[0];
  }

  async deleteIceFlavor(id: number): Promise<boolean> {
    const result = await db.delete(iceFlavors).where(eq(iceFlavors.id, id)).returning();
    return result.length > 0;
  }

  // Alcohol Options
  async getAlcoholOptions(): Promise<AlcoholOption[]> {
    return await db.select().from(alcoholOptions).orderBy(asc(alcoholOptions.name));
  }

  async createAlcoholOption(option: InsertAlcoholOption): Promise<AlcoholOption> {
    const result = await db.insert(alcoholOptions).values(option).returning();
    return result[0];
  }

  async updateAlcoholOption(id: number, option: Partial<InsertAlcoholOption>): Promise<AlcoholOption | undefined> {
    const result = await db.update(alcoholOptions).set(option).where(eq(alcoholOptions.id, id)).returning();
    return result[0];
  }

  async deleteAlcoholOption(id: number): Promise<boolean> {
    const result = await db.delete(alcoholOptions).where(eq(alcoholOptions.id, id)).returning();
    return result.length > 0;
  }
}

// In-memory storage for fallback/testing
export class MemStorage implements IStorage {
  private categories: Map<number, Category> = new Map();
  private products: Map<number, Product> = new Map();
  private bairros: Map<number, Bairro> = new Map();
  private pedidos: Map<string, Pedido> = new Map();
  private systemSettings: Map<string, SystemSetting> = new Map();
  private pageVisits: PageVisit[] = [];
  private clientOrigins: ClientOrigin[] = [];
  private iceFlavors: Map<number, IceFlavor> = new Map();
  private alcoholOptions: Map<number, AlcoholOption> = new Map();
  
  private categoryId = 1;
  private productId = 1;
  private bairroId = 1;
  private settingId = 1;
  private iceFlavorId = 1;
  private alcoholOptionId = 1;

  // Categories
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values()).sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const newCategory: Category = { 
      ...category, 
      id: this.categoryId++,
      orderIndex: category.orderIndex ?? null
    };
    this.categories.set(newCategory.id, newCategory);
    return newCategory;
  }

  async updateCategory(id: number, category: Partial<InsertCategory>): Promise<Category | undefined> {
    const existing = this.categories.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...category };
    this.categories.set(id, updated);
    return updated;
  }

  async deleteCategory(id: number): Promise<boolean> {
    return this.categories.delete(id);
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  }

  async getProductsByCategory(categoryId: number): Promise<Product[]> {
    return Array.from(this.products.values())
      .filter(p => p.categoryId === categoryId)
      .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const newProduct: Product = { 
      ...product, 
      id: this.productId++,
      orderIndex: product.orderIndex ?? null,
      categoryId: product.categoryId ?? null,
      isPaused: product.isPaused ?? null
    };
    this.products.set(newProduct.id, newProduct);
    return newProduct;
  }

  async updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product | undefined> {
    const existing = this.products.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...product };
    this.products.set(id, updated);
    return updated;
  }

  async deleteProduct(id: number): Promise<boolean> {
    return this.products.delete(id);
  }

  // Bairros
  async getBairros(): Promise<Bairro[]> {
    return Array.from(this.bairros.values()).sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
  }

  async createBairro(bairro: InsertBairro): Promise<Bairro> {
    const newBairro: Bairro = { 
      ...bairro, 
      id: this.bairroId++,
      orderIndex: bairro.orderIndex ?? null
    };
    this.bairros.set(newBairro.id, newBairro);
    return newBairro;
  }

  async updateBairro(id: number, bairro: Partial<InsertBairro>): Promise<Bairro | undefined> {
    const existing = this.bairros.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...bairro };
    this.bairros.set(id, updated);
    return updated;
  }

  async deleteBairro(id: number): Promise<boolean> {
    return this.bairros.delete(id);
  }

  // Pedidos
  async getPedidos(): Promise<Pedido[]> {
    return Array.from(this.pedidos.values()).sort((a, b) => 
      new Date(b.dataCriacao || 0).getTime() - new Date(a.dataCriacao || 0).getTime()
    );
  }

  async getPedido(id: string): Promise<Pedido | undefined> {
    return this.pedidos.get(id);
  }

  async getPedidoByCodigo(codigoPedido: string): Promise<Pedido | undefined> {
    return Array.from(this.pedidos.values()).find(p => p.codigoPedido === codigoPedido);
  }

  async createPedido(pedido: InsertPedido): Promise<Pedido> {
    const id = crypto.randomUUID();
    const newPedido: Pedido = { 
      ...pedido, 
      id, 
      dataCriacao: new Date(),
      status: pedido.status ?? null,
      clienteNumero: pedido.clienteNumero ?? null,
      clienteComplemento: pedido.clienteComplemento ?? null,
      clienteReferencia: pedido.clienteReferencia ?? null,
      troco: pedido.troco ?? null,
      observacao: pedido.observacao ?? null,
      discountAmount: pedido.discountAmount ?? null
    };
    this.pedidos.set(id, newPedido);
    return newPedido;
  }

  async updatePedido(id: string, pedido: Partial<InsertPedido>): Promise<Pedido | undefined> {
    const existing = this.pedidos.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...pedido };
    this.pedidos.set(id, updated);
    return updated;
  }

  async deletePedido(id: string): Promise<boolean> {
    return this.pedidos.delete(id);
  }

  // System Settings
  async getSystemSettings(): Promise<SystemSetting[]> {
    return Array.from(this.systemSettings.values());
  }

  async getSystemSetting(key: string): Promise<SystemSetting | undefined> {
    return this.systemSettings.get(key);
  }

  async createSystemSetting(setting: InsertSystemSetting): Promise<SystemSetting> {
    const newSetting: SystemSetting = { ...setting, id: this.settingId++ };
    this.systemSettings.set(setting.key, newSetting);
    return newSetting;
  }

  async updateSystemSetting(key: string, value: string): Promise<SystemSetting | undefined> {
    const existing = this.systemSettings.get(key);
    if (!existing) return undefined;
    const updated = { ...existing, value };
    this.systemSettings.set(key, updated);
    return updated;
  }

  // Page Visits
  async createPageVisit(visit: InsertPageVisit): Promise<PageVisit> {
    const newVisit: PageVisit = {
      ...visit,
      id: crypto.randomUUID(),
      dataHora: new Date(),
      usuarioId: visit.usuarioId ?? null,
      detalhes: visit.detalhes ?? null
    };
    this.pageVisits.push(newVisit);
    return newVisit;
  }

  async getPageVisits(limit: number = 100): Promise<PageVisit[]> {
    return this.pageVisits
      .sort((a, b) => new Date(b.dataHora || 0).getTime() - new Date(a.dataHora || 0).getTime())
      .slice(0, limit);
  }

  // Client Origins
  async createClientOrigin(origin: InsertClientOrigin): Promise<ClientOrigin> {
    const newOrigin: ClientOrigin = {
      ...origin,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    this.clientOrigins.push(newOrigin);
    return newOrigin;
  }

  // Ice Flavors
  async getIceFlavors(): Promise<IceFlavor[]> {
    return Array.from(this.iceFlavors.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  async createIceFlavor(flavor: InsertIceFlavor): Promise<IceFlavor> {
    const newFlavor: IceFlavor = { ...flavor, id: this.iceFlavorId++ };
    this.iceFlavors.set(newFlavor.id, newFlavor);
    return newFlavor;
  }

  async updateIceFlavor(id: number, flavor: Partial<InsertIceFlavor>): Promise<IceFlavor | undefined> {
    const existing = this.iceFlavors.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...flavor };
    this.iceFlavors.set(id, updated);
    return updated;
  }

  async deleteIceFlavor(id: number): Promise<boolean> {
    return this.iceFlavors.delete(id);
  }

  // Alcohol Options
  async getAlcoholOptions(): Promise<AlcoholOption[]> {
    return Array.from(this.alcoholOptions.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  async createAlcoholOption(option: InsertAlcoholOption): Promise<AlcoholOption> {
    const newOption: AlcoholOption = { 
      ...option, 
      id: this.alcoholOptionId++,
      extraCost: option.extraCost ?? null
    };
    this.alcoholOptions.set(newOption.id, newOption);
    return newOption;
  }

  async updateAlcoholOption(id: number, option: Partial<InsertAlcoholOption>): Promise<AlcoholOption | undefined> {
    const existing = this.alcoholOptions.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...option };
    this.alcoholOptions.set(id, updated);
    return updated;
  }

  async deleteAlcoholOption(id: number): Promise<boolean> {
    return this.alcoholOptions.delete(id);
  }
}

// Use database storage if we have a DATABASE_URL, otherwise use memory storage
export const storage = process.env.DATABASE_URL 
  ? new DatabaseStorage() 
  : new MemStorage();
