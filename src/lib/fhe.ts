import { createInstance, initSDK } from "@zama-fhe/relayer-sdk/web";
import { getAddress, hexlify, parseEther } from "ethers";

type FheInstance = Awaited<ReturnType<typeof createInstance>>;

export const TIMEVAULT_CONTRACT_ADDRESS =
  (import.meta.env.VITE_TIMEVAULT_CONTRACT as `0x${string}` | undefined) ??
  ("0x1111111111111111111111111111111111111111" as const);

export const DEMO_USER_ADDRESS =
  (import.meta.env.VITE_DEMO_USER_ADDRESS as `0x${string}` | undefined) ??
  ("0x000000000000000000000000000000000000dEaD" as const);

const resolveRpcUrl = () =>
  import.meta.env.VITE_PUBLIC_RPC_URL || import.meta.env.VITE_SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com";

const SEPOLIA_FHE_CONFIG = {
  chainId: 11155111,
  gatewayChainId: 10901,
  relayerUrl: "https://relayer.testnet.zama.org",
  network: resolveRpcUrl(),
  aclContractAddress: "0xf0Ffdc93b7E186bC2f8CB3dAA75D86d1930A433D",
  kmsContractAddress: "0xbE0E383937d564D7FF0BC3b46c51f0bF8d5C311A",
  inputVerifierContractAddress: "0xBBC1fFCdc7C316aAAd72E807D9b0272BE8F84DA0",
  verifyingContractAddressDecryption: "0x5D8BD78e2ea6bbE41f26dFe9fdaEAa349e077478",
  verifyingContractAddressInputVerification: "0x483b9dE06E4E4C7D35CCf5837A1668487406D955",
};

let fheInstance: FheInstance | null = null;
let initializationPromise: Promise<FheInstance> | null = null;
let wasmLoaded = false;

export interface OfferEncryptionPayload {
  contractAddress?: string;
  userAddress?: string;
  priceInEth: string;
  durationDays: number;
  slots: number;
}

export interface OfferEncryptionResult {
  handles: string[];
  inputProof: string;
  encodedFields: Array<{
    label: string;
    handle: string;
    description: string;
  }>;
  summary: {
    priceWei: bigint;
    durationDays: number;
    slots: number;
  };
}

export interface PublicDecryptionResult {
  clearValues: Record<string, string | number>;
  cleartexts: string;
  proof: string;
}

export const getFheNetworkConfig = () => SEPOLIA_FHE_CONFIG;

export function isWasmLoaded() {
  return wasmLoaded;
}

export async function initializeFHE(): Promise<FheInstance> {
  if (fheInstance) {
    return fheInstance;
  }

  if (!initializationPromise) {
    initializationPromise = (async () => {
      if (!wasmLoaded) {
        await initSDK();
        wasmLoaded = true;
      }

      const instance = await createInstance(SEPOLIA_FHE_CONFIG);
      fheInstance = instance;
      return instance;
    })().finally(() => {
      initializationPromise = null;
    });
  }

  fheInstance = await initializationPromise;
  return fheInstance!;
}

function resolveContractAddress(address?: string) {
  try {
    if (!address) {
      return getAddress(TIMEVAULT_CONTRACT_ADDRESS) as `0x${string}`;
    }

    return getAddress(address) as `0x${string}`;
  } catch (error) {
    throw new Error(`Invalid contract address provided: ${address}`);
  }
}

function resolveUserAddress(address?: string) {
  try {
    if (!address) {
      return getAddress(DEMO_USER_ADDRESS) as `0x${string}`;
    }

    return getAddress(address) as `0x${string}`;
  } catch (error) {
    throw new Error(`Invalid user address provided: ${address}`);
  }
}

export async function encryptOfferValues({
  contractAddress,
  userAddress,
  priceInEth,
  durationDays,
  slots,
}: OfferEncryptionPayload): Promise<OfferEncryptionResult> {
  const fhe = await initializeFHE();
  const contractAddr = resolveContractAddress(contractAddress);
  const callerAddr = resolveUserAddress(userAddress);

  if (!priceInEth) {
    throw new Error("Price is required for FHE encryption");
  }

  if (durationDays <= 0) {
    throw new Error("Duration must be greater than 0");
  }

  if (slots <= 0) {
    throw new Error("Slots must be greater than 0");
  }

  const priceWei = parseEther(priceInEth || "0");

  const input = fhe.createEncryptedInput(contractAddr, callerAddr);
  input.add64(priceWei);
  input.add32(durationDays);
  input.add32(slots);

  const { handles, inputProof } = await input.encrypt();
  const serializedHandles = handles.map((handle: string | Uint8Array) => hexlify(handle));

  return {
    handles: serializedHandles,
    inputProof: hexlify(inputProof),
    encodedFields: [
      {
        label: "Encrypted Price (wei)",
        handle: serializedHandles[0],
        description: "externalEuint64 for private pricing",
      },
      {
        label: "Encrypted Duration (days)",
        handle: serializedHandles[1],
        description: "externalEuint32 controlling expiry",
      },
      {
        label: "Encrypted Slots",
        handle: serializedHandles[2],
        description: "externalEuint32 representing capacity",
      },
    ],
    summary: {
      priceWei,
      durationDays,
      slots,
    },
  };
}

export async function publicDecryptHandles(handles: string[]): Promise<PublicDecryptionResult> {
  if (!handles.length) {
    throw new Error("At least one handle is required for decryption");
  }

  const fhe = await initializeFHE();
  const result = await fhe.publicDecrypt(handles);

  return {
    clearValues: result.clearValues ?? {},
    cleartexts: result.cleartexts ?? "0x",
    proof: result.decryptionProof ?? "0x",
  };
}

type ContractSignatureIntrospector = {
  interface?: {
    getFunction(name: string): {
      inputs: Array<{ name: string; type: string }>;
    };
  };
};

export function debugFunctionSignature(
  contract: ContractSignatureIntrospector,
  functionName: string,
  args: unknown[],
) {
  if (!contract.interface || !contract.interface.getFunction) {
    console.warn("Contract does not expose an interface for signature inspection");
    return;
  }

  try {
    const signature = contract.interface.getFunction(functionName);
    if (!signature) {
      console.warn(`Function ${functionName} not found on contract interface`);
      return;
    }

    console.group(`Signature check: ${functionName}`);
    console.info(`Expected arguments: ${signature.inputs.length} | Provided: ${args.length}`);
    signature.inputs.forEach((input, index) => {
      console.info(
        `%c[${index}] ${input.name} (${input.type}) → ${typeof args[index]}`,
        "color:#12a594",
      );
    });
    console.groupEnd();
  } catch (error) {
    console.error("Failed to introspect function signature", error);
  }
}
