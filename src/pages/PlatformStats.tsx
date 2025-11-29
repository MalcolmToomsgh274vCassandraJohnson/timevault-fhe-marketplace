import { Card } from "@/components/ui/card";
import { TrendingUp, Users, DollarSign, ShoppingBag, Shield, Building2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { fetchPlatformOverview, formatEthFromWei } from "@/lib/timevault";

const PlatformStats = () => {
  const {
    data: stats,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["platform-overview"],
    queryFn: fetchPlatformOverview,
    staleTime: 60_000,
  });

  const feeCollected =
    stats && stats.totalVolumeWei
      ? formatEthFromWei((stats.totalVolumeWei * BigInt(stats.platformFeeBps)) / 10_000n)
      : "0";

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center text-muted-foreground">
        Loading platform statistics...
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex flex-col items-center justify-center gap-4 text-center px-4">
        <p className="text-lg text-destructive">
          {error instanceof Error ? error.message : "Unable to fetch platform statistics"}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Platform <span className="gradient-text">Statistics</span>
          </h1>
          <p className="text-muted-foreground">Real-time metrics and insights from TimeVault FHE Marketplace</p>
        </div>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 glass group hover:border-primary/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <ShoppingBag className="w-6 h-6 text-primary" />
              </div>
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground mb-1">Total Offers</p>
            <p className="text-3xl font-bold text-foreground">{stats.totalOffersCreated}</p>
          </Card>

          <Card className="p-6 glass group hover:border-accent/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6 text-accent" />
              </div>
              <TrendingUp className="w-5 h-5 text-accent" />
            </div>
            <p className="text-sm text-muted-foreground mb-1">Unique Creators</p>
            <p className="text-3xl font-bold text-foreground">{stats.uniqueCreators}</p>
          </Card>

          <Card className="p-6 glass group hover:border-secondary/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <DollarSign className="w-6 h-6 text-secondary" />
              </div>
              <TrendingUp className="w-5 h-5 text-secondary" />
            </div>
            <p className="text-sm text-muted-foreground mb-1">Total Volume</p>
            <p className="text-3xl font-bold text-foreground">{stats.totalVolume} ETH</p>
          </Card>

          <Card className="p-6 glass group hover:border-primary/50 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <ShoppingBag className="w-6 h-6 text-primary" />
              </div>
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground mb-1">Total Purchases</p>
            <p className="text-3xl font-bold text-foreground">{stats.totalPurchases}</p>
          </Card>
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 glass">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Offers</p>
                <p className="text-2xl font-bold text-foreground">{stats.activeOffers}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 glass">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Offer Price</p>
                <p className="text-2xl font-bold text-foreground">{stats.averageOfferPrice} ETH</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 glass">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Slots Sold</p>
                <p className="text-2xl font-bold text-foreground">{stats.totalSlotsSold}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Platform Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 glass">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              Platform Configuration
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                <span className="text-muted-foreground">Platform Fee</span>
                <span className="font-semibold text-foreground">{stats.platformFeePercent}%</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                <span className="text-muted-foreground">FHE Status</span>
                <span className="font-semibold text-accent flex items-center gap-2">
                  {stats.fheEnabled ? "Enabled" : "Disabled"}
                  <Shield className="w-4 h-4" />
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-6 glass">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              Treasury Information
            </h3>
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground mb-2">Treasury Address</p>
                <p className="font-mono text-xs text-foreground break-all">{stats.treasury}</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground mb-2">Total Fees Collected</p>
                <p className="font-semibold text-lg text-primary">{feeCollected} ETH</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Info Box */}
        <Card className="p-6 glass mt-8 border-primary/30">
          <div className="flex items-start gap-3">
            <Shield className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold mb-2">About TimeVault FHE</h4>
              <p className="text-sm text-muted-foreground">
                TimeVault FHE Marketplace leverages Fully Homomorphic Encryption to enable privacy-preserving time trading. 
                All transactions are secured by smart contracts on the blockchain, ensuring transparency and security.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default PlatformStats;
