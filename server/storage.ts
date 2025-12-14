import { 
  type User, type InsertUser, 
  type Network, type InsertNetwork,
  type Attack, type InsertAttack,
  type LogEntry, type InsertLogEntry,
  type ScanSession,
  type PowerMetrics,
  type DeviceInfo,
  type DeviceConfig,
  type SystemStatus
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getNetworks(): Promise<Network[]>;
  addNetwork(network: InsertNetwork): Promise<Network>;
  clearNetworks(): Promise<void>;
  
  getAttacks(): Promise<Attack[]>;
  getCurrentAttack(): Promise<Attack | null>;
  startAttack(attack: InsertAttack): Promise<Attack>;
  updateAttack(id: string, updates: Partial<Attack>): Promise<Attack | null>;
  stopCurrentAttack(): Promise<void>;
  
  getLogs(): Promise<LogEntry[]>;
  addLog(log: InsertLogEntry): Promise<LogEntry>;
  clearLogs(): Promise<void>;
  
  getScanSession(): Promise<ScanSession | null>;
  startScan(): Promise<ScanSession>;
  completeScan(networksFound: number, wpsFound: number): Promise<void>;
  
  getPowerMetrics(): Promise<PowerMetrics>;
  updatePowerMetrics(metrics: Partial<PowerMetrics>): Promise<void>;
  
  getDeviceInfo(): Promise<DeviceInfo>;
  
  getConfig(): Promise<DeviceConfig>;
  updateConfig(config: DeviceConfig): Promise<DeviceConfig>;
  
  getSystemStatus(): Promise<SystemStatus>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private networks: Map<string, Network>;
  private attacks: Map<string, Attack>;
  private logs: LogEntry[];
  private currentScan: ScanSession | null;
  private currentAttackId: string | null;
  private powerMetrics: PowerMetrics;
  private deviceInfo: DeviceInfo;
  private config: DeviceConfig;
  private startTime: number;

  constructor() {
    this.users = new Map();
    this.networks = new Map();
    this.attacks = new Map();
    this.logs = [];
    this.currentScan = null;
    this.currentAttackId = null;
    this.startTime = Date.now();
    
    this.powerMetrics = {
      batteryPercent: 78,
      voltage: 3.82,
      current: 145,
      isCharging: false,
      powerMode: "normal",
      estimatedRuntime: 320,
      temperature: 38.5,
    };
    
    this.deviceInfo = {
      model: "ESP32-WROOM-32",
      macAddress: "24:6F:28:AB:CD:EF",
      ipAddress: "192.168.4.1",
      gateway: "192.168.4.1",
      interface: "wlan0",
      uptime: 0,
      firmwareVersion: "1.0.0",
      freeHeap: 245760,
      cpuFreq: 240,
    };
    
    this.config = {
      wifiSsid: "",
      wifiPassword: "",
      interface: "wlan0",
      powerMode: "normal",
      scanInterval: 30,
      autoAttack: false,
    };
    
    this.addLog({
      timestamp: new Date().toISOString(),
      level: "info",
      message: "ESP WiFi Security Tool initialized",
      source: "system",
    });
    
    this.seedDemoData();
  }

  private seedDemoData() {
    const demoNetworks: InsertNetwork[] = [
      { ssid: "HomeNetwork_5G", bssid: "00:1A:2B:3C:4D:5E", channel: 36, signal: -45, encryption: "WPA2", wpsEnabled: true, wpsLocked: false, vendor: "TP-Link", lastSeen: new Date().toISOString() },
      { ssid: "Office_WiFi", bssid: "AA:BB:CC:DD:EE:FF", channel: 6, signal: -62, encryption: "WPA3", wpsEnabled: false, vendor: "Cisco", lastSeen: new Date().toISOString() },
      { ssid: "Guest_Network", bssid: "11:22:33:44:55:66", channel: 11, signal: -71, encryption: "WPA2", wpsEnabled: true, wpsLocked: true, vendor: "Netgear", lastSeen: new Date().toISOString() },
      { ssid: "Neighbor_AP", bssid: "77:88:99:AA:BB:CC", channel: 1, signal: -78, encryption: "WPA", wpsEnabled: true, wpsLocked: false, vendor: "D-Link", lastSeen: new Date().toISOString() },
      { ssid: "", bssid: "DD:EE:FF:00:11:22", channel: 44, signal: -55, encryption: "WPA2", wpsEnabled: false, vendor: "Unknown", lastSeen: new Date().toISOString() },
      { ssid: "CoffeeShop_Free", bssid: "33:44:55:66:77:88", channel: 6, signal: -82, encryption: "OPEN", wpsEnabled: false, vendor: "Ubiquiti", lastSeen: new Date().toISOString() },
    ];
    
    demoNetworks.forEach(net => this.addNetwork(net));
    
    this.addLog({
      timestamp: new Date().toISOString(),
      level: "success",
      message: "Initial network scan completed - 6 networks found",
      source: "scanner",
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getNetworks(): Promise<Network[]> {
    return Array.from(this.networks.values()).sort((a, b) => b.signal - a.signal);
  }

  async addNetwork(network: InsertNetwork): Promise<Network> {
    const id = randomUUID();
    const fullNetwork: Network = { ...network, id };
    this.networks.set(id, fullNetwork);
    return fullNetwork;
  }

  async clearNetworks(): Promise<void> {
    this.networks.clear();
  }

  async getAttacks(): Promise<Attack[]> {
    return Array.from(this.attacks.values());
  }

  async getCurrentAttack(): Promise<Attack | null> {
    if (!this.currentAttackId) return null;
    return this.attacks.get(this.currentAttackId) || null;
  }

  async startAttack(attackData: InsertAttack): Promise<Attack> {
    const id = randomUUID();
    const attack: Attack = { ...attackData, id };
    this.attacks.set(id, attack);
    this.currentAttackId = id;
    
    this.addLog({
      timestamp: new Date().toISOString(),
      level: "warning",
      message: `Starting ${attack.attackType.replace("_", " ")} attack on ${attack.targetSsid} (${attack.targetBssid})`,
      source: "attack",
    });
    
    this.simulateAttack(id);
    
    return attack;
  }

  private simulateAttack(attackId: string) {
    let progress = 0;
    const interval = setInterval(async () => {
      progress += Math.random() * 15 + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        
        const success = Math.random() > 0.3;
        const attack = this.attacks.get(attackId);
        if (attack) {
          const pin = success ? `${Math.floor(10000000 + Math.random() * 89999999)}` : undefined;
          this.attacks.set(attackId, {
            ...attack,
            progress: 100,
            status: success ? "success" : "failed",
            endTime: new Date().toISOString(),
            pin,
            result: success ? `WPS PIN recovered: ${pin}` : "Attack failed - WPS locked or timeout",
          });
          
          this.addLog({
            timestamp: new Date().toISOString(),
            level: success ? "success" : "error",
            message: success ? `Attack successful! PIN: ${pin}` : "Attack failed - target may have WPS lockout",
            source: "attack",
          });
        }
      } else {
        const attack = this.attacks.get(attackId);
        if (attack && attack.status === "running") {
          this.attacks.set(attackId, { ...attack, progress: Math.floor(progress) });
        } else {
          clearInterval(interval);
        }
      }
    }, 1000);
  }

  async updateAttack(id: string, updates: Partial<Attack>): Promise<Attack | null> {
    const attack = this.attacks.get(id);
    if (!attack) return null;
    const updated = { ...attack, ...updates };
    this.attacks.set(id, updated);
    return updated;
  }

  async stopCurrentAttack(): Promise<void> {
    if (this.currentAttackId) {
      const attack = this.attacks.get(this.currentAttackId);
      if (attack && attack.status === "running") {
        this.attacks.set(this.currentAttackId, {
          ...attack,
          status: "cancelled",
          endTime: new Date().toISOString(),
          result: "Attack cancelled by user",
        });
        
        this.addLog({
          timestamp: new Date().toISOString(),
          level: "warning",
          message: "Attack cancelled by user",
          source: "attack",
        });
      }
      this.currentAttackId = null;
    }
  }

  async getLogs(): Promise<LogEntry[]> {
    return this.logs.slice(-100);
  }

  async addLog(log: InsertLogEntry): Promise<LogEntry> {
    const id = randomUUID();
    const entry: LogEntry = { ...log, id };
    this.logs.push(entry);
    if (this.logs.length > 500) {
      this.logs = this.logs.slice(-500);
    }
    return entry;
  }

  async clearLogs(): Promise<void> {
    this.logs = [];
    this.addLog({
      timestamp: new Date().toISOString(),
      level: "info",
      message: "Logs cleared",
      source: "system",
    });
  }

  async getScanSession(): Promise<ScanSession | null> {
    return this.currentScan;
  }

  async startScan(): Promise<ScanSession> {
    const session: ScanSession = {
      id: randomUUID(),
      startTime: new Date().toISOString(),
      status: "scanning",
      networksFound: 0,
      wpsNetworksFound: 0,
    };
    this.currentScan = session;
    
    this.addLog({
      timestamp: new Date().toISOString(),
      level: "info",
      message: "Starting WiFi network scan...",
      source: "scanner",
    });
    
    setTimeout(() => {
      const newNetworks = Math.floor(Math.random() * 3) + 1;
      const wpsCount = Math.floor(Math.random() * 2);
      this.completeScan(this.networks.size + newNetworks, wpsCount);
    }, 3000);
    
    return session;
  }

  async completeScan(networksFound: number, wpsFound: number): Promise<void> {
    if (this.currentScan) {
      this.currentScan = {
        ...this.currentScan,
        status: "completed",
        endTime: new Date().toISOString(),
        networksFound,
        wpsNetworksFound: wpsFound,
      };
      
      this.addLog({
        timestamp: new Date().toISOString(),
        level: "success",
        message: `Scan completed: ${networksFound} networks found (${Array.from(this.networks.values()).filter(n => n.wpsEnabled).length} with WPS)`,
        source: "scanner",
      });
    }
  }

  async getPowerMetrics(): Promise<PowerMetrics> {
    this.powerMetrics = {
      ...this.powerMetrics,
      batteryPercent: Math.max(0, Math.min(100, this.powerMetrics.batteryPercent + (Math.random() - 0.5) * 2)),
      voltage: Math.max(3.0, Math.min(4.2, this.powerMetrics.voltage + (Math.random() - 0.5) * 0.05)),
      current: Math.max(50, Math.min(300, this.powerMetrics.current + (Math.random() - 0.5) * 20)),
      temperature: Math.max(25, Math.min(70, this.powerMetrics.temperature + (Math.random() - 0.5) * 2)),
    };
    return this.powerMetrics;
  }

  async updatePowerMetrics(metrics: Partial<PowerMetrics>): Promise<void> {
    this.powerMetrics = { ...this.powerMetrics, ...metrics };
  }

  async getDeviceInfo(): Promise<DeviceInfo> {
    const uptimeSeconds = Math.floor((Date.now() - this.startTime) / 1000);
    return {
      ...this.deviceInfo,
      uptime: uptimeSeconds,
      freeHeap: Math.floor(200000 + Math.random() * 50000),
    };
  }

  async getConfig(): Promise<DeviceConfig> {
    return this.config;
  }

  async updateConfig(config: DeviceConfig): Promise<DeviceConfig> {
    this.config = config;
    this.addLog({
      timestamp: new Date().toISOString(),
      level: "info",
      message: "Device configuration updated",
      source: "system",
    });
    return this.config;
  }

  async getSystemStatus(): Promise<SystemStatus> {
    const currentAttack = await this.getCurrentAttack();
    return {
      isConnected: true,
      isScanning: this.currentScan?.status === "scanning",
      isAttacking: currentAttack?.status === "running" || false,
      currentAttackId: this.currentAttackId || undefined,
      lastScanTime: this.currentScan?.endTime,
    };
  }
}

export const storage = new MemStorage();
