/**
 * POST /api/claim
 *
 * Mints $HIVE SPL tokens from the game's mint authority to the user's wallet.
 *
 * Request body:
 *   { owner: string, rawAmount: number }
 *
 * Response:
 *   { signature: string, ata: string, amount: number }
 *
 * The mint authority keypair is loaded from the server filesystem
 * (keys/hive-mint-authority.json) — never exposed to the client.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  Connection,
  PublicKey,
  Keypair,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import {
  getOrCreateAssociatedTokenAccount,
  mintTo,
} from "@solana/spl-token";
import {
  SOLANA_CLUSTER,
  HIVE_MINT_ADDRESS,
  HIVE_DECIMALS,
  MINT_AUTHORITY_KEYPAIR_PATH,
} from "@/config/token";
import fs from "fs";
import path from "path";

// ─── Init (server-side only) ─────────────────────────────────────────
const connection = new Connection(
  SOLANA_CLUSTER === "devnet"
    ? "https://api.devnet.solana.com"
    : "https://api.mainnet-beta.solana.com",
  "confirmed",
);

/** Load the mint authority from the local keypair file. */
function getAuthority(): Keypair {
  try {
    const absPath = path.resolve(process.cwd(), MINT_AUTHORITY_KEYPAIR_PATH);
    const secret = JSON.parse(fs.readFileSync(absPath, "utf-8")) as number[];
    return Keypair.fromSecretKey(Uint8Array.from(secret));
  } catch {
    throw new Error(
      "Mint authority keypair not found. Run `npm run create-token` first.",
    );
  }
}

// ─── Route ────────────────────────────────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const ownerRaw: string = body.owner;
    const rawAmount: number = body.rawAmount;

    // Validate inputs
    if (!ownerRaw || typeof ownerRaw !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'owner' (wallet address)" },
        { status: 400 },
      );
    }
    if (!rawAmount || rawAmount <= 0 || rawAmount > 1_000_000_000) {
      return NextResponse.json(
        { error: "Invalid amount (must be 1 – 1,000,000,000)" },
        { status: 400 },
      );
    }

    let owner: PublicKey;
    try {
      owner = new PublicKey(ownerRaw);
    } catch {
      return NextResponse.json(
        { error: "Invalid Solana public key" },
        { status: 400 },
      );
    }

    const authority = getAuthority();

    // Check authority has enough SOL for fees
    const balance = await connection.getBalance(authority.publicKey);
    const minFee = 0.005 * LAMPORTS_PER_SOL;
    if (balance < minFee) {
      return NextResponse.json(
        {
          error: `Mint authority low on SOL (${(balance / LAMPORTS_PER_SOL).toFixed(4)}). Fund it and try again.`,
        },
        { status: 500 },
      );
    }

    // Convert to smallest unit
    const amount = Math.floor(rawAmount * Math.pow(10, HIVE_DECIMALS));

    // Ensure ATA exists
    const ata = await getOrCreateAssociatedTokenAccount(
      connection,
      authority,
      HIVE_MINT_ADDRESS,
      owner,
    );

    // Mint
    const signature = await mintTo(
      connection,
      authority,
      HIVE_MINT_ADDRESS,
      ata.address,
      authority,
      BigInt(amount),
      [],
      { commitment: "confirmed" },
    );

    return NextResponse.json({
      signature,
      ata: ata.address.toBase58(),
      amount: rawAmount,
    });
  } catch (err: any) {
    console.error("[claim] Error:", err);
    return NextResponse.json(
      {
        error: err?.message ?? "Internal server error",
      },
      { status: 500 },
    );
  }
}
