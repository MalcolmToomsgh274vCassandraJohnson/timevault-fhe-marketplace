import hardhat from "hardhat";
import * as dotenv from "dotenv";

dotenv.config();

const { ethers, network, run } = hardhat;

function requireEnvAddress(variable: string) {
  const value = process.env[variable];
  if (!value) {
    throw new Error(`Missing required environment variable: ${variable}`);
  }
  if (!ethers.isAddress(value)) {
    throw new Error(`Invalid address in ${variable}: ${value}`);
  }
  const checksum = ethers.getAddress(value);
  if (checksum === ethers.ZeroAddress) {
    throw new Error(`${variable} cannot be the zero address`);
  }
  return checksum;
}

async function main() {
  const treasury = requireEnvAddress("TIMEVAULT_TREASURY");

  console.log(`\nDeploying TimeMarketplaceFHE with treasury ${treasury} on ${network.name}...`);

  const contract = await ethers.deployContract("TimeMarketplaceFHE", [treasury]);
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log(`✅ Contract deployed at: ${address}`);

  if (network.name !== "hardhat" && process.env.ETHERSCAN_API_KEY) {
    console.log("Submitting verification request to Etherscan...");
    try {
      await run("verify:verify", {
        address,
        constructorArguments: [treasury],
      });
      console.log("✅ Verification submitted.");
    } catch (err) {
      console.warn("⚠️ Verification skipped / failed:", err);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
