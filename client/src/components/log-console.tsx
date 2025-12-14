import { useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Terminal, Trash2, Download, AlertCircle, CheckCircle, Info, AlertTriangle, Bug } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { LogEntry } from "@shared/schema";

export function LogConsole() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: logs, isLoading } = useQuery<LogEntry[]>({
    queryKey: ["/api/logs"],
    refetchInterval: 2000,
  });

  const clearLogsMutation = useMutation({
    mutationFn: () => apiRequest("DELETE", "/api/logs"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logs"] });
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getLevelIcon = (level: string) => {
    switch (level) {
      case "error":
        return <AlertCircle className="w-3 h-3 text-red-600 dark:text-red-400" />;
      case "warning":
        return <AlertTriangle className="w-3 h-3 text-yellow-600 dark:text-yellow-400" />;
      case "success":
        return <CheckCircle className="w-3 h-3 text-green-600 dark:text-green-400" />;
      case "debug":
        return <Bug className="w-3 h-3 text-purple-600 dark:text-purple-400" />;
      default:
        return <Info className="w-3 h-3 text-blue-600 dark:text-blue-400" />;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "error":
        return "text-red-600 dark:text-red-400";
      case "warning":
        return "text-yellow-600 dark:text-yellow-400";
      case "success":
        return "text-green-600 dark:text-green-400";
      case "debug":
        return "text-purple-600 dark:text-purple-400";
      default:
        return "text-blue-600 dark:text-blue-400";
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const handleExport = () => {
    if (!logs || logs.length === 0) return;
    
    const content = logs.map(log => 
      `[${log.timestamp}] [${log.level.toUpperCase()}] ${log.source ? `[${log.source}] ` : ""}${log.message}`
    ).join("\n");
    
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `esp-wifi-logs-${new Date().toISOString().split("T")[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2 flex-shrink-0">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="flex items-center gap-2 text-base">
            <Terminal className="w-5 h-5" />
            Log Console
          </CardTitle>
          <div className="flex items-center gap-1">
            <Button
              size="icon"
              variant="ghost"
              onClick={handleExport}
              disabled={!logs || logs.length === 0}
              data-testid="button-export-logs"
            >
              <Download className="w-4 h-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={() => clearLogsMutation.mutate()}
              disabled={clearLogsMutation.isPending || !logs || logs.length === 0}
              data-testid="button-clear-logs"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        {logs && (
          <Badge variant="secondary" className="text-xs w-fit" data-testid="badge-log-count">
            {logs.length} entries
          </Badge>
        )}
      </CardHeader>
      <CardContent className="flex-1 min-h-0">
        <div 
          ref={scrollRef}
          className="h-[500px] overflow-y-auto rounded-md bg-muted/30 p-2 font-mono text-xs"
        >
          {isLoading ? (
            <div className="space-y-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-5 w-full" />
              ))}
            </div>
          ) : logs && logs.length > 0 ? (
            <div className="space-y-0.5">
              {logs.map((log, index) => (
                <div 
                  key={log.id || index}
                  className="flex items-start gap-2 py-0.5 hover:bg-muted/50 rounded px-1"
                  data-testid={`log-entry-${index}`}
                >
                  <span className="text-muted-foreground shrink-0">
                    {formatTimestamp(log.timestamp)}
                  </span>
                  {getLevelIcon(log.level)}
                  {log.source && (
                    <span className="text-muted-foreground shrink-0">
                      [{log.source}]
                    </span>
                  )}
                  <span className={getLevelColor(log.level)}>
                    {log.message}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p>No log entries</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
