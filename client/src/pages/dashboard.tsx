import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Wifi, Zap, Shield, Terminal, Settings, Info, Github, Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { NetworkScanner } from "@/components/network-scanner";
import { PowerPanel } from "@/components/power-panel";
import { AttackInterface } from "@/components/attack-interface";
import { LogConsole } from "@/components/log-console";
import { DeviceInfoPanel } from "@/components/device-info";
import { SettingsPanel } from "@/components/settings-panel";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SystemStatus, Network, PowerMetrics } from "@shared/schema";

export default function Dashboard() {
  const [selectedNetwork, setSelectedNetwork] = useState<Network | null>(null);
  const [activeTab, setActiveTab] = useState("scanner");

  const { data: status } = useQuery<SystemStatus>({
    queryKey: ["/api/status"],
    refetchInterval: 2000,
  });

  const { data: power } = useQuery<PowerMetrics>({
    queryKey: ["/api/power"],
    refetchInterval: 3000,
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary text-primary-foreground">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-semibold text-lg leading-tight" data-testid="text-app-title">ESP WiFi Security Tool</h1>
              <p className="text-xs text-muted-foreground font-mono">FARHAN-Shot + Power Management</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 flex-wrap">
            <Badge 
              variant={status?.isConnected ? "default" : "secondary"}
              className="font-mono text-xs"
              data-testid="badge-connection-status"
            >
              <Wifi className="w-3 h-3 mr-1" />
              {status?.isConnected ? "Connected" : "Disconnected"}
            </Badge>
            
            {status?.isScanning && (
              <Badge variant="outline" className="font-mono text-xs animate-pulse" data-testid="badge-scanning">
                Scanning...
              </Badge>
            )}
            
            {status?.isAttacking && (
              <Badge variant="destructive" className="font-mono text-xs animate-pulse" data-testid="badge-attacking">
                Attack Active
              </Badge>
            )}
            
            {power && (
              <Badge variant="secondary" className="font-mono text-xs" data-testid="badge-battery">
                <Zap className="w-3 h-3 mr-1" />
                {power.batteryPercent}%
              </Badge>
            )}
            
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-1 space-y-4">
            <PowerPanel />
            <DeviceInfoPanel />
          </div>

          <div className="lg:col-span-1">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
              <TabsList className="w-full grid grid-cols-3 mb-4">
                <TabsTrigger value="scanner" data-testid="tab-scanner">
                  <Wifi className="w-4 h-4 mr-2" />
                  Scanner
                </TabsTrigger>
                <TabsTrigger value="attack" data-testid="tab-attack">
                  <Shield className="w-4 h-4 mr-2" />
                  Attack
                </TabsTrigger>
                <TabsTrigger value="settings" data-testid="tab-settings">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="scanner" className="mt-0">
                <NetworkScanner 
                  onSelectNetwork={setSelectedNetwork} 
                  selectedNetwork={selectedNetwork}
                />
              </TabsContent>
              
              <TabsContent value="attack" className="mt-0">
                <AttackInterface selectedNetwork={selectedNetwork} />
              </TabsContent>
              
              <TabsContent value="settings" className="mt-0">
                <SettingsPanel />
              </TabsContent>
            </Tabs>
          </div>

          <div className="lg:col-span-1">
            <LogConsole />
          </div>
        </div>
      </main>

      <footer className="border-t mt-8 py-6 bg-card/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-center md:text-left">
              <p className="text-sm font-medium" data-testid="text-developer">
                Developed by Gtajisan
              </p>
              <a 
                href="mailto:ffjisan804@gmail.com" 
                className="text-xs text-muted-foreground flex items-center gap-1 hover-elevate"
                data-testid="link-email"
              >
                <Mail className="w-3 h-3" />
                ffjisan804@gmail.com
              </a>
            </div>
            
            <div className="flex items-center gap-4">
              <a 
                href="https://github.com/Gtajisan/FARHAN-Shot" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-muted-foreground flex items-center gap-1 hover-elevate"
                data-testid="link-github"
              >
                <Github className="w-4 h-4" />
                FARHAN-Shot
              </a>
              <Badge variant="outline" className="text-xs font-mono" data-testid="badge-version">
                v1.0.0
              </Badge>
              <Badge variant="secondary" className="text-xs" data-testid="badge-license">
                GPL-3.0
              </Badge>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
