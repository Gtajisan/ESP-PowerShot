import { useQuery } from "@tanstack/react-query";
import { Cpu, Wifi, Clock, HardDrive, Gauge, Network } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { DeviceInfo } from "@shared/schema";

export function DeviceInfoPanel() {
  const { data: device, isLoading } = useQuery<DeviceInfo>({
    queryKey: ["/api/device"],
    refetchInterval: 10000,
  });

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    
    if (days > 0) return `${days}d ${hours}h ${mins}m`;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Cpu className="w-5 h-5" />
            Device Info
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!device) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Cpu className="w-5 h-5" />
            Device Info
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">Device not connected</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Cpu className="w-5 h-5" />
            Device Info
          </CardTitle>
          <Badge variant="outline" className="text-xs font-mono" data-testid="badge-firmware">
            v{device.firmwareVersion}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid gap-2">
          <div className="flex items-center justify-between py-1.5 border-b border-border/50">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Cpu className="w-4 h-4" />
              <span className="text-sm">Model</span>
            </div>
            <span className="font-mono text-sm" data-testid="text-model">{device.model}</span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-border/50">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Wifi className="w-4 h-4" />
              <span className="text-sm">MAC Address</span>
            </div>
            <span className="font-mono text-sm" data-testid="text-mac">{device.macAddress}</span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-border/50">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Network className="w-4 h-4" />
              <span className="text-sm">IP Address</span>
            </div>
            <span className="font-mono text-sm" data-testid="text-ip">{device.ipAddress}</span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-border/50">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Network className="w-4 h-4" />
              <span className="text-sm">Gateway</span>
            </div>
            <span className="font-mono text-sm" data-testid="text-gateway">{device.gateway}</span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-border/50">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Wifi className="w-4 h-4" />
              <span className="text-sm">Interface</span>
            </div>
            <Badge variant="secondary" className="text-xs font-mono" data-testid="text-interface">
              {device.interface}
            </Badge>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-border/50">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span className="text-sm">Uptime</span>
            </div>
            <span className="font-mono text-sm" data-testid="text-uptime">{formatUptime(device.uptime)}</span>
          </div>

          <div className="flex items-center justify-between py-1.5 border-b border-border/50">
            <div className="flex items-center gap-2 text-muted-foreground">
              <HardDrive className="w-4 h-4" />
              <span className="text-sm">Free Heap</span>
            </div>
            <span className="font-mono text-sm" data-testid="text-heap">{formatBytes(device.freeHeap)}</span>
          </div>

          <div className="flex items-center justify-between py-1.5">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Gauge className="w-4 h-4" />
              <span className="text-sm">CPU Frequency</span>
            </div>
            <span className="font-mono text-sm" data-testid="text-cpu">{device.cpuFreq} MHz</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
