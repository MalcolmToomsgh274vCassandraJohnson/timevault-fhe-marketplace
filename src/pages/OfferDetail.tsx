import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Clock, Users, Coins, User, Calendar, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const OfferDetail = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const [slots, setSlots] = useState(1);

  // Mock data - would come from contract in real implementation
  const offer = {
    id: parseInt(id || "1"),
    title: "Senior Software Engineering Consultation",
    description:
      "Get expert advice on system architecture, code review, and best practices from a senior developer with 10+ years of experience. This consultation covers full-stack development, DevOps, cloud architecture, and scalability strategies. Perfect for teams looking to improve their codebase or individuals seeking career mentorship.",
    publicPrice: "0.5",
    duration: 30,
    slots: 10,
    availableSlots: 7,
    expiresAt: Math.floor(Date.now() / 1000) + 86400 * 30,
    isActive: true,
    creator: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb6",
    platformFee: 250, // 2.5%
    isFHE: false,
  };

  const totalPrice = parseFloat(offer.publicPrice) * slots;
  const platformFeeAmount = (totalPrice * offer.platformFee) / 10000;
  const creatorReceives = totalPrice - platformFeeAmount;

  const handlePurchase = () => {
    // Would call smart contract here
    toast({
      title: "Purchase Initiated",
      description: `Purchasing ${slots} slot(s) for ${totalPrice.toFixed(4)} ETH`,
    });
  };

  const expiresDate = new Date(offer.expiresAt * 1000).toLocaleDateString();

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Back Button */}
        <Link to="/">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="w-4 h-4" />
            Back to Marketplace
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-start gap-3 mb-4">
                <h1 className="text-4xl font-bold text-foreground">{offer.title}</h1>
                {offer.isFHE && (
                  <Badge variant="secondary" className="bg-accent/20 text-accent-foreground border-accent/30">
                    <Shield className="w-3 h-3 mr-1" />
                    FHE
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground">{offer.description}</p>
            </div>

            <Separator />

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-6">
              <Card className="p-6 glass">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Coins className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Price per Slot</p>
                    <p className="text-2xl font-bold text-foreground">{offer.publicPrice} ETH</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 glass">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="text-2xl font-bold text-foreground">{offer.duration} Days</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 glass">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                    <Users className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Available Slots</p>
                    <p className="text-2xl font-bold text-foreground">
                      {offer.availableSlots} / {offer.slots}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 glass">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-destructive" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Expires On</p>
                    <p className="text-lg font-bold text-foreground">{expiresDate}</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Creator Info */}
            <Card className="p-6 glass">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Created by</p>
                  <p className="font-mono text-sm text-foreground">{offer.creator}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Purchase Card */}
          <div className="lg:col-span-1">
            <Card className="p-6 glass sticky top-24">
              <h2 className="text-2xl font-bold mb-6">Purchase Slots</h2>

              {/* Slots Input */}
              <div className="mb-6">
                <label className="text-sm text-muted-foreground mb-2 block">Number of Slots</label>
                <Input
                  type="number"
                  min="1"
                  max={offer.availableSlots}
                  value={slots}
                  onChange={(e) => setSlots(Math.min(parseInt(e.target.value) || 1, offer.availableSlots))}
                  className="glass"
                />
              </div>

              <Separator className="my-6" />

              {/* Price Breakdown */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Price per slot</span>
                  <span className="font-medium">{offer.publicPrice} ETH</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Quantity</span>
                  <span className="font-medium">×{slots}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="font-semibold">Total Price</span>
                  <span className="font-bold text-lg text-primary">{totalPrice.toFixed(4)} ETH</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Platform Fee ({offer.platformFee / 100}%)</span>
                  <span className="text-muted-foreground">{platformFeeAmount.toFixed(4)} ETH</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Creator Receives</span>
                  <span className="text-accent">{creatorReceives.toFixed(4)} ETH</span>
                </div>
              </div>

              {/* Purchase Button */}
              <Button
                variant="gradient"
                size="lg"
                className="w-full"
                onClick={handlePurchase}
                disabled={!offer.isActive || offer.availableSlots === 0}
              >
                {offer.availableSlots === 0 ? "Sold Out" : `Purchase for ${totalPrice.toFixed(4)} ETH`}
              </Button>

              {/* Info Box */}
              <div className="mt-6 p-4 rounded-lg bg-muted/50 border border-border/50">
                <p className="text-xs text-muted-foreground">
                  <Shield className="w-3 h-3 inline mr-1" />
                  Your transaction is secured by smart contract. Funds are transferred only when the purchase is confirmed.
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfferDetail;
