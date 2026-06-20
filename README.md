# 🐝 Crypto Hive Miner

> **A full-stack Play-to-Earn tap-to-earn + idle miner game built on Solana.**
>
> Harvest $HIVE tokens, upgrade your mining colony, collect NFT Rigs, stake for rewards,
> and compete on the leaderboard — all with real SPL token ownership on devnet.

---

## ✨ Features

### Core Gameplay
- **Tap-to-Earn** — Click or tap the central hive to harvest $HIVE. Particle bursts, crit hits, and satisfying audio feedback.
- **Idle / Offline Earnings** — Passive $HIVE generation continues while away (capped at 2 hours).
- **Upgrade Shop** — 5 upgradable items that boost click power, passive income, and global multipliers.

### NFT Mining Rigs 🛠️
- **4 Rarity Tiers** — Common, Rare, Epic, Legendary — each with unique bonuses and visual styling.
- **Mint Rigs** — Spend $HIVE to mint NFT Rigs with Metaplex-ready metadata structure.
- **Equip & Upgrade** — Equip up to 3 rigs simultaneously. Each level adds +15% to base stats.
- **Bonuses** — Passive $HIVE/s, tap multiplier, critical hit chance, and critical multiplier.

### Staking & Token Sinks 🏦
- **3 Staking Pools** — Flex (7d, 5% APY), Growth (30d, 15% APY), Whale (90d, 40% APY).
- **Partial Staking Bonus** — 20% of staked HIVE contributes to passive earnings while locked.
- **Token Sinks** — Minting and upgrading NFTs burns 15–35% of costs, creating deflationary pressure.
- **Early Exit** — Unstake before lock period ends with 50% reward penalty.

### On-Chain $HIVE Token 💰
- **Real SPL Token** — Create and mint a genuine SPL token on Solana devnet.
- **Wallet Integration** — Connect Phantom or Solflare to see your on-chain balance.
- **One-Click Claim** — Mint your in-game earnings as real SPL tokens via the server-side `/api/claim` endpoint.
- **Transaction Explorer** — Every claim generates a Solscan link to view the on-chain transaction.

### Leaderboard & Social 🏆
- **Global Leaderboard** — Top 100 players ranked by "Hive Power" (earnings + staked value + NFT score).
- **Player Profile** — Personal stats, wallet info, owned NFTs, and staking positions.
- **Daily Streaks** — Consecutive login rewards with bonus HIVE at milestones (3, 7, 14, 30 days).
- **Referral System** — Generate a shareable referral link; both parties get bonus HIVE.
- **Achievements** — 14 achievements across tapping, upgrading, NFTs, staking, and streaks.

### Marketplace (Stub) 🛒
- Browse and purchase NFT Rigs from simulated listings.
- Full buying flow with loading states and toast notifications.

### Visual & UX
- **Dark & Light Mode** — Cyber/mining dark theme and clean mining light theme, both fully implemented.
- **Fully Responsive** — Optimized for mobile (bottom-sheet upgrades, touch events) and desktop.
- **Particle Effects** — Burst particles on taps, confetti on claims/mints/stakes.
- **Sound Effects** — Procedural Web Audio API tones for taps, upgrades, claims, and success events.
- **Animations** — Hive pulse glow, floating hex SVG, smooth transitions, rarity glow effects.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router) + TypeScript |
| **Styling** | Tailwind CSS v4 (custom dark/light theme) |
| **State** | Zustand + localStorage persistence |
| **Wallet** | Phantom / Solflare via `@solana/wallet-adapter` |
| **Blockchain** | Solana devnet |
| **Token** | SPL Token (`@solana/spl-token`) |
| **NFT Ready** | Metaplex metadata structure |
| **Notifications** | sonner |
| **Audio** | Web Audio API (procedural tones) |
| **Deployment** | Vercel-ready |

---

## Getting Started

### 1. Install

```bash
git clone https://github.com/buildveloper/crypto-hive-miner.git
cd crypto-hive-miner
npm install
```

### 2. Create the $HIVE Token (One-Time)

```bash
npm run create-token
```

This generates a mint authority keypair, creates the SPL Token on devnet,
mints 1M HIVE to the authority, and prints the mint address.

> **If the devnet airdrop fails**, fund the printed address from:
> https://faucet.solana.com

The mint address is already configured in `src/config/token.ts`.

### 3. Run

```bash
npm run dev        # → http://localhost:3000
```

### 4. Play

1. **Tap the hive** to earn $HIVE
2. **Buy upgrades** to boost earnings
3. **Connect your wallet** (Phantom/Solflare)
4. **Mint NFT Rigs** for permanent bonuses
5. **Stake $HIVE** for passive APY
6. **Claim** your earnings as real SPL tokens

---

## Project Structure

