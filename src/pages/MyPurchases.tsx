import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { ExternalLink, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { DEMO_USER_ADDRESS } from "@/lib/fhe";
import { fetchUserPurchases, formatEthFromWei, type PurchaseViewModel } from "@/lib/timevault";

const MyPurchases = () => {
  const {
    data: myPurchases = [],
    isLoading,
    isError,
    error,
  } = useQuery<PurchaseViewModel[]>({
    queryKey: ["user-purchases", DEMO_USER_ADDRESS],
    queryFn: () => fetchUserPurchases(DEMO_USER_ADDRESS),
    staleTime: 15_000,
  });

  const totalSlots = myPurchases.reduce((sum, purchase) => sum + purchase.slots, 0);
  const totalSpentWei = myPurchases.reduce((sum, purchase) => sum + purchase.totalPriceWei, 0n);
  const totalSpent = formatEthFromWei(totalSpentWei);

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            My <span className="gradient-text">Purchases</span>
          </h1>
          <p className="text-muted-foreground">View your purchased time slots and booking history</p>
        </div>

        {isError && (
          <div className="mb-6 p-4 rounded-lg border border-destructive/30 bg-destructive/10 text-sm text-destructive">
            Failed to load purchase history: {error instanceof Error ? error.message : "Unknown error"}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 glass">
            <p className="text-sm text-muted-foreground mb-1">Total Purchases</p>
            <p className="text-3xl font-bold text-foreground">{myPurchases.length}</p>
          </Card>
          <Card className="p-6 glass">
            <p className="text-sm text-muted-foreground mb-1">Total Slots Purchased</p>
            <p className="text-3xl font-bold text-primary">{totalSlots}</p>
          </Card>
          <Card className="p-6 glass">
            <p className="text-sm text-muted-foreground mb-1">Total Spent</p>
            <p className="text-3xl font-bold text-accent">{totalSpent} ETH</p>
          </Card>
        </div>

        {/* Purchases List */}
        <div className="space-y-4">
          {isLoading ? (
            <Card className="p-12 glass text-center text-muted-foreground">Loading purchase history...</Card>
          ) : myPurchases.length === 0 ? (
            <Card className="p-12 glass text-center">
              <p className="text-muted-foreground mb-4">You haven&apos;t made any purchases yet</p>
              <Link to="/">
                <Button variant="gradient">Browse Marketplace</Button>
              </Link>
            </Card>
          ) : (
            myPurchases.map((purchase) => (
              <Card key={purchase.id} className="p-6 glass">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-foreground">{purchase.offerTitle}</h3>
                      {purchase.offerActive ? (
                        <Badge variant="default" className="bg-primary/20 text-primary-foreground border-primary/30">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground">
                          Expired
                        </Badge>
                      )}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Slots Purchased</p>
                        <p className="font-semibold text-foreground">{purchase.slots}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Total Paid</p>
                        <p className="font-semibold text-accent">{purchase.totalPrice} ETH</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Purchase Date</p>
                        <p className="font-semibold text-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(purchase.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Link to={`/offer/${purchase.offerId}`}>
                      <Button variant="outline" size="sm">
                        <ExternalLink className="w-4 h-4" />
                        View Offer
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default MyPurchases;
