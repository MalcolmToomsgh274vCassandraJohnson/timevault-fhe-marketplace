import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Users, Coins } from "lucide-react";
import { Link } from "react-router-dom";

interface OfferCardProps {
  id: number;
  title: string;
  description: string;
  publicPrice: string;
  duration: number;
  slots: number;
  availableSlots: number;
  expiresAt: number;
  isActive: boolean;
  isFHE?: boolean;
}

const OfferCard = ({
  id,
  title,
  description,
  publicPrice,
  duration,
  slots,
  availableSlots,
  expiresAt,
  isActive,
  isFHE = false,
}: OfferCardProps) => {
  const isExpired = Date.now() / 1000 > expiresAt;
  const isSoldOut = availableSlots === 0;

  return (
    <Card className="glass hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/20 overflow-hidden group">
      <div className="p-6">
        {/* Header with badges */}
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
            {title}
          </h3>
          <div className="flex gap-2 flex-shrink-0 ml-2">
            {isFHE && (
              <Badge variant="secondary" className="bg-accent/20 text-accent-foreground border-accent/30">
                FHE
              </Badge>
            )}
            {!isActive && (
              <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground">
                Inactive
              </Badge>
            )}
            {isSoldOut && (
              <Badge variant="destructive" className="bg-destructive/20 text-destructive-foreground">
                Sold Out
              </Badge>
            )}
            {isExpired && !isSoldOut && (
              <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground">
                Expired
              </Badge>
            )}
          </div>
        </div>

        {/* Description */}
        <p className="text-muted-foreground text-sm mb-6 line-clamp-3">{description}</p>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Coins className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Price</p>
              <p className="font-semibold text-foreground">{publicPrice} ETH</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
              <Clock className="w-4 h-4 text-accent" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Duration</p>
              <p className="font-semibold text-foreground">{duration}d</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
              <Users className="w-4 h-4 text-secondary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Available</p>
              <p className="font-semibold text-foreground">
                {availableSlots}/{slots}
              </p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <Link to={`/offer/${id}`} className="w-full">
          <Button
            variant={isActive && !isSoldOut && !isExpired ? "gradient" : "outline"}
            className="w-full"
            disabled={!isActive || isSoldOut || isExpired}
          >
            {isSoldOut ? "Sold Out" : isExpired ? "Expired" : "View Details"}
          </Button>
        </Link>
      </div>
    </Card>
  );
};

export default OfferCard;
