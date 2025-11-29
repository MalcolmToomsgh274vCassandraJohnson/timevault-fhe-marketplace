import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Cpu, Radio, CheckCircle2, Layers } from "lucide-react";

const steps = [
  {
    title: "Encrypt inputs",
    description: "Front-end calls relayer SDK to produce handles + proof using initSDK + createInstance.",
    badge: "Step 1",
    icon: <Layers className="w-5 h-5 text-primary" />,
  },
  {
    title: "Submit to contract",
    description: "Send handles + shared proof to the TimeVault contract via externalEuint parameters.",
    badge: "Step 2",
    icon: <ArrowRight className="w-5 h-5 text-accent" />,
  },
  {
    title: "Emit decrypt request",
    description: "Contract marks handles with FHE.makePubliclyDecryptable and emits event for the relayer.",
    badge: "Step 3",
    icon: <Radio className="w-5 h-5 text-secondary" />,
  },
  {
    title: "Relayer decrypts",
    description: "Front-end listens, calls relayer.publicDecrypt(handles) and receives cleartexts + proof.",
    badge: "Step 4",
    icon: <Cpu className="w-5 h-5 text-primary" />,
  },
  {
    title: "Callback verifies",
    description: "resolve callback submits ABI encoded values + decryption proof using FHE.verifySignatures.",
    badge: "Step 5",
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
  },
];

export const FheFlowSection = () => {
  return (
    <div className="mt-16">
      <h2 className="text-3xl font-bold text-center mb-4">
        FHEVM <span className="gradient-text">0.9</span> Workflow
      </h2>
      <p className="text-center text-muted-foreground max-w-3xl mx-auto">
        Based on the latest Zama guide, TimeVault follows the event-driven decrypt pipeline where the front-end
        orchestrates relayer requests and submits verified callbacks back on-chain.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
        {steps.map((step) => (
          <Card key={step.title} className="p-6 glass flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Badge variant="outline">{step.badge}</Badge>
              {step.icon}
            </div>
            <h3 className="text-lg font-semibold">{step.title}</h3>
            <p className="text-sm text-muted-foreground">{step.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};
