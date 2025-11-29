import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { PublicDecryptionResult } from "@/lib/fhe";
import type { FheStatus } from "@/hooks/use-fhe";

interface FheDecryptConsoleProps {
  defaultHandles?: string[];
  decryptHandles: (handles: string[]) => Promise<PublicDecryptionResult>;
  lastResult: PublicDecryptionResult | null;
  status: FheStatus;
}

const statusCopy: Record<FheStatus, string> = {
  idle: "Runtime idle — init before decrypting",
  initializing: "Loading relayer wasm runtime…",
  ready: "Ready to publicDecrypt handles",
  error: "Initialization failed — retry initSDK",
};

export const FheDecryptConsole = ({
  defaultHandles = [],
  decryptHandles,
  lastResult,
  status,
}: FheDecryptConsoleProps) => {
  const [handlesInput, setHandlesInput] = useState(defaultHandles.join("\n"));
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PublicDecryptionResult | null>(lastResult);

  useEffect(() => {
    if (defaultHandles.length) {
      setHandlesInput(defaultHandles.join("\n"));
    }
  }, [defaultHandles]);

  useEffect(() => {
    if (lastResult) {
      setResult(lastResult);
    }
  }, [lastResult]);

  const parsedHandles = useMemo(
    () =>
      handlesInput
        .split(/[\n,]/)
        .map((handle) => handle.trim())
        .filter(Boolean),
    [handlesInput],
  );

  const handleDecrypt = async () => {
    if (parsedHandles.length === 0) {
      setError("Provide at least one handle emitted by the contract event");
      return;
    }

    setError(null);
    setIsDecrypting(true);
    try {
      const response = await decryptHandles(parsedHandles);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to publicDecrypt handles");
    } finally {
      setIsDecrypting(false);
    }
  };

  return (
    <Card className="p-6 glass mt-6">
      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-xl font-semibold">FHE Decrypt Console</h3>
          <p className="text-sm text-muted-foreground">
            Mirrors Step&nbsp;4 from the guide: feeds handles to relayer.publicDecrypt() and surfaces cleartexts +
            proof for resolve callbacks.
          </p>
        </div>
        <Badge variant="outline">Step 4 · publicDecrypt</Badge>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">{statusCopy[status]}</p>

      <div className="mt-4 space-y-3">
        <div className="space-y-2">
          <Label htmlFor="handlesInput">Handles (one per line or comma separated)</Label>
          <Textarea
            id="handlesInput"
            placeholder={"0xabc...\n0xdef..."}
            className="font-mono text-xs min-h-32 glass"
            value={handlesInput}
            onChange={(event) => setHandlesInput(event.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Use the handles emitted via OfferRevealRequested. The console reuses the shared proof stored client-side,
            just like in the reference flow.
          </p>
        </div>

        <Button
          variant="secondary"
          className="w-full md:w-auto"
          onClick={handleDecrypt}
          disabled={isDecrypting || status === "initializing"}
        >
          {isDecrypting
            ? "Decrypting…"
            : parsedHandles.length > 0
              ? `Decrypt ${parsedHandles.length} handle(s)`
              : "Decrypt handles"}
        </Button>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}
      </div>

      {result && (
        <div className="mt-6 rounded-lg border border-border/50 bg-card/40 p-4">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <p className="text-sm font-semibold">Relayer response</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 rounded-md bg-muted/40 border border-border/50">
              <p className="text-xs text-muted-foreground mb-1">ABI encoded cleartexts</p>
              <p className="font-mono text-[11px] break-all">{result.cleartexts}</p>
            </div>

            <div className="p-3 rounded-md bg-muted/40 border border-border/50">
              <p className="text-xs text-muted-foreground mb-1">Decryption proof</p>
              <p className="font-mono text-[11px] break-all">{result.proof}</p>
            </div>
          </div>

          {Object.keys(result.clearValues).length > 0 && (
            <div className="mt-4">
              <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">Clear values</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {Object.entries(result.clearValues).map(([handle, value]) => (
                  <div key={handle} className="p-3 rounded-md bg-muted/50 border border-border/40">
                    <p className="text-[10px] text-muted-foreground mb-1 break-all">{handle}</p>
                    <p className="text-sm font-semibold text-foreground">{String(value)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
