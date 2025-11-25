import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Marketplace from "./pages/Marketplace";
import OfferDetail from "./pages/OfferDetail";
import CreateOffer from "./pages/CreateOffer";
import MyOffers from "./pages/MyOffers";
import MyPurchases from "./pages/MyPurchases";
import PlatformStats from "./pages/PlatformStats";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Marketplace />} />
          <Route path="/offer/:id" element={<OfferDetail />} />
          <Route path="/create" element={<CreateOffer />} />
          <Route path="/my-offers" element={<MyOffers />} />
          <Route path="/my-purchases" element={<MyPurchases />} />
          <Route path="/stats" element={<PlatformStats />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
