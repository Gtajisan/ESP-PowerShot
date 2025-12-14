import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Wifi, WifiOff, Lock, Unlock, Radio, RefreshCw, Filter, Signal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Network, ScanSession } from "@shared/schema";

interface NetworkScannerProps {
  onSelectNetwork: (network: Network | null) => void;
  selectedNetwork: Network | null;
}

export function NetworkScanner({ onSelectNetwork, selectedNetwork }: NetworkScannerProps) {
  const [wpsOnly, setWpsOnly] = useState(false);

  const { data: networks, isLoading } = useQuery<Network[]>({
    queryKey: ["/api/networks"],
    refetchInterval: 5000,
  });

  const { data: scanSession } = useQuery<ScanSession>({
    queryKey: ["/api/scan/status"],
    refetchInterval: 2000,
  });

  const scanMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/scan"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/networks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/scan/status"] });
    },
  });

  const filteredNetworks = wpsOnly 
    ? networks?.filter(n => n.wpsEnabled) 
    : networks;

  const getSignalIcon = (signal: number) => {
    if (signal >= -50) return <Signal className="w-4 h-4 text-green-600 dark:text-green-400" />;
    if (signal >= -70) return <Signal className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />;
    return <Signal className="w-4 h-4 text-red-600 dark:text-red-400" />;
  };

  const getSignalBars = (signal: number) => {
    const bars = signal >= -50 ? 5 : signal >= -60 ? 4 : signal >= -70 ? 3 : signal >= -80 ? 2 : 1;
    return (
      <div className="flex items-end gap-0.5 h-4">
        {[1, 2, 3, 4, 5].map((bar) => (
          <div
            key={bar}
            className={`w-1 rounded-sm ${
              bar <= bars 
                ? signal >= -50 ? "bg-green-600 dark:bg-green-500" : signal >= -70 ? "bg-yellow-600 dark:bg-yellow-500" : "bg-red-600 dark:bg-red-500"
                : "bg-muted"
            }`}
            style={{ height: `${bar * 3 + 2}px` }}
          />
        ))}
      </div>
    );
  };

  const getEncryptionColor = (encryption: string) => {
    switch (encryption) {
      case "WPA3": return "default";
      case "WPA2": return "secondary";
      case "WPA": return "outline";
      case "WEP": return "destructive";
      default: return "destructive";
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="flex items-center gap-2 text-base">
            <Wifi className="w-5 h-5" />
            WiFi Networks
          </CardTitle>
          <Button
            size="sm"
            onClick={() => scanMutation.mutate()}
            disabled={scanMutation.isPending || scanSession?.status === "scanning"}
            data-testid="button-start-scan"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${scanSession?.status === "scanning" ? "animate-spin" : ""}`} />
            {scanSession?.status === "scanning" ? "Scanning..." : "Scan"}
          </Button>
        </div>
        
        <div className="flex items-center gap-4 mt-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Checkbox 
              id="wps-filter" 
              checked={wpsOnly} 
              onCheckedChange={(checked) => setWpsOnly(checked === true)}
              data-testid="checkbox-wps-filter"
            />
            <Label htmlFor="wps-filter" className="text-sm cursor-pointer">
              WPS Only
            </Label>
          </div>
          
          {networks && (
            <div className="text-xs text-muted-foreground font-mono" data-testid="text-network-count">
              {filteredNetworks?.length || 0} / {networks.length} networks
              {networks.filter(n => n.wpsEnabled).length > 0 && (
                <span className="text-green-600 dark:text-green-400 ml-2">
                  ({networks.filter(n => n.wpsEnabled).length} WPS)
                </span>
              )}
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent>
        <ScrollArea className="h-[400px] pr-2">
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredNetworks && filteredNetworks.length > 0 ? (
            <div className="space-y-2">
              {filteredNetworks.map((network) => (
                <div
                  key={network.id}
                  onClick={() => onSelectNetwork(selectedNetwork?.id === network.id ? null : network)}
                  className={`p-3 rounded-md border cursor-pointer transition-colors hover-elevate active-elevate-2 ${
                    selectedNetwork?.id === network.id 
                      ? "bg-primary/10 border-primary" 
                      : "bg-card"
                  } ${network.wpsEnabled ? "ring-1 ring-green-600/30 dark:ring-green-400/30" : ""}`}
                  data-testid={`network-item-${network.id}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium truncate" data-testid={`text-ssid-${network.id}`}>
                          {network.ssid || "(Hidden)"}
                        </span>
                        {network.wpsEnabled && (
                          <Badge variant="outline" className="text-xs bg-green-600/10 dark:bg-green-400/10 text-green-600 dark:text-green-400 border-green-600/30 dark:border-green-400/30" data-testid={`badge-wps-${network.id}`}>
                            WPS
                          </Badge>
                        )}
                        {network.wpsLocked && (
                          <Badge variant="destructive" className="text-xs" data-testid={`badge-locked-${network.id}`}>
                            Locked
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground font-mono mt-1" data-testid={`text-bssid-${network.id}`}>
                        {network.bssid}
                      </p>
                      {network.vendor && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {network.vendor}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-2">
                        {getSignalBars(network.signal)}
                        <span className="text-xs font-mono text-muted-foreground" data-testid={`text-signal-${network.id}`}>
                          {network.signal} dBm
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={getEncryptionColor(network.encryption)} className="text-xs" data-testid={`badge-encryption-${network.id}`}>
                          {network.encryption === "OPEN" ? <Unlock className="w-3 h-3 mr-1" /> : <Lock className="w-3 h-3 mr-1" />}
                          {network.encryption}
                        </Badge>
                        <span className="text-xs text-muted-foreground font-mono" data-testid={`text-channel-${network.id}`}>
                          CH {network.channel}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <WifiOff className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No networks found</p>
              <p className="text-xs text-muted-foreground mt-1">Click Scan to discover nearby WiFi networks</p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
