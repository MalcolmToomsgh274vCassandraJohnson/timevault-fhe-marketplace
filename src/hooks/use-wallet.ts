import { BrowserProvider } from "ethers";
import { useCallback, useEffect, useMemo, useState } from "react";

type EthereumProvider = {
  isMetaMask?: boolean;
  request: <T = unknown>(args: { method: string; params?: unknown[] }) => Promise<T>;
  on?: (event: string, handler: (...args: any[]) => void) => void;
  removeListener?: (event: string, handler: (...args: any[]) => void) => void;
};

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

const getProvider = () => {
  if (typeof window === "undefined") {
    return undefined;
  }
  return window.ethereum;
};

export const useWallet = () => {
  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const provider = useMemo(() => getProvider(), []);
  const isMetaMaskAvailable = !!provider;

  const connect = useCallback(async () => {
    if (!provider) {
      setError("MetaMask not detected. Please install the browser extension first.");
      return;
    }

    setIsConnecting(true);
    try {
      const accounts = await provider.request<string[]>({ method: "eth_requestAccounts" });
      const chain = await provider.request<string>({ method: "eth_chainId" });
      setAddress(accounts?.[0] ?? null);
      setChainId(chain ?? null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to connect wallet");
      throw err;
    } finally {
      setIsConnecting(false);
    }
  }, [provider]);

  const disconnect = useCallback(() => {
    setAddress(null);
    setChainId(null);
    setError(null);
  }, []);

  useEffect(() => {
    if (!provider) {
      return;
    }

    provider
      .request<string[]>({ method: "eth_accounts" })
      .then((accounts) => {
        if (accounts && accounts.length > 0) {
          setAddress(accounts[0]);
        }
      })
      .catch(() => {
        // ignore
      });
    provider
      .request<string>({ method: "eth_chainId" })
      .then((chain) => setChainId(chain ?? null))
      .catch(() => {
        // ignore
      });

    const handleAccountsChanged = (accounts: string[]) => {
      setAddress(accounts?.[0] ?? null);
    };

    const handleChainChanged = (chain: string) => {
      setChainId(chain ?? null);
    };

    provider.on?.("accountsChanged", handleAccountsChanged);
    provider.on?.("chainChanged", handleChainChanged);

    return () => {
      provider.removeListener?.("accountsChanged", handleAccountsChanged);
      provider.removeListener?.("chainChanged", handleChainChanged);
    };
  }, [provider]);

  const getBrowserProvider = useCallback(() => {
    if (!provider) {
      return null;
    }
    return new BrowserProvider(provider);
  }, [provider]);

  const getSigner = useCallback(async () => {
    const browserProvider = getBrowserProvider();
    if (!browserProvider) {
      return null;
    }
    return browserProvider.getSigner();
  }, [getBrowserProvider]);

  return {
    address,
    chainId,
    isConnecting,
    isConnected: !!address,
    isMetaMaskAvailable,
    error,
    connect,
    disconnect,
    getBrowserProvider,
    getSigner,
  };
};
