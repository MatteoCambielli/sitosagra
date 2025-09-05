import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sagras = pgTable("sagras", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: varchar("order_id").notNull(),
  name: text("name").notNull(),
  quantity: integer("quantity").notNull().default(1),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sagraId: varchar("sagra_id").notNull(),
  tableNumber: integer("table_number").notNull(),
  status: text("status").notNull().default("new"), // new, in_progress, completed
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertSagraSchema = createInsertSchema(sagras).omit({
  id: true,
  createdAt: true,
});

export const insertOrderItemSchema = createInsertSchema(orderItems).omit({
  id: true,
  orderId: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  sagraId: true,
  createdAt: true,
  updatedAt: true,
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(["new", "in_progress", "completed"]),
});

export const loginSagraSchema = z.object({
  name: z.string().min(1, "Nome sagra richiesto"),
  password: z.string().min(1, "Password richiesta"),
});

export type InsertSagra = z.infer<typeof insertSagraSchema>;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type InsertOrderItem = z.infer<typeof insertOrderItemSchema>;
export type Sagra = typeof sagras.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type UpdateOrderStatus = z.infer<typeof updateOrderStatusSchema>;
export type LoginSagra = z.infer<typeof loginSagraSchema>;

export interface OrderWithItems extends Order {
  items: OrderItem[];
}
