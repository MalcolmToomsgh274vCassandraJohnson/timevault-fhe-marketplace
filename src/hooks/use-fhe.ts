import { useCallback, useMemo, useState } from "react";
import {
  TIMEVAULT_CONTRACT_ADDRESS,
  debugFunctionSignature,
  encryptOfferValues,
  getFheNetworkConfig,
  initializeFHE,
  isWasmLoaded,
  publicDecryptHandles,
  type OfferEncryptionPayload,
  type OfferEncryptionResult,
  type PublicDecryptionResult,
} from "@/lib/fhe";

export type FheStatus = "idle" | "initializing" | "ready" | "error";

export function useFhe() {
  const [status, setStatus] = useState<FheStatus>(isWasmLoaded() ? "ready" : "idle");
  const [error, setError] = useState<string | null>(null);
  const [lastEncryption, setLastEncryption] = useState<OfferEncryptionResult | null>(null);
  const [lastDecryption, setLastDecryption] = useState<PublicDecryptionResult | null>(null);

  const ensureInitialized = useCallback(async () => {
    if (status === "ready") {
      return initializeFHE();
    }

    setStatus("initializing");
    try {
      const instance = await initializeFHE();
      setStatus("ready");
      setError(null);
      return instance;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to initialize FHE runtime";
      setError(message);
      setStatus("error");
      throw err;
    }
  }, [status]);

  const encryptOffer = useCallback(
    async (payload: OfferEncryptionPayload) => {
      await ensureInitialized();
      const result = await encryptOfferValues(payload);
      setLastEncryption(result);
      return result;
    },
    [ensureInitialized],
  );

  const decryptHandles = useCallback(
    async (handles: string[]) => {
      await ensureInitialized();
      const result = await publicDecryptHandles(handles);
      setLastDecryption(result);
      return result;
    },
    [ensureInitialized],
  );

  const resetError = useCallback(() => setError(null), []);

  const config = useMemo(() => getFheNetworkConfig(), []);

  return {
    status,
    error,
    config,
    defaultContract: TIMEVAULT_CONTRACT_ADDRESS,
    initialize: ensureInitialized,
    encryptOffer,
    decryptHandles,
    lastEncryption,
    lastDecryption,
    debugFunctionSignature,
    resetError,
  };
}
