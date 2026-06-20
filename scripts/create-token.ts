/**
 * One-time script to create the $HIVE SPL Token on Solana devnet.
 *
 * What it does:
 * 1. Generates a mint authority keypair (saved to `keys/hive-mint-authority.json`)
 * 2. Creates a new SPL Token mint (9 decimals)
 * 3. Mints 1,000,000 HIVE to the authority's token account
 * 4. Prints the mint address — copy it into `src/config/token.ts`
 *
 * Usage:        npm run create-token
 * Prerequisites: none (auto-airdrops SOL on devnet)
 *
 * Token metadata (name, symbol, logo) can be added later via any
 * Solana token manager (e.g. Solscan, Solana Explorer).
 */

import { Connection, Keypair, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { createMint, getOrCreateAssociatedTokenAccount, mintTo } from "@solana/spl-token";
import fs from "fs";
import path from "path";

// ─── Config ───────────────────────────────────────────────────────────
const CLUSTER = "devnet";
const RPC_URL = "https://api.devnet.solana.com";

const TOKEN_NAME = "Hive Token";
const TOKEN_SYMBOL = "HIVE";
const TOKEN_DECIMALS = 9;
const INITIAL_SUPPLY = 1_000_000; // 1M HIVE

const KEYS_DIR = path.resolve(__dirname, "..", "keys");
const AUTHORITY_PATH = path.join(KEYS_DIR, "hive-mint-authority.json");

function log(label: string, value: string) {
  console.log(`  ${label.padEnd(28)} ${value}`);
}

async function main() {
  console.log("\n🐝  Crypto Hive Miner — $HIVE Token Creator\n");
  console.log(`Cluster: ${CLUSTER}\n`);

  // ── 1. Load or create authority keypair ─────────────────────────
  let authority: Keypair;
  if (fs.existsSync(AUTHORITY_PATH)) {
    const secret = JSON.parse(fs.readFileSync(AUTHORITY_PATH, "utf-8")) as number[];
    authority = Keypair.fromSecretKey(Uint8Array.from(secret));
    console.log("✓ Loaded existing keypair from keys/hive-mint-authority.json\n");
  } else {
    authority = Keypair.generate();
    fs.mkdirSync(KEYS_DIR, { recursive: true });
    fs.writeFileSync(AUTHORITY_PATH, JSON.stringify([...authority.secretKey]));
    console.log("✧ Generated new mint authority keypair\n");
  }

  log("Mint Authority", authority.publicKey.toBase58());
  log("Keypair File", "keys/hive-mint-authority.json");

  // ── 2. Check / fund SOL balance ────────────────────────────────
  const connection = new Connection(RPC_URL, "confirmed");
  let balance = await connection.getBalance(authority.publicKey);
  const minBalance = 0.02 * LAMPORTS_PER_SOL;

  if (balance < minBalance) {
    console.log("\n⚠️  Authority needs SOL for fees.");
    if (CLUSTER === "devnet") {
      console.log("   Requesting airdrop…");
      try {
        const sig = await connection.requestAirdrop(authority.publicKey, 0.1 * LAMPORTS_PER_SOL);
        await connection.confirmTransaction(sig, "confirmed");
        balance = await connection.getBalance(authority.publicKey);
        console.log(`   ✓ Received 0.1 SOL (balance: ${(balance / LAMPORTS_PER_SOL).toFixed(4)})\n`);
      } catch {
        console.log("   ✗ Airdrop failed. Fund manually:\n");
        console.log(`     ${authority.publicKey.toBase58()}\n`);
        console.log("   Then re-run: npm run create-token\n");
        process.exit(1);
      }
    } else {
      console.log(`   Fund ${authority.publicKey.toBase58()} and re-run.\n`);
      process.exit(1);
    }
  }

  console.log(`✓ Authority balance: ${(balance / LAMPORTS_PER_SOL).toFixed(4)} SOL\n`);

  // ── 3. Create the SPL Token mint ──────────────────────────────
  console.log("Creating SPL Token mint…");
  const mint = await createMint(connection, authority, authority.publicKey, authority.publicKey, TOKEN_DECIMALS);
  log("Mint Address", mint.toBase58());
  console.log("✓ Token mint created\n");

  // ── 4. Create ATA + mint initial supply ────────────────────────
  console.log(`Creating token account & minting ${INITIAL_SUPPLY.toLocaleString()} HIVE…`);
  const ata = await getOrCreateAssociatedTokenAccount(connection, authority, mint, authority.publicKey);
  log("Authority ATA", ata.address.toBase58());

  const rawAmount = BigInt(INITIAL_SUPPLY * Math.pow(10, TOKEN_DECIMALS));
  await mintTo(connection, authority, mint, ata.address, authority, rawAmount, [], { commitment: "confirmed" });
  console.log("✓ Initial supply minted\n");

  // ── 5. Summary ─────────────────────────────────────────────────
  console.log("═══════════════════════════════════════════════════════");
  console.log("  ✅  TOKEN CREATED SUCCESSFULLY!");
  console.log("═══════════════════════════════════════════════════════\n");
  log("Token Name", TOKEN_NAME);
  log("Symbol", TOKEN_SYMBOL);
  log("Decimals", String(TOKEN_DECIMALS));
  log("Mint Address", mint.toBase58());
  log("Authority", authority.publicKey.toBase58());
  log("Initial Supply", `${INITIAL_SUPPLY.toLocaleString()} HIVE`);
  console.log("\n  👉  Copy this mint address into src/config/token.ts:\n");
  console.log(`     export const HIVE_MINT_ADDRESS = new PublicKey("${mint.toBase58()}");\n`);
  console.log("═══════════════════════════════════════════════════════\n");
}

main().catch((err) => {
  console.error("\n✗ Token creation failed:", err.message ?? err);
  process.exit(1);
});
