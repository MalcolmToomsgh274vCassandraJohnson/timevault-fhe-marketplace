import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Link as LinkIcon, PlugZap, Binary, ShieldOff } from "lucide-react";

const errors = [
  {
    title: "Wrong SDK import path",
    details: "Always import from @zama-fhe/relayer-sdk/web when using Vite or Webpack. The root entry omits initSDK exports.",
    fix: "Use /web + initSDK() before createInstance().",
    icon: <PlugZap className="w-4 h-4 text-primary" />,
  },
  {
    title: "Missing shared proof",
    details: "Handles created in different encrypt() calls cannot share proofs and will revert during verification.",
    fix: "Encrypt all encrypted params together and reuse the proof.",
    icon: <Binary className="w-4 h-4 text-accent" />,
  },
  {
    title: "Mismatched contract address",
    details: "If the contract used in createEncryptedInput differs from the executing contract the proof validation fails.",
    fix: "Fetch contract.getAddress() and pass it to the relayer before encrypting.",
    icon: <LinkIcon className="w-4 h-4 text-secondary" />,
  },
  {
    title: "Proof missing on chain",
    details: "Forgetting to forward inputProof to the contract is the #1 integration bug across the audited projects.",
    fix: "Ensure every externalEuintX argument is paired with the shared proof parameter.",
    icon: <ShieldOff className="w-4 h-4 text-destructive" />,
  },
];

export const FheErrorList = () => {
  return (
    <div className="mt-12">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="w-5 h-5 text-destructive" />
        <h3 className="text-xl font-semibold">Top integration pitfalls</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {errors.map((error) => (
          <Card key={error.title} className="p-4 glass border-border/60">
            <div className="flex items-center gap-2 mb-2">
              {error.icon}
              <p className="font-semibold">{error.title}</p>
            </div>
            <p className="text-sm text-muted-foreground">{error.details}</p>
            <Badge variant="outline" className="mt-3 text-xs">
              Fix: {error.fix}
            </Badge>
          </Card>
        ))}
      </div>
    </div>
  );
};
