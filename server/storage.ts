import { type Order, type OrderItem, type InsertOrder, type InsertOrderItem, type OrderWithItems, type Sagra, type InsertSagra } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Sagras
  createSagra(sagra: InsertSagra): Promise<Sagra>;
  getSagraByName(name: string): Promise<Sagra | undefined>;
  getSagra(id: string): Promise<Sagra | undefined>;
  
  // Orders
  createOrder(sagraId: string, order: InsertOrder, items: InsertOrderItem[]): Promise<OrderWithItems>;
  getOrders(sagraId: string): Promise<OrderWithItems[]>;
  getOrder(id: string): Promise<OrderWithItems | undefined>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  deleteOrder(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private sagras: Map<string, Sagra>;
  private orders: Map<string, Order>;
  private orderItems: Map<string, OrderItem[]>;

  constructor() {
    this.sagras = new Map();
    this.orders = new Map();
    this.orderItems = new Map();
  }

  async createSagra(insertSagra: InsertSagra): Promise<Sagra> {
    const sagraId = randomUUID();
    const now = new Date();
    
    const sagra: Sagra = {
      ...insertSagra,
      id: sagraId,
      createdAt: now,
    };

    this.sagras.set(sagraId, sagra);
    return sagra;
  }

  async getSagraByName(name: string): Promise<Sagra | undefined> {
    const sagras = Array.from(this.sagras.values());
    return sagras.find(sagra => sagra.name === name);
  }

  async getSagra(id: string): Promise<Sagra | undefined> {
    return this.sagras.get(id);
  }

  async createOrder(sagraId: string, insertOrder: InsertOrder, insertItems: InsertOrderItem[]): Promise<OrderWithItems> {
    const orderId = randomUUID();
    const now = new Date();
    
    const order: Order = {
      ...insertOrder,
      id: orderId,
      sagraId,
      status: insertOrder.status || "new",
      createdAt: now,
      updatedAt: now,
    };

    const items: OrderItem[] = insertItems.map(item => ({
      ...item,
      id: randomUUID(),
      orderId,
      quantity: item.quantity || 1,
    }));

    this.orders.set(orderId, order);
    this.orderItems.set(orderId, items);

    return {
      ...order,
      items,
    };
  }

  async getOrders(sagraId: string): Promise<OrderWithItems[]> {
    const orders = Array.from(this.orders.values()).filter(order => order.sagraId === sagraId);
    return orders.map(order => ({
      ...order,
      items: this.orderItems.get(order.id) || [],
    })).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getOrder(id: string): Promise<OrderWithItems | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    return {
      ...order,
      items: this.orderItems.get(id) || [],
    };
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;

    const updatedOrder: Order = {
      ...order,
      status,
      updatedAt: new Date(),
    };

    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  async deleteOrder(id: string): Promise<boolean> {
    const deleted = this.orders.delete(id);
    this.orderItems.delete(id);
    return deleted;
  }
}

export const storage = new MemStorage();
