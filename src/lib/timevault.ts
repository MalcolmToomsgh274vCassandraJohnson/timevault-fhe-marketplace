import { Contract, JsonRpcProvider, formatEther } from "ethers";
import { TIMEVAULT_CONTRACT_ADDRESS, DEMO_USER_ADDRESS } from "@/lib/fhe";
import { timeMarketplaceAbi } from "@/lib/abi/timeMarketplace";
import type { TimeMarketplaceFHE } from "../../typechain-types/contracts/index.sol/TimeMarketplaceFHE";

type OfferStruct = Awaited<ReturnType<TimeMarketplaceFHE["offers"]>>;
type PurchaseStruct = Awaited<ReturnType<TimeMarketplaceFHE["purchases"]>>;

let provider: JsonRpcProvider | null = null;
let contract: TimeMarketplaceFHE | null = null;

const resolveRpcUrl = () => {
  const url = import.meta.env.VITE_PUBLIC_RPC_URL || import.meta.env.VITE_SEPOLIA_RPC_URL;
  if (!url) {
    throw new Error("Missing VITE_PUBLIC_RPC_URL or VITE_SEPOLIA_RPC_URL; cannot connect to TimeVault contract");
  }
  return url;
};

export const getRpcProvider = () => {
  if (!provider) {
    provider = new JsonRpcProvider(resolveRpcUrl());
  }
  return provider;
};

export const getTimeVaultContract = () => {
  if (!contract) {
    contract = new Contract(
      TIMEVAULT_CONTRACT_ADDRESS,
      timeMarketplaceAbi,
      getRpcProvider(),
    ) as unknown as TimeMarketplaceFHE;
  }
  return contract;
};

export const formatEthFromWei = (value: bigint, precision = 4) => {
  const ethString = formatEther(value);
  if (!ethString.includes(".")) {
    return ethString;
  }
  const [integer, decimals] = ethString.split(".");
  const trimmedDecimals = decimals.slice(0, precision).replace(/0+$/, "");
  return trimmedDecimals ? `${integer}.${trimmedDecimals}` : integer;
};

export interface OfferViewModel {
  id: number;
  title: string;
  description: string;
  publicPrice: string;
  publicPriceWei: bigint;
  duration: number;
  slots: number;
  availableSlots: number;
  createdAt: number;
  expiresAt: number;
  isActive: boolean;
  isFHE: boolean;
  creator: string;
}

const normalizeOffer = (offer: OfferStruct): OfferViewModel => ({
  id: Number(offer.id),
  title: offer.title,
  description: offer.description,
  publicPrice: formatEthFromWei(offer.publicPrice),
  publicPriceWei: offer.publicPrice,
  duration: Number(offer.duration),
  slots: Number(offer.slots),
  availableSlots: Number(offer.availableSlots),
  createdAt: Number(offer.createdAt),
  expiresAt: Number(offer.expiresAt),
  isActive: offer.isActive,
  isFHE: offer.hasEncryptedPayload,
  creator: offer.creator,
});

export const fetchActiveOffers = async () => {
  const instance = getTimeVaultContract();
  const ids = await instance.getActiveOfferIds();
  if (!ids.length) {
    return [] as OfferViewModel[];
  }
  const offers = await Promise.all(ids.map((id) => instance.offers(id)));
  return offers.map(normalizeOffer);
};

export const fetchOfferById = async (offerId: number) => {
  if (!Number.isFinite(offerId) || offerId <= 0) {
    throw new Error("Invalid offer ID");
  }
  const instance = getTimeVaultContract();
  const offer = await instance.offers(offerId);
  if (offer.id === 0n) {
    throw new Error("Offer not found");
  }
  return normalizeOffer(offer);
};

export const fetchOfferDetail = async (offerId: number) => {
  const instance = getTimeVaultContract();
  const [offer, platformFee] = await Promise.all([fetchOfferById(offerId), instance.platformFee()]);
  return {
    offer,
    platformFeeBps: Number(platformFee),
  };
};

export interface ContractStats {
  totalOffersCreated: number;
  totalPurchases: number;
  totalVolumeWei: bigint;
  totalVolume: string;
  activeOfferCount: number;
}

export const fetchContractStats = async (): Promise<ContractStats> => {
  const instance = getTimeVaultContract();
  const [rawStats] = await Promise.all([instance.getContractStats()]);
  const totalOffersCreated = Number(rawStats[0]);
  const totalPurchases = Number(rawStats[1]);
  const totalVolumeWei = rawStats[2];
  const activeOfferCount = Number(rawStats[3]);
  return {
    totalOffersCreated,
    totalPurchases,
    totalVolumeWei,
    totalVolume: formatEthFromWei(totalVolumeWei, 4),
    activeOfferCount,
  };
};

