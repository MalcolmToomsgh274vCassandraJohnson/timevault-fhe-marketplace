import { Shield, Globe, Cpu, Link as LinkIcon, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FheStatus } from "@/hooks/use-fhe";

interface FheStatusPanelProps {
  status: FheStatus;
  config: {
    chainId: number;
    gatewayChainId: number;
    relayerUrl: string;
    kmsContractAddress: string;
    aclContractAddress: string;
  };
  defaultContract: string;
  onInitialize: () => Promise<unknown>;
  error?: string | null;
}

const statusCopy: Record<FheStatus, { label: string; color: string }> = {
  idle: { label: "Runtime idle", color: "text-muted-foreground" },
  initializing: { label: "Loading WASM runtime…", color: "text-primary" },
  ready: { label: "Ready for encryption", color: "text-emerald-500" },
  error: { label: "Initialization failed", color: "text-destructive" },
};

export const FheStatusPanel = ({
  status,
  config,
  defaultContract,
  onInitialize,
  error,
}: FheStatusPanelProps) => {
  const statusMeta = statusCopy[status];
  const handleInitialize = () => {
    onInitialize().catch(() => {
      // useFhe hook already surfaces the error through props
    });
  };

  return (
    <Card className="p-6 glass mb-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-semibold">FHE Runtime Status</h2>
          </div>
          <p className={`text-sm mt-1 ${statusMeta.color}`}>{statusMeta.label}</p>
        </div>

        <Button
          variant="gradient"
          onClick={handleInitialize}
          disabled={status === "initializing"}
          className="w-full md:w-auto"
        >
          {status === "initializing" && <Loader2 className="w-4 h-4 animate-spin" />}
          {status === "ready" ? "Re-initialize" : "Initialize FHE"}
        </Button>
      </div>

      {error && (
        <div className="mt-4 p-3 rounded-lg border border-destructive/50 bg-destructive/10 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        <div className="p-4 rounded-lg bg-muted/40 border border-border/50">
          <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
            <Cpu className="w-4 h-4" />
            Relayer Endpoint
          </div>
          <p className="font-mono text-xs break-all">{config.relayerUrl}</p>
          <div className="flex gap-2 mt-3 flex-wrap text-xs">
            <Badge variant="outline">Host Chain: {config.chainId}</Badge>
            <Badge variant="outline">Gateway Chain: {config.gatewayChainId}</Badge>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-muted/40 border border-border/50">
          <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
            <LinkIcon className="w-4 h-4" />
            Default Marketplace Contract
          </div>
          <p className="font-mono text-xs break-all">{defaultContract}</p>
        </div>

        <div className="p-4 rounded-lg bg-muted/40 border border-border/50">
          <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
            <Globe className="w-4 h-4" />
            ACL Contract
          </div>
          <p className="font-mono text-xs break-all">{config.aclContractAddress}</p>
        </div>

        <div className="p-4 rounded-lg bg-muted/40 border border-border/50">
          <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
            <Shield className="w-4 h-4" />
            KMS Contract
          </div>
          <p className="font-mono text-xs break-all">{config.kmsContractAddress}</p>
        </div>
      </div>
    </Card>
  );
};
