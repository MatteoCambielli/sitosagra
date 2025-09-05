import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertOrderSchema, insertOrderItemSchema, updateOrderStatusSchema, insertSagraSchema, loginSagraSchema } from "@shared/schema";
import { z } from "zod";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

declare module 'express-session' {
  interface SessionData {
    sagraId?: string;
  }
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

const createOrderRequestSchema = z.object({
  order: insertOrderSchema,
  items: z.array(insertOrderItemSchema).min(1),
});

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Setup session middleware
  app.use(session({
    secret: process.env.SESSION_SECRET || "fallback-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { 
      secure: process.env.NODE_ENV === "production", 
      maxAge: 24 * 60 * 60 * 1000 // 24 hours 
    }
  }));

  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  const clients = new Set<WebSocket>();

  wss.on('connection', (ws) => {
    clients.add(ws);
    console.log('Client connected to WebSocket');

    ws.on('close', () => {
      clients.delete(ws);
      console.log('Client disconnected from WebSocket');
    });
  });

  function broadcastOrderUpdate(order: any) {
    const message = JSON.stringify({ type: 'order_update', order });
    clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  // Sagra authentication routes
  app.post("/api/register-sagra", async (req, res) => {
    try {
      const { name, password } = insertSagraSchema.parse(req.body);
      
      // Check if sagra name already exists
      const existingSagra = await storage.getSagraByName(name);
      if (existingSagra) {
        return res.status(400).json({ message: "Nome sagra già esistente" });
      }

      // Create new sagra with hashed password
      const hashedPassword = await hashPassword(password);
      const sagra = await storage.createSagra({ name, password: hashedPassword });
      
      // Set session
      req.session.sagraId = sagra.id;
      
      res.status(201).json({ id: sagra.id, name: sagra.name });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Dati non validi", errors: error.errors });
      } else {
        console.error("Failed to register sagra:", error);
        res.status(500).json({ message: "Errore nella registrazione" });
      }
    }
  });

  app.post("/api/login-sagra", async (req, res) => {
    try {
      const { name, password } = loginSagraSchema.parse(req.body);
      
      // Find sagra by name
      const sagra = await storage.getSagraByName(name);
      if (!sagra || !(await comparePasswords(password, sagra.password))) {
        return res.status(401).json({ message: "Nome sagra o password non corretti" });
      }
      
      // Set session
      req.session.sagraId = sagra.id;
      
      res.json({ id: sagra.id, name: sagra.name });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Dati non validi", errors: error.errors });
      } else {
        console.error("Failed to login sagra:", error);
        res.status(500).json({ message: "Errore nel login" });
      }
    }
  });

  app.get("/api/current-sagra", async (req, res) => {
    try {
      if (!req.session.sagraId) {
        return res.status(401).json({ message: "Non autenticato" });
      }
      
      const sagra = await storage.getSagra(req.session.sagraId);
      if (!sagra) {
        req.session.sagraId = undefined;
        return res.status(401).json({ message: "Sagra non trovata" });
      }
      
      res.json({ id: sagra.id, name: sagra.name });
    } catch (error) {
      console.error("Failed to get current sagra:", error);
      res.status(500).json({ message: "Errore nel recupero sagra" });
    }
  });

  app.post("/api/logout-sagra", (req, res) => {
    req.session.sagraId = undefined;
    res.json({ message: "Logout effettuato" });
  });

  // Middleware to require authentication for order routes
  function requireAuth(req: any, res: any, next: any) {
    if (!req.session.sagraId) {
      return res.status(401).json({ message: "Autenticazione richiesta" });
    }
    next();
  }

  // Get all orders
  app.get("/api/orders", requireAuth, async (req: any, res) => {
    try {
      const orders = await storage.getOrders(req.session.sagraId);
      res.json(orders);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Create new order
  app.post("/api/orders", requireAuth, async (req: any, res) => {
    try {
      const validatedData = createOrderRequestSchema.parse(req.body);
      const order = await storage.createOrder(req.session.sagraId, validatedData.order, validatedData.items);
      
      broadcastOrderUpdate(order);
      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        console.error("Failed to create order:", error);
        res.status(500).json({ message: "Failed to create order" });
      }
    }
  });

  // Update order status
  app.patch("/api/orders/:id/status", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = updateOrderStatusSchema.parse(req.body);
      
      const updatedOrder = await storage.updateOrderStatus(id, status);
      if (!updatedOrder) {
        return res.status(404).json({ message: "Order not found" });
      }

      const orderWithItems = await storage.getOrder(id);
      broadcastOrderUpdate(orderWithItems);
      
      res.json(updatedOrder);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        console.error("Failed to update order:", error);
        res.status(500).json({ message: "Failed to update order" });
      }
    }
  });

  // Delete order
  app.delete("/api/orders/:id", requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteOrder(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Order not found" });
      }

      broadcastOrderUpdate({ id, deleted: true });
      res.status(204).send();
    } catch (error) {
      console.error("Failed to delete order:", error);
      res.status(500).json({ message: "Failed to delete order" });
    }
  });

  return httpServer;
}