```
crypto-hive-miner/
├── scripts/
│   └── create-token.ts          # One-time SPL token creation
├── keys/                         # Mint authority keypair (gitignored)
├── src/
│   ├── app/
│   │   ├── api/claim/route.ts   # Server-side $HIVE minting endpoint
│   │   ├── globals.css           # Theme, animations, reset
│   │   ├── layout.tsx            # Root layout with providers
│   │   └── page.tsx              # Main game page with tab routing
│   ├── components/
│   │   ├── TabNav.tsx            # 5-tab navigation
│   │   ├── Navbar.tsx            # Top bar: logo, HIVE balance, theme toggle, wallet
│   │   ├── TapArea.tsx           # Central hive with particles & animations
│   │   ├── ResourceCounter.tsx   # In-game HIVE + stats display
│   │   ├── UpgradePanel.tsx      # Desktop upgrade shop
│   │   ├── MobileUpgradeSheet.tsx # Bottom-sheet upgrades (mobile)
│   │   ├── ClaimButton.tsx       # On-chain $HIVE claim with Solscan links
│   │   ├── OnChainBalance.tsx    # Wallet's on-chain HIVE balance
│   │   ├── WalletPanel.tsx       # Connect/disconnect, SOL balance, dropdown
│   │   ├── WalletProvider.tsx    # Solana adapter providers
│   │   ├── Providers.tsx         # Client providers (wallet, theme, toaster)
│   │   ├── NFTRigsPanel.tsx      # NFT inventory, mint, equip, upgrade
│   │   ├── StakingDashboard.tsx  # Stake pools, positions, rewards
│   │   ├── LeaderboardPanel.tsx  # Top 100 global leaderboard
│   │   ├── ProfilePanel.tsx      # Profile, achievements, daily streak, referrals
│   │   ├── MarketplaceStub.tsx   # Mock NFT marketplace
│   │   ├── IdleEarnings.tsx      # Offline earnings notification
│   │   ├── Confetti.tsx          # Confetti burst hook
│   │   └── SoundManager.tsx      # Web Audio API sound effects
│   ├── config/
│   │   ├── token.ts              # $HIVE mint address, decimals, constants
│   │   ├── nfts.ts               # NFT rarity configs + rig templates
│   │   ├── staking.ts            # Staking pool configurations
│   │   └── achievements.ts       # Achievement definitions + streak rewards
│   ├── store/
│   │   ├── gameStore.ts          # Zustand: all game state + actions
│   │   └── themeStore.ts         # Dark/light theme + localStorage
│   ├── types/
│   │   ├── game.ts               # Core game types
│   │   ├── nfts.ts               # NFT types
│   │   ├── staking.ts            # Staking types
│   │   └── achievements.ts       # Achievement, streak, referral types
│   └── utils/
│       └── solana.ts             # Client-safe: balance, SOL check, explorer URL
├── .env.example                  # Environment variables template
├── vercel.json                   # Vercel deployment config
└── README.md                     # This file
```

---

## Deployment

### Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbuildveloper%2Fcrypto-hive-miner)

1. Push to GitHub
2. Import into Vercel
3. Set `NEXT_PUBLIC_SOLANA_CLUSTER=devnet` in environment variables
4. Deploy

> **Note:** The `/api/claim` endpoint needs the mint authority keypair on the server.
> For Vercel, store the keypair contents in an environment variable and write it
> to `keys/hive-mint-authority.json` at build/start time, or use a serverless
>-compatible key management solution.

### Manual Build

```bash
npm run build
npm start
```

---

## Solana Configuration

| Parameter | Value |
|---|---|
| Cluster | devnet (default) |
| Token Standard | SPL Token (Fungible) |
| Decimals | 9 |
| Mint Address | `6eHYnXeYFidaynUaCvfrKfbVCmmRTp7cHMxDvbvJf5jL` |
| RPC URL | `https://api.devnet.solana.com` |

To switch to mainnet, update `src/config/token.ts`:
```ts
export const SOLANA_CLUSTER = "mainnet-beta";
```

---

## Roadmap

- [x] Core tap-to-earn loop
- [x] Upgrade shop (5 items)
- [x] Idle / offline earnings
- [x] Particle effects & animations
- [x] Dark + light mode
- [x] Mobile responsive
- [x] Wallet connection (Phantom, Solflare)
- [x] $HIVE SPL token + on-chain claiming
- [x] NFT Rigs (4 rarities, equip, upgrade)
- [x] Staking (3 pools, APY, token sinks)
- [x] Leaderboard (top 100, Hive Power)
- [x] Player profile + achievements
- [x] Daily streaks + referral system
- [x] Marketplace stub
- [x] Sound effects + confetti
- [ ] Mainnet token launch
- [ ] Real NFT metadata (Arweave/IPFS)
- [ ] Mobile app (React Native wrapper)
- [ ] Multiplayer events & competitions

---

## License

MIT — build freely, fork proudly.

---

<p align="center">
  <sub>Built with ❤️ for the Solana ecosystem</sub>
</p>
