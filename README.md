# CryptedVault — BMSIT × NFThing Web3 Workshop

A decentralized encrypted file vault dApp. Files are encrypted with AES-256, pinned to IPFS via Pinata, and the resulting content hash is anchored on the Ethereum Sepolia testnet via a Solidity smart contract.

This is the workshop fork — students build the project incrementally across two days.

## Stack

| Layer | Tech |
|---|---|
| Frontend | Vite + React 19 + Tailwind v4, ethers v6, react-toastify |
| Backend | Express 5 + Mongoose, ethers v6, Pinata SDK, AES-256-CBC encryption |
| Smart Contract | Solidity ^0.8.20, deployed to Sepolia via Remix IDE |
| Wallet | MetaMask on Sepolia testnet |

## Workshop branch progression

Each branch is the **starting state** for that session. If you fall behind, `git checkout` to catch up.

| Branch | When | Contains |
|---|---|---|
| `00-starter` | Day 2 Session 1 start | Empty scaffolds — client, server, contracts folders with package.json + configs |
| `01-contract` | Day 2 Session 1 end | + `contracts/Upload.sol` |
| `02-backend-done` | Day 2 Session 2 start | + Full Express backend (auth, encryption, Pinata, MongoDB) |
| `03-frontend-mvp` | Day 2 Session 3 start | + Functional React frontend (single-page MVP) |
| `final_version` | Reveal at end | + Polished UI (sidebar layout, account widget, animated upload stepper, image modal, pagination) |

## Setup (run once at the start of Day 2)

```bash
# Clone the repo
git clone https://github.com/Shuklashashi0706/crypted_vault.git
cd crypted_vault

# Install dependencies (both sides)
cd client && npm install
cd ../server && npm install

# Copy .env templates
cp .env.example .env                  # root → backend (server reads this)
cp client/.env.example client/.env

# Fill in real values:
#   .env: MONGODB_URL, JWT_SECRETKEY, PINATA_JWT
#   client/.env: VITE_CONTRACT_ADDRESS (after you deploy in Session 1)
```

## Running locally

```bash
# Terminal 1 — backend
cd server
npm start              # runs on http://localhost:3000

# Terminal 2 — frontend
cd client
npm run dev            # runs on http://localhost:5173
```

## Architecture

```
                        ┌─ Smart Contract (Sepolia)
   User ─ MetaMask ─┐   │   • Stores IPFS hashes per address
                    │   │
                    ▼   │   ┌─ IPFS (Pinata)
                 Frontend ─►│   • Stores encrypted file blobs
                    │       │
                    ▼       │
                 Backend ───┴─► MongoDB
                              • Stores per-user AES key
                              • Issues JWTs after signature verification
```

See `08_Code_Artifacts/architecture_diagram.md` for the full data flow.

## Key constraints

1. **Contract address must be in `client/.env`** as `VITE_CONTRACT_ADDRESS` after deployment
2. **Pinata uses JWT auth** — get yours from https://app.pinata.cloud/keys
3. **Sepolia ETH** from https://cloud.google.com/application/web3/faucet/ethereum/sepolia (0.05 ETH per Google account per day)
4. **MongoDB Atlas** free-tier cluster works — whitelist your IP in Network Access

## License

Educational use. Forked from https://github.com/kshitijofficial/cryptedVaultYT
