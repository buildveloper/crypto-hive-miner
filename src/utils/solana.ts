/**
 * Solana utility functions for $HIVE token operations.
 *
 * ⚠ Client-safe only (no Node.js `fs` or `path`).
 * Minting is handled server-side via the `/api/claim` route.
 */

import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { getAssociatedTokenAddress, getAccount, getMint } from "@solana/spl-token";
import { SOLANA_CLUSTER, HIVE_MINT_ADDRESS, SOLSCAN_TX_BASE } from "@/config/token";

// ─── Connection ───────────────────────────────────────────────────────
function getConnection(): Connection {
  return new Connection(
    SOLANA_CLUSTER === "devnet"
      ? "https://api.devnet.solana.com"
      : "https://api.mainnet-beta.solana.com",
    "confirmed",
  );
}

// ─── Balance ──────────────────────────────────────────────────────────

/**
 * Fetch the on-chain $HIVE balance for a wallet.
 * Returns the balance in human-readable units, or 0 if no ATA exists.
 */
export async function getHiveBalance(owner: PublicKey): Promise<number> {
  try {
    const connection = getConnection();
    const ata = await getAssociatedTokenAddress(HIVE_MINT_ADDRESS, owner);
    const account = await getAccount(connection, ata);
    const mint = await getMint(connection, HIVE_MINT_ADDRESS);
    return Number(account.amount) / Math.pow(10, mint.decimals);
  } catch {
    return 0;
  }
}

// ─── SOL balance ──────────────────────────────────────────────────────

/** Check if a wallet has enough SOL for transaction fees. */
export async function getSolBalance(wallet: PublicKey): Promise<number> {
  try {
    const connection = getConnection();
    return (await connection.getBalance(wallet)) / LAMPORTS_PER_SOL;
  } catch {
    return 0;
  }
}

// ─── Explorer URL ────────────────────────────────────────────────────

/** Build a Solscan transaction URL. */
export function getExplorerUrl(signature: string): string {
  return `${SOLSCAN_TX_BASE}/${signature}?cluster=${SOLANA_CLUSTER}`;
}
