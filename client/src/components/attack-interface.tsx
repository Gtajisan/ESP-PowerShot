import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Shield, Play, Square, AlertTriangle, CheckCircle, XCircle, Crosshair, Key, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Network, Attack } from "@shared/schema";

interface AttackInterfaceProps {
  selectedNetwork: Network | null;
}

type AttackType = "pixie_dust" | "pin_bruteforce" | "pin_prediction" | "deauth";

export function AttackInterface({ selectedNetwork }: AttackInterfaceProps) {
  const [attackType, setAttackType] = useState<AttackType>("pixie_dust");

  const { data: currentAttack, isLoading } = useQuery<Attack | null>({
    queryKey: ["/api/attack/current"],
    refetchInterval: 1000,
  });

  const startAttackMutation = useMutation({
    mutationFn: (data: { targetBssid: string; targetSsid: string; attackType: AttackType }) =>
      apiRequest("POST", "/api/attack", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/attack/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/status"] });
    },
  });

  const stopAttackMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/attack/stop"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/attack/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/status"] });
    },
  });

  const handleStartAttack = () => {
    if (!selectedNetwork) return;
    startAttackMutation.mutate({
      targetBssid: selectedNetwork.bssid,
      targetSsid: selectedNetwork.ssid,
      attackType,
    });
  };

  const getAttackTypeInfo = (type: AttackType) => {
    switch (type) {
      case "pixie_dust":
        return {
          name: "Pixie Dust",
          description: "Exploits weak random number generation in WPS",
          icon: <Zap className="w-4 h-4" />,
          requiresWps: true,
        };
      case "pin_bruteforce":
        return {
          name: "PIN Bruteforce",
          description: "Tries all possible WPS PIN combinations",
          icon: <Key className="w-4 h-4" />,
          requiresWps: true,
        };
      case "pin_prediction":
        return {
          name: "PIN Prediction",
          description: "Uses known default PINs based on BSSID",
          icon: <Crosshair className="w-4 h-4" />,
          requiresWps: true,
        };
      case "deauth":
        return {
          name: "Deauthentication",
          description: "Disconnects clients from access point",
          icon: <AlertTriangle className="w-4 h-4" />,
          requiresWps: false,
        };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "running":
        return <div className="w-2 h-2 rounded-full bg-yellow-600 dark:bg-yellow-500 animate-pulse" />;
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />;
      case "failed":
        return <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />;
      default:
        return null;
    }
  };

  const isAttacking = currentAttack?.status === "running";
  const canStartAttack = selectedNetwork && !isAttacking && 
    (getAttackTypeInfo(attackType).requiresWps ? selectedNetwork.wpsEnabled : true);

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Shield className="w-5 h-5" />
          Attack Interface
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!selectedNetwork ? (
          <Alert>
            <AlertTriangle className="w-4 h-4" />
            <AlertTitle>No Target Selected</AlertTitle>
            <AlertDescription>
              Select a network from the scanner to begin an attack.
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <div className="p-3 rounded-md bg-muted/50 border">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-sm text-muted-foreground">Target</span>
                {selectedNetwork.wpsEnabled ? (
                  <Badge variant="outline" className="text-xs bg-green-600/10 dark:bg-green-400/10 text-green-600 dark:text-green-400 border-green-600/30 dark:border-green-400/30" data-testid="badge-target-wps">
                    WPS Enabled
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs" data-testid="badge-target-no-wps">
                    No WPS
                  </Badge>
                )}
              </div>
              <p className="font-medium" data-testid="text-target-ssid">{selectedNetwork.ssid || "(Hidden)"}</p>
              <p className="text-xs font-mono text-muted-foreground" data-testid="text-target-bssid">
                {selectedNetwork.bssid}
              </p>
            </div>

            <div className="space-y-2">
              <Label>Attack Type</Label>
              <Select
                value={attackType}
                onValueChange={(value) => setAttackType(value as AttackType)}
                disabled={isAttacking}
              >
                <SelectTrigger data-testid="select-attack-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pixie_dust" data-testid="option-pixie-dust">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      Pixie Dust Attack
                    </div>
                  </SelectItem>
                  <SelectItem value="pin_bruteforce" data-testid="option-pin-bruteforce">
                    <div className="flex items-center gap-2">
                      <Key className="w-4 h-4" />
                      PIN Bruteforce
                    </div>
                  </SelectItem>
                  <SelectItem value="pin_prediction" data-testid="option-pin-prediction">
                    <div className="flex items-center gap-2">
                      <Crosshair className="w-4 h-4" />
                      PIN Prediction
                    </div>
                  </SelectItem>
                  <SelectItem value="deauth" data-testid="option-deauth">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      Deauthentication
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {getAttackTypeInfo(attackType).description}
              </p>
            </div>

            {getAttackTypeInfo(attackType).requiresWps && !selectedNetwork.wpsEnabled && (
              <Alert variant="destructive">
                <AlertTriangle className="w-4 h-4" />
                <AlertTitle>WPS Required</AlertTitle>
                <AlertDescription>
                  This attack requires WPS to be enabled on the target network.
                </AlertDescription>
              </Alert>
            )}

            {selectedNetwork.wpsLocked && getAttackTypeInfo(attackType).requiresWps && (
              <Alert>
                <AlertTriangle className="w-4 h-4" />
                <AlertTitle>WPS Locked</AlertTitle>
                <AlertDescription>
                  WPS is locked on this network. Attack may not succeed.
                </AlertDescription>
              </Alert>
            )}

            {currentAttack && (
              <div className="p-3 rounded-md bg-muted/50 border space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Attack Status</span>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(currentAttack.status)}
                    <Badge 
                      variant={
                        currentAttack.status === "running" ? "default" :
                        currentAttack.status === "success" ? "default" :
                        "destructive"
                      }
                      className={currentAttack.status === "success" ? "bg-green-600 dark:bg-green-500" : ""}
                      data-testid="badge-attack-status"
                    >
                      {currentAttack.status.charAt(0).toUpperCase() + currentAttack.status.slice(1)}
                    </Badge>
                  </div>
                </div>
                
                {currentAttack.status === "running" && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-mono" data-testid="text-attack-progress">{currentAttack.progress}%</span>
                    </div>
                    <Progress value={currentAttack.progress} data-testid="progress-attack" />
                  </div>
                )}

                {currentAttack.status === "success" && currentAttack.pin && (
                  <div className="p-2 rounded bg-green-600/10 dark:bg-green-400/10 border border-green-600/30 dark:border-green-400/30">
                    <p className="text-xs text-muted-foreground mb-1">WPS PIN Found</p>
                    <p className="font-mono font-bold text-lg text-green-600 dark:text-green-400" data-testid="text-pin-result">
                      {currentAttack.pin}
                    </p>
                  </div>
                )}

                {currentAttack.result && (
                  <p className="text-xs text-muted-foreground" data-testid="text-attack-result">
                    {currentAttack.result}
                  </p>
                )}
              </div>
            )}

            <div className="flex gap-2">
              {isAttacking ? (
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={() => stopAttackMutation.mutate()}
                  disabled={stopAttackMutation.isPending}
                  data-testid="button-stop-attack"
                >
                  <Square className="w-4 h-4 mr-2" />
                  Stop Attack
                </Button>
              ) : (
                <Button
                  className="flex-1"
                  onClick={handleStartAttack}
                  disabled={!canStartAttack || startAttackMutation.isPending}
                  data-testid="button-start-attack"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Start Attack
                </Button>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
