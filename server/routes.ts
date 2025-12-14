import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/status", async (req, res) => {
    try {
      const status = await storage.getSystemStatus();
      res.json(status);
    } catch (error) {
      res.status(500).json({ error: "Failed to get system status" });
    }
  });

  app.get("/api/device", async (req, res) => {
    try {
      const device = await storage.getDeviceInfo();
      res.json(device);
    } catch (error) {
      res.status(500).json({ error: "Failed to get device info" });
    }
  });

  app.get("/api/power", async (req, res) => {
    try {
      const power = await storage.getPowerMetrics();
      res.json(power);
    } catch (error) {
      res.status(500).json({ error: "Failed to get power metrics" });
    }
  });

  app.get("/api/networks", async (req, res) => {
    try {
      const networks = await storage.getNetworks();
      res.json(networks);
    } catch (error) {
      res.status(500).json({ error: "Failed to get networks" });
    }
  });

  app.post("/api/scan", async (req, res) => {
    try {
      const session = await storage.startScan();
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to start scan" });
    }
  });

  app.get("/api/scan/status", async (req, res) => {
    try {
      const session = await storage.getScanSession();
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to get scan status" });
    }
  });

  const attackSchema = z.object({
    targetBssid: z.string(),
    targetSsid: z.string(),
    attackType: z.enum(["pixie_dust", "pin_bruteforce", "pin_prediction", "deauth"]),
  });

  app.post("/api/attack", async (req, res) => {
    try {
      const parsed = attackSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid attack parameters" });
      }

      const attack = await storage.startAttack({
        ...parsed.data,
        status: "running",
        progress: 0,
        startTime: new Date().toISOString(),
      });
      res.json(attack);
    } catch (error) {
      res.status(500).json({ error: "Failed to start attack" });
    }
  });

  app.get("/api/attack/current", async (req, res) => {
    try {
      const attack = await storage.getCurrentAttack();
      res.json(attack);
    } catch (error) {
      res.status(500).json({ error: "Failed to get current attack" });
    }
  });

  app.post("/api/attack/stop", async (req, res) => {
    try {
      await storage.stopCurrentAttack();
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to stop attack" });
    }
  });

  app.get("/api/logs", async (req, res) => {
    try {
      const logs = await storage.getLogs();
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to get logs" });
    }
  });

  app.delete("/api/logs", async (req, res) => {
    try {
      await storage.clearLogs();
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to clear logs" });
    }
  });

  app.get("/api/config", async (req, res) => {
    try {
      const config = await storage.getConfig();
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: "Failed to get config" });
    }
  });

  app.post("/api/config", async (req, res) => {
    try {
      const config = await storage.updateConfig(req.body);
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: "Failed to update config" });
    }
  });

  return httpServer;
}
