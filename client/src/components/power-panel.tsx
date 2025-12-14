import { useQuery } from "@tanstack/react-query";
import { Battery, BatteryCharging, BatteryLow, BatteryMedium, BatteryFull, Thermometer, Zap, Clock, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import type { PowerMetrics } from "@shared/schema";

export function PowerPanel() {
  const { data: power, isLoading } = useQuery<PowerMetrics>({
    queryKey: ["/api/power"],
    refetchInterval: 3000,
  });

  const getBatteryIcon = () => {
    if (!power) return <Battery className="w-5 h-5" />;
    if (power.isCharging) return <BatteryCharging className="w-5 h-5 text-green-600 dark:text-green-400" />;
    if (power.batteryPercent <= 20) return <BatteryLow className="w-5 h-5 text-red-600 dark:text-red-400" />;
    if (power.batteryPercent <= 50) return <BatteryMedium className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />;
    return <BatteryFull className="w-5 h-5 text-green-600 dark:text-green-400" />;
  };

  const getBatteryColor = (percent: number) => {
    if (percent <= 20) return "bg-red-600 dark:bg-red-500";
    if (percent <= 50) return "bg-yellow-600 dark:bg-yellow-500";
    return "bg-green-600 dark:bg-green-500";
  };

  const getPowerModeLabel = (mode: string) => {
    switch (mode) {
      case "normal": return "Normal";
      case "low_power": return "Low Power";
      case "deep_sleep": return "Deep Sleep";
      default: return mode;
    }
  };

  const formatRuntime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Battery className="w-5 h-5" />
            Power Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-8 w-full" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!power) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Battery className="w-5 h-5" />
            Power Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">No power data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            {getBatteryIcon()}
            Power Management
          </CardTitle>
          <Badge 
            variant={power.powerMode === "normal" ? "default" : "secondary"}
            className="text-xs"
            data-testid="badge-power-mode"
          >
            {getPowerModeLabel(power.powerMode)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Battery</span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-lg" data-testid="text-battery-percent">
                {power.batteryPercent}%
              </span>
              {power.isCharging && (
                <Badge variant="outline" className="text-xs text-green-600 dark:text-green-400" data-testid="badge-charging">
                  Charging
                </Badge>
              )}
            </div>
          </div>
          <div className="relative h-3 w-full rounded-full bg-muted overflow-hidden">
            <div 
              className={`absolute inset-y-0 left-0 rounded-full transition-all duration-500 ${getBatteryColor(power.batteryPercent)}`}
              style={{ width: `${power.batteryPercent}%` }}
              data-testid="progress-battery"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-md bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Zap className="w-4 h-4" />
              <span className="text-xs">Voltage</span>
            </div>
            <p className="font-mono font-semibold" data-testid="text-voltage">
              {power.voltage.toFixed(2)}V
            </p>
          </div>

          <div className="p-3 rounded-md bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Activity className="w-4 h-4" />
              <span className="text-xs">Current</span>
            </div>
            <p className="font-mono font-semibold" data-testid="text-current">
              {power.current.toFixed(0)}mA
            </p>
          </div>

          <div className="p-3 rounded-md bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-xs">Est. Runtime</span>
            </div>
            <p className="font-mono font-semibold" data-testid="text-runtime">
              {formatRuntime(power.estimatedRuntime)}
            </p>
          </div>

          <div className="p-3 rounded-md bg-muted/50">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Thermometer className="w-4 h-4" />
              <span className="text-xs">Temperature</span>
            </div>
            <p className={`font-mono font-semibold ${power.temperature > 60 ? "text-red-600 dark:text-red-400" : power.temperature > 45 ? "text-yellow-600 dark:text-yellow-400" : ""}`} data-testid="text-temperature">
              {power.temperature.toFixed(1)}°C
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
