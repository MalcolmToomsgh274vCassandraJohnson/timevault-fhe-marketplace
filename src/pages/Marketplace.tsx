import { useMemo, useState } from "react";
import OfferCard from "@/components/marketplace/OfferCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, SlidersHorizontal } from "lucide-react";
import { FheFlowSection } from "@/components/fhe/FheFlowSection";
import { FheErrorList } from "@/components/fhe/FheErrorList";
import { useQuery } from "@tanstack/react-query";
import { fetchActiveOffers, fetchContractStats, type OfferViewModel } from "@/lib/timevault";

const Marketplace = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [filterAvailable, setFilterAvailable] = useState(false);

  const {
    data: offers = [],
    isLoading,
    isError,
    error,
  } = useQuery<OfferViewModel[]>({
    queryKey: ["marketplace-offers"],
    queryFn: fetchActiveOffers,
    staleTime: 30_000,
  });

  const { data: stats } = useQuery({
    queryKey: ["contract-stats"],
    queryFn: fetchContractStats,
    staleTime: 30_000,
  });

  const filteredOffers = useMemo(() => {
    const sorted = [...offers].sort((a, b) => {
      if (sortBy === "price-low") {
        return a.publicPriceWei < b.publicPriceWei ? -1 : 1;
      }
      if (sortBy === "price-high") {
        return a.publicPriceWei > b.publicPriceWei ? -1 : 1;
      }
      if (sortBy === "duration") {
        return b.duration - a.duration;
      }
      return b.createdAt - a.createdAt;
    });

    return sorted
      .filter((offer) => !filterAvailable || offer.availableSlots > 0)
      .filter(
        (offer) =>
          offer.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          offer.description.toLowerCase().includes(searchQuery.toLowerCase()),
      );
  }, [offers, sortBy, filterAvailable, searchQuery]);

  const totals = {
    totalOffers: stats?.totalOffersCreated ?? offers.length,
    activeOffers: stats?.activeOfferCount ?? offers.length,
    fheOffers: offers.filter((offer) => offer.isFHE).length,
    totalSlots: offers.reduce((sum, offer) => sum + offer.slots, 0),
  };

  return (
    <div className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            <span className="gradient-text">TimeVault</span> Marketplace
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover and purchase time slots with privacy-first FHE encryption
          </p>
        </div>

        {isError && (
          <div className="max-w-3xl mx-auto mb-6 p-4 rounded-lg border border-destructive/30 bg-destructive/10 text-sm text-destructive">
            Failed to load on-chain data: {error instanceof Error ? error.message : "Unknown error"}
          </div>
        )}

        <div className="max-w-4xl mx-auto mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search offers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 glass"
              />
            </div>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48 glass">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Most Recent</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="duration">Duration</SelectItem>
              </SelectContent>
            </Select>

            {/* Filter Button */}
            <Button
              variant={filterAvailable ? "default" : "outline"}
              onClick={() => setFilterAvailable(!filterAvailable)}
              className="w-full md:w-auto"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Available Only
            </Button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="max-w-4xl mx-auto mb-8 p-4 rounded-lg glass">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-primary">{totals.totalOffers}</p>
              <p className="text-sm text-muted-foreground">Total Offers</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-accent">
                {totals.activeOffers}
              </p>
              <p className="text-sm text-muted-foreground">Active Offers</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-secondary">{totals.fheOffers}</p>
              <p className="text-sm text-muted-foreground">FHE Protected</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{totals.totalSlots}</p>
              <p className="text-sm text-muted-foreground">Total Slots</p>
            </div>
          </div>
        </div>

        {/* Offers Grid */}
        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading latest offers from the blockchain...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOffers.length === 0 ? (
              <div className="col-span-full text-center text-muted-foreground">
                No offers match the current filters
              </div>
            ) : (
              filteredOffers.map((offer) => <OfferCard key={offer.id} {...offer} />)
            )}
          </div>
        )}

        <FheFlowSection />
        <FheErrorList />
      </div>
    </div>
  );
};

export default Marketplace;
