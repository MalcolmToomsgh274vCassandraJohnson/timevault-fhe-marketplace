import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Shield, Info } from "lucide-react";

const CreateOffer = () => {
  const { toast } = useToast();
  const [useFHE, setUseFHE] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    publicPrice: "",
    duration: "",
    slots: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    toast({
      title: useFHE ? "FHE Offer Created" : "Public Offer Created",
      description: `Creating offer: ${formData.title}`,
    });

    // Reset form
    setFormData({
      title: "",
      description: "",
      publicPrice: "",
      duration: "",
      slots: "",
    });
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
            <Button type="submit" variant="gradient" size="lg" className="w-full">
              {useFHE ? "Create Private Offer with FHE" : "Create Public Offer"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default CreateOffer;
