import { useState } from "react";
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

// Mock data for demonstration
const mockOffers = [
  {
    id: 1,
    title: "Senior Software Engineering Consultation",
    description:
      "Get expert advice on system architecture, code review, and best practices from a senior developer with 10+ years of experience.",
    publicPrice: "0.5",
    duration: 30,
    slots: 10,
    availableSlots: 7,
    expiresAt: Math.floor(Date.now() / 1000) + 86400 * 30,
    isActive: true,
    isFHE: false,
  },
  {
    id: 2,
    title: "Private Business Strategy Session",
    description:
      "Confidential one-on-one business strategy consultation with FHE-encrypted pricing for maximum privacy.",
    publicPrice: "1.2",
    duration: 60,
    slots: 5,
    availableSlots: 3,
    expiresAt: Math.floor(Date.now() / 1000) + 86400 * 60,
    isActive: true,
    isFHE: true,
  },
  {
    id: 3,
    title: "Web3 Development Mentorship",
    description:
      "Learn smart contract development, DApp architecture, and Web3 best practices through hands-on mentorship.",
    publicPrice: "0.8",
    duration: 45,
    slots: 8,
    availableSlots: 0,
    expiresAt: Math.floor(Date.now() / 1000) + 86400 * 45,
    isActive: true,
    isFHE: false,
  },
  {
    id: 4,
    title: "UI/UX Design Review",
    description:
      "Professional design review and feedback on your product's user interface and user experience.",
    publicPrice: "0.3",
    duration: 14,
    slots: 15,
    availableSlots: 12,
    expiresAt: Math.floor(Date.now() / 1000) + 86400 * 14,
    isActive: true,
    isFHE: false,
  },
  {
    id: 5,
    title: "Blockchain Security Audit",
    description:
      "Comprehensive security audit of your smart contracts and blockchain infrastructure by certified security expert.",
    publicPrice: "2.5",
    duration: 90,
    slots: 3,
    availableSlots: 2,
    expiresAt: Math.floor(Date.now() / 1000) + 86400 * 90,
    isActive: true,
    isFHE: true,
  },
  {
    id: 6,
    title: "Marketing Strategy Workshop",
    description:
      "Interactive workshop covering digital marketing strategies, growth hacking, and user acquisition techniques.",
    publicPrice: "0.6",
    duration: 21,
    slots: 20,
    availableSlots: 15,
    expiresAt: Math.floor(Date.now() / 1000) + 86400 * 21,
    isActive: true,
    isFHE: false,
  },
];

const Marketplace = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [filterAvailable, setFilterAvailable] = useState(false);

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

        {/* Search and Filters */}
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
              <p className="text-2xl font-bold text-primary">{mockOffers.length}</p>
              <p className="text-sm text-muted-foreground">Total Offers</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-accent">
                {mockOffers.filter((o) => o.isActive).length}
              </p>
              <p className="text-sm text-muted-foreground">Active Offers</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-secondary">
                {mockOffers.filter((o) => o.isFHE).length}
              </p>
              <p className="text-sm text-muted-foreground">FHE Protected</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {mockOffers.reduce((sum, o) => sum + o.slots, 0)}
              </p>
              <p className="text-sm text-muted-foreground">Total Slots</p>
            </div>
          </div>
        </div>

        {/* Offers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockOffers
            .filter((offer) => !filterAvailable || offer.availableSlots > 0)
            .filter(
              (offer) =>
                offer.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                offer.description.toLowerCase().includes(searchQuery.toLowerCase())
            )
            .map((offer) => (
              <OfferCard key={offer.id} {...offer} />
            ))}
        </div>
      </div>
    </div>
  );
};

export default Marketplace;
