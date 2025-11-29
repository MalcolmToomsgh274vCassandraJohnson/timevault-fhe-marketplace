import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { ExternalLink, Power } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { DEMO_USER_ADDRESS } from "@/lib/fhe";
import { fetchUserOffers, formatEthFromWei, type OfferViewModel } from "@/lib/timevault";

const MyOffers = () => {
  const { toast } = useToast();
  const {
    data: myOffers = [],
    isLoading,
    isError,
    error,
  } = useQuery<OfferViewModel[]>({
    queryKey: ["user-offers", DEMO_USER_ADDRESS],
    queryFn: () => fetchUserOffers(DEMO_USER_ADDRESS),
    staleTime: 15_000,
  });

  const handleDeactivate = (id: number, title: string) => {
    toast({
      title: "Offer Deactivated",
      description: `${title} has been deactivated`,
    });
  };

  const soldSlots = myOffers.reduce((sum, offer) => sum + Math.max(offer.slots - offer.availableSlots, 0), 0);
  const totalEarningsWei = myOffers.reduce((sum, offer) => {
    const sold = Math.max(offer.slots - offer.availableSlots, 0);
    return sum + offer.publicPriceWei * BigInt(sold);
  }, 0n);
  const totalEarnings = formatEthFromWei(totalEarningsWei);
  const activeCount = myOffers.filter((o) => o.isActive).length;

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            My <span className="gradient-text">Offers</span>
          </h1>
          <p className="text-muted-foreground">Manage your time offerings and track performance</p>
        </div>

        {isError && (
          <div className="mb-6 p-4 rounded-lg border border-destructive/30 bg-destructive/10 text-sm text-destructive">
            Failed to fetch on-chain offers: {error instanceof Error ? error.message : "Unknown error"}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 glass">
            <p className="text-sm text-muted-foreground mb-1">Total Offers</p>
            <p className="text-3xl font-bold text-foreground">{myOffers.length}</p>
          </Card>
          <Card className="p-6 glass">
            <p className="text-sm text-muted-foreground mb-1">Active Offers</p>
            <p className="text-3xl font-bold text-primary">{activeCount}</p>
          </Card>
          <Card className="p-6 glass">
            <p className="text-sm text-muted-foreground mb-1">Slots Sold</p>
            <p className="text-3xl font-bold text-accent">{soldSlots}</p>
          </Card>
          <Card className="p-6 glass">
            <p className="text-sm text-muted-foreground mb-1">Total Earnings</p>
            <p className="text-3xl font-bold text-secondary">{totalEarnings} ETH</p>
          </Card>
        </div>

        {/* Create New Button */}
        <div className="mb-6">
          <Link to="/create">
            <Button variant="gradient" size="lg">
              Create New Offer
            </Button>
          </Link>
        </div>

        <div className="space-y-4">
          {isLoading ? (
            <Card className="p-6 glass text-muted-foreground text-center">Loading your offers...</Card>
          ) : myOffers.length === 0 ? (
            <Card className="p-6 glass text-center text-muted-foreground">
              No on-chain offers yet. Create your first one!
            </Card>
          ) : (
            myOffers.map((offer) => {
              const sold = Math.max(offer.slots - offer.availableSlots, 0);
              const totalSales = formatEthFromWei(offer.publicPriceWei * BigInt(sold));
              return (
                <Card key={offer.id} className="p-6 glass">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-foreground">{offer.title}</h3>
                        <div className="flex gap-2">
                          {offer.isFHE && (
                            <Badge
                              variant="secondary"
                              className="bg-accent/20 text-accent-foreground border-accent/30"
                            >
                              FHE
                            </Badge>
                          )}
                          {offer.isActive ? (
                            <Badge
                              variant="default"
                              className="bg-primary/20 text-primary-foreground border-primary/30"
                            >
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground">
                              Inactive
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Price</p>
                          <p className="font-semibold text-foreground">{offer.publicPrice} ETH</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Available</p>
                          <p className="font-semibold text-foreground">
                            {offer.availableSlots}/{offer.slots}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Sold</p>
                          <p className="font-semibold text-accent">{sold}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Total Sales</p>
                          <p className="font-semibold text-primary">{totalSales} ETH</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Link to={`/offer/${offer.id}`}>
                        <Button variant="outline" size="sm">
                          <ExternalLink className="w-4 h-4" />
                          View
                        </Button>
                      </Link>
                      {offer.isActive && (
                        <Button variant="destructive" size="sm" onClick={() => handleDeactivate(offer.id, offer.title)}>
                          <Power className="w-4 h-4" />
                          Deactivate
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default MyOffers;
