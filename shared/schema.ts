import { z } from "zod";

// Network scan result
export const networkSchema = z.object({
  id: z.string(),
  ssid: z.string(),
  bssid: z.string(),
  channel: z.number(),
  signal: z.number(),
  encryption: z.enum(["WPA2", "WPA3", "WPA", "WEP", "OPEN"]),
  wpsEnabled: z.boolean(),
  wpsLocked: z.boolean().optional(),
  vendor: z.string().optional(),
  lastSeen: z.string(),
});

export type Network = z.infer<typeof networkSchema>;
export type InsertNetwork = Omit<Network, "id">;

// Attack session
export const attackSchema = z.object({
  id: z.string(),
  targetBssid: z.string(),
  targetSsid: z.string(),
  attackType: z.enum(["pixie_dust", "pin_bruteforce", "pin_prediction", "deauth"]),
  status: z.enum(["pending", "running", "success", "failed", "cancelled"]),
  progress: z.number(),
  startTime: z.string(),
  endTime: z.string().optional(),
  result: z.string().optional(),
  pin: z.string().optional(),
});

export type Attack = z.infer<typeof attackSchema>;
export type InsertAttack = Omit<Attack, "id">;

// Power metrics
export const powerMetricsSchema = z.object({
  batteryPercent: z.number(),
  voltage: z.number(),
  current: z.number(),
  isCharging: z.boolean(),
  powerMode: z.enum(["normal", "low_power", "deep_sleep"]),
  estimatedRuntime: z.number(),
  temperature: z.number(),
});

export type PowerMetrics = z.infer<typeof powerMetricsSchema>;

// Device info
export const deviceInfoSchema = z.object({
  model: z.string(),
  macAddress: z.string(),
  ipAddress: z.string(),
  gateway: z.string(),
  interface: z.string(),
  uptime: z.number(),
  firmwareVersion: z.string(),
  freeHeap: z.number(),
  cpuFreq: z.number(),
});

export type DeviceInfo = z.infer<typeof deviceInfoSchema>;

// Log entry
export const logEntrySchema = z.object({
  id: z.string(),
  timestamp: z.string(),
  level: z.enum(["info", "warning", "error", "success", "debug"]),
  message: z.string(),
  source: z.string().optional(),
});

export type LogEntry = z.infer<typeof logEntrySchema>;
export type InsertLogEntry = Omit<LogEntry, "id">;

// Scan session
export const scanSessionSchema = z.object({
  id: z.string(),
  startTime: z.string(),
  endTime: z.string().optional(),
  status: z.enum(["scanning", "completed", "cancelled"]),
  networksFound: z.number(),
  wpsNetworksFound: z.number(),
});

export type ScanSession = z.infer<typeof scanSessionSchema>;

// Device configuration
export const deviceConfigSchema = z.object({
  wifiSsid: z.string(),
  wifiPassword: z.string(),
  interface: z.string(),
  powerMode: z.enum(["normal", "low_power", "deep_sleep"]),
  scanInterval: z.number(),
  autoAttack: z.boolean(),
});

export type DeviceConfig = z.infer<typeof deviceConfigSchema>;

// System status
export const systemStatusSchema = z.object({
  isConnected: z.boolean(),
  isScanning: z.boolean(),
  isAttacking: z.boolean(),
  currentAttackId: z.string().optional(),
  lastScanTime: z.string().optional(),
});

export type SystemStatus = z.infer<typeof systemStatusSchema>;

// Users table (kept for compatibility)
import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
