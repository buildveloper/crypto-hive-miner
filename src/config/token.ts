/**
 * $HIVE Token configuration.
 *
 * After running `scripts/create-token.ts`, paste the mint address below.
 * The mint authority keypair will be saved to `keys/hive-mint-authority.json`
 * (keep this secret – it controls minting).
 */

import { PublicKey } from "@solana/web3.js";

/** Network cluster. */
export const SOLANA_CLUSTER = "devnet";

/** The $HIVE SPL Token mint address — set after token creation. */
export const HIVE_MINT_ADDRESS = new PublicKey(
  "6eHYnXeYFidaynUaCvfrKfbVCmmRTp7cHMxDvbvJf5jL",
);

/** Token decimals. */
export const HIVE_DECIMALS = 9;

/** Human-readable unit for display. */
export const HIVE_SYMBOL = "HIVE";

/** Solscan explorer base URL. */
export const SOLSCAN_TX_BASE = "https://solscan.io/tx";

/** Path to the mint authority keypair (relative to project root). */
export const MINT_AUTHORITY_KEYPAIR_PATH = "keys/hive-mint-authority.json";
