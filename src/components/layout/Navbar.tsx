import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Wallet, Menu, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useWallet } from "@/hooks/use-wallet";
import { useToast } from "@/hooks/use-toast";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { toast } = useToast();
  const { address, isConnecting, isConnected, connect, disconnect, isMetaMaskAvailable, error } = useWallet();

  const handleWalletClick = async () => {
    if (isConnected) {
      disconnect();
      return;
    }

    if (!isMetaMaskAvailable) {
      toast({
        variant: "destructive",
        title: "MetaMask not detected",
        description: "Please install MetaMask or enable a compatible wallet extension.",
      });
      return;
    }

    try {
      await connect();
    } catch {
      // Errors are surfaced through the error state
    }
  };

  useEffect(() => {
    if (error) {
      toast({
        variant: "destructive",
        title: "Wallet connection failed",
        description: error,
      });
    }
  }, [error, toast]);

  const displayAddress = useMemo(() => {
    if (!address) {
      return "Connect Wallet";
    }
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }, [address]);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border/50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <span className="text-2xl font-bold">T</span>
            </div>
            <span className="text-xl font-bold gradient-text hidden sm:inline">
              TimeVault FHE
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-foreground hover:text-primary transition-colors">
              Marketplace
            </Link>
            <Link to="/create" className="text-foreground hover:text-primary transition-colors">
              Create Offer
            </Link>
            <Link to="/my-offers" className="text-foreground hover:text-primary transition-colors">
              My Offers
            </Link>
            <Link to="/my-purchases" className="text-foreground hover:text-primary transition-colors">
              My Purchases
            </Link>
            <Link to="/stats" className="text-foreground hover:text-primary transition-colors">
              Stats
            </Link>
          </div>

          {/* Connect Wallet Button */}
          <div className="flex items-center gap-3">
            <Button
              variant={isConnected ? "outline" : "gradient"}
              size="default"
              className="hidden md:flex items-center gap-2"
              onClick={handleWalletClick}
              disabled={isConnecting}
            >
              {isConnecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
              {displayAddress}
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pt-4 border-t border-border/50 flex flex-col gap-3">
            <Link
              to="/"
              className="text-foreground hover:text-primary transition-colors py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Marketplace
            </Link>
            <Link
              to="/create"
              className="text-foreground hover:text-primary transition-colors py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Create Offer
            </Link>
            <Link
              to="/my-offers"
              className="text-foreground hover:text-primary transition-colors py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              My Offers
            </Link>
            <Link
              to="/my-purchases"
              className="text-foreground hover:text-primary transition-colors py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              My Purchases
            </Link>
            <Link
              to="/stats"
              className="text-foreground hover:text-primary transition-colors py-2"
              onClick={() => setIsMenuOpen(false)}
            >
              Stats
            </Link>
            <Button
              variant={isConnected ? "outline" : "gradient"}
              size="default"
              className="w-full mt-2 flex items-center gap-2"
              onClick={handleWalletClick}
              disabled={isConnecting}
            >
              {isConnecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
              {displayAddress}
            </Button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