const fetchOfferIdsUpTo = async (lastId: number) => {
  const ids: number[] = [];
  for (let i = 1; i < lastId; i += 1) {
    ids.push(i);
  }
  return ids;
};

export const fetchAllOffers = async () => {
  const instance = getTimeVaultContract();
  const nextId = Number(await instance.nextOfferId());
  if (nextId <= 1) {
    return [] as OfferViewModel[];
  }
  const ids = await fetchOfferIdsUpTo(nextId);
  const offers = await Promise.all(ids.map((id) => instance.offers(id)));
  return offers.filter((offer) => offer.id !== 0n).map(normalizeOffer);
};

export const fetchUserOffers = async (address = DEMO_USER_ADDRESS) => {
  if (!address) {
    return [] as OfferViewModel[];
  }
  const instance = getTimeVaultContract();
  const ids = await instance.getUserOffers(address);
  if (!ids.length) {
    return [] as OfferViewModel[];
  }
  const offers = await Promise.all(ids.map((id) => instance.offers(id)));
  return offers.filter((offer) => offer.id !== 0n).map(normalizeOffer);
};

export interface PurchaseViewModel {
  id: number;
  offerId: number;
  slots: number;
  totalPriceWei: bigint;
  totalPrice: string;
  timestamp: number;
  buyer: string;
  offerTitle: string;
  offerActive: boolean;
}

const normalizePurchase = (purchaseId: number, purchase: PurchaseStruct, offer: OfferStruct): PurchaseViewModel => ({
  id: purchaseId,
  offerId: Number(purchase.offerId),
  slots: Number(purchase.slots),
  totalPriceWei: purchase.totalPrice,
  totalPrice: formatEthFromWei(purchase.totalPrice),
  timestamp: Number(purchase.timestamp) * 1000,
  buyer: purchase.buyer,
  offerTitle: offer.title || `Offer #${Number(purchase.offerId)}`,
  offerActive: offer.isActive,
});

export const fetchUserPurchases = async (address = DEMO_USER_ADDRESS) => {
  if (!address) {
    return [] as PurchaseViewModel[];
  }
  const instance = getTimeVaultContract();
  const ids = await instance.getUserPurchases(address);
  if (!ids.length) {
    return [] as PurchaseViewModel[];
  }
  const purchases = await Promise.all(
    ids.map(async (purchaseId) => {
      const purchase = await instance.purchases(purchaseId);
      if (purchase.offerId === 0n) {
        return null;
      }
      const offer = await instance.offers(purchase.offerId);
      return normalizePurchase(Number(purchaseId), purchase, offer);
    }),
  );
  return purchases.filter(Boolean) as PurchaseViewModel[];
};

export interface PlatformOverview {
  totalOffersCreated: number;
  totalPurchases: number;
  totalVolume: string;
  totalVolumeWei: bigint;
  activeOffers: number;
  platformFeePercent: number;
  platformFeeBps: number;
  treasury: string;
  fheEnabled: boolean;
  averageOfferPrice: string;
  totalSlotsSold: number;
  uniqueCreators: number;
  fheOfferCount: number;
}

export const fetchPlatformOverview = async (): Promise<PlatformOverview> => {
  const instance = getTimeVaultContract();
  const [statsTuple, platformFeeBps, treasury, fheEnabled, offers] = await Promise.all([
    instance.getContractStats(),
    instance.platformFee(),
    instance.getTreasury(),
    instance.isFHEEnabled(),
    fetchAllOffers(),
  ]);

  const totalOffersCreated = Number(statsTuple[0]);
  const totalPurchases = Number(statsTuple[1]);
  const totalVolumeWei = statsTuple[2];
  const activeOffers = Number(statsTuple[3]);

  const totalSlotsSold = offers.reduce((sum, offer) => sum + Math.max(offer.slots - offer.availableSlots, 0), 0);
  const priceSumWei = offers.reduce((sum, offer) => sum + offer.publicPriceWei, 0n);
  const averageOfferPrice =
    offers.length > 0 ? formatEthFromWei(priceSumWei / BigInt(offers.length || 1)) : "0";
  const uniqueCreators = new Set(offers.map((offer) => offer.creator.toLowerCase())).size;
  const fheOfferCount = offers.filter((offer) => offer.isFHE).length;

  return {
    totalOffersCreated,
    totalPurchases,
    totalVolume: formatEthFromWei(totalVolumeWei),
    totalVolumeWei,
    activeOffers,
    platformFeePercent: Number(platformFeeBps) / 100,
    platformFeeBps: Number(platformFeeBps),
    treasury,
    fheEnabled,
    averageOfferPrice,
    totalSlotsSold,
    uniqueCreators,
    fheOfferCount,
  };
};
