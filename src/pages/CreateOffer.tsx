import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Shield, Info, Loader2 } from "lucide-react";
import { useFhe } from "@/hooks/use-fhe";
import { FheStatusPanel } from "@/components/fhe/FheStatusPanel";
import { FheDecryptConsole } from "@/components/fhe/FheDecryptConsole";
import { TIMEVAULT_CONTRACT_ADDRESS, type OfferEncryptionResult } from "@/lib/fhe";
import { useWallet } from "@/hooks/use-wallet";
import { Contract, parseEther } from "ethers";
import { timeMarketplaceAbi } from "@/lib/abi/timeMarketplace";

const CreateOffer = () => {
  const { toast } = useToast();
  const [useFHE, setUseFHE] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [contractAddress, setContractAddress] = useState<string>(TIMEVAULT_CONTRACT_ADDRESS);
  const [encryptionResult, setEncryptionResult] = useState<OfferEncryptionResult | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    publicPrice: "",
    duration: "",
    slots: "",
  });
  const {
    status,
    config,
    initialize,
    error,
    defaultContract,
    encryptOffer,
    decryptHandles,
    lastDecryption,
  } = useFhe();
  const { isConnected, getSigner, isConnecting, address } = useWallet();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      return;
    }
    const priceValue = parseFloat(formData.publicPrice);
    const durationValue = parseInt(formData.duration, 10);
    const slotsValue = parseInt(formData.slots, 10);

    if (!Number.isFinite(priceValue) || priceValue <= 0 || !Number.isFinite(durationValue) || durationValue <= 0 || !Number.isFinite(slotsValue) || slotsValue <= 0) {
      toast({
        variant: "destructive",
        title: "Invalid form values",
        description: "Price, duration, and slots must all be greater than 0.",
      });
      return;
    }

    if (!isConnected) {
      toast({
        variant: "destructive",
        title: "Wallet not connected",
        description: "Please connect MetaMask before submitting the offer.",
      });
      return;
    }

    const signer = await getSigner();
    if (!signer) {
      toast({
        variant: "destructive",
        title: "Unable to get signer",
        description: "Please ensure MetaMask has granted this page access.",
      });
      return;
    }

    const targetContract = (contractAddress || defaultContract).trim();
    if (!targetContract) {
      toast({
        variant: "destructive",
        title: "Missing contract address",
        description: "Please provide a valid TimeVault contract address at the top of the form.",
      });
      return;
    }

    const contract = new Contract(targetContract, timeMarketplaceAbi, signer);

    setIsSubmitting(true);
    try {
      if (useFHE) {
        const payload = await encryptOffer({
          contractAddress: targetContract,
          userAddress: address ?? undefined,
          priceInEth: formData.publicPrice,
          durationDays: durationValue,
          slots: slotsValue,
        });

        setEncryptionResult(payload);

        const tx = await contract.createOfferWithFHE(
          formData.title,
          formData.description,
          parseEther(formData.publicPrice),
          durationValue,
          slotsValue,
          payload.handles[0],
          payload.handles[1],
          payload.handles[2],
          payload.inputProof,
        );
        await tx.wait();
        toast({
          title: "FHE offer submitted",
          description: "Encrypted parameters have been sent to the TimeVault contract.",
        });
      } else {
        setEncryptionResult(null);
        const tx = await contract.createOffer(
          formData.title,
          formData.description,
          parseEther(formData.publicPrice),
          durationValue,
          slotsValue,
        );
        await tx.wait();
        toast({
          title: "Public offer created",
          description: `Created on-chain: ${formData.title}`,
        });
      }

      setFormData({
        title: "",
        description: "",
        publicPrice: "",
        duration: "",
        slots: "",
      });
    } catch (err) {
      console.error(err);
      toast({
        variant: "destructive",
        title: "Failed to process offer",
        description: err instanceof Error ? err.message : "Unknown error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Create Time <span className="gradient-text">Offer</span>
          </h1>
          <p className="text-muted-foreground">
            List your time and expertise on the marketplace
          </p>
        </div>

        <FheStatusPanel
          status={status}
          config={config}
          defaultContract={contractAddress || defaultContract}
          onInitialize={initialize}
          error={error}
        />

        {/* Form Card */}
        <Card className="p-8 glass">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* FHE Toggle */}
            <div className="flex items-center justify-between p-4 rounded-lg bg-accent/10 border border-accent/30">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-accent" />
                <div>
                  <p className="font-semibold text-foreground">Enable FHE Privacy</p>
                  <p className="text-sm text-muted-foreground">
                    Encrypt offer parameters with Fully Homomorphic Encryption
                  </p>
                </div>
              </div>
              <Switch checked={useFHE} onCheckedChange={setUseFHE} />
            </div>

            {useFHE && (
              <div className="p-4 rounded-lg bg-muted/50 border border-border/50 flex items-start gap-3">
                <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">
                  FHE mode encrypts your offer's true price, duration, and slot count. Only authorized buyers can decrypt these values.
                </p>
              </div>
            )}

            <Separator />

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Offer Title *</Label>
              <Input
                id="title"
                placeholder="e.g., Senior Software Engineering Consultation"
                value={formData.title}
                onChange={(e) => handleChange("title", e.target.value)}
                required
                className="glass"
              />
            </div>

            {/* Contract Address */}
            <div className="space-y-2">
              <Label htmlFor="contractAddress">Contract Address *</Label>
              <Input
                id="contractAddress"
                value={contractAddress}
                onChange={(e) => setContractAddress(e.target.value)}
                required
                className="glass font-mono text-xs"
              />
              <p className="text-xs text-muted-foreground">
                Used inside createEncryptedInput. Must match the executing contract per the guide.
              </p>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe what you're offering, your expertise, and what buyers can expect..."
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                required
                className="glass min-h-32"
              />
            </div>

            {/* Price */}
            <div className="space-y-2">
              <Label htmlFor="price">
                {useFHE ? "Public Display Price (ETH)" : "Price per Slot (ETH)"} *
              </Label>
              <Input
                id="price"
                type="number"
                step="0.001"
                min="0"
                placeholder="0.5"
                value={formData.publicPrice}
                onChange={(e) => handleChange("publicPrice", e.target.value)}
                required
                className="glass"
              />
              {useFHE && (
                <p className="text-xs text-muted-foreground">
                  This is the publicly visible price. True price will be encrypted.
                </p>
              )}
            </div>

            {/* Duration & Slots */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (Days) *</Label>
                <Input
                  id="duration"
                  type="number"
                  min="1"
                  placeholder="30"
                  value={formData.duration}
                  onChange={(e) => handleChange("duration", e.target.value)}
                  required
                  className="glass"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slots">Available Slots *</Label>
                <Input
                  id="slots"
                  type="number"
                  min="1"
                  placeholder="10"
                  value={formData.slots}
                  onChange={(e) => handleChange("slots", e.target.value)}
                  required
                  className="glass"
                />
              </div>
            </div>

            <Separator />

            {/* Preview */}
            <div className="p-4 rounded-lg bg-muted/50 border border-border/50">
              <h3 className="font-semibold mb-3 text-foreground">Offer Preview</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Platform Fee:</span>
                  <span className="font-medium">2.5%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">You receive per slot:</span>
                  <span className="font-medium text-accent">
                    {formData.publicPrice ? (parseFloat(formData.publicPrice) * 0.975).toFixed(4) : "0.0000"} ETH
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total if all slots sell:</span>
                  <span className="font-medium text-primary">
                    {formData.publicPrice && formData.slots
                      ? (parseFloat(formData.publicPrice) * parseInt(formData.slots) * 0.975).toFixed(4)
                      : "0.0000"}{" "}
                    ETH
                  </span>
                </div>
              </div>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              variant="gradient"
              size="lg"
              className="w-full"
              disabled={isSubmitting || isConnecting}
            >
              {(isSubmitting || isConnecting) && <Loader2 className="w-4 h-4 animate-spin" />}
              {useFHE ? "Encrypt & Create Private Offer" : "Create Public Offer"}
            </Button>
          </form>
        </Card>

        {useFHE && (
          <>
            {encryptionResult && (
              <Card className="p-6 glass mt-6 border-primary/40">
                <h3 className="text-xl font-semibold mb-2">Encrypted payload preview</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Handles and shared proof generated via @zama-fhe/relayer-sdk/web. Send every handle with the same proof.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {encryptionResult.encodedFields.map((field) => (
                    <div key={field.label} className="p-4 rounded-lg bg-muted/50 border border-border/50">
                      <p className="text-xs text-muted-foreground mb-1">{field.label}</p>
                      <p className="font-mono text-[11px] break-all">{field.handle}</p>
                      <p className="text-xs text-muted-foreground mt-2">{field.description}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Shared proof</p>
                  <p className="font-mono text-[11px] break-all">{encryptionResult.inputProof}</p>
                </div>
              </Card>
            )}

            <FheDecryptConsole
              defaultHandles={encryptionResult?.handles ?? []}
              decryptHandles={decryptHandles}
              lastResult={lastDecryption}
              status={status}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default CreateOffer;
