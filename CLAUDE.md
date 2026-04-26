# CryptedVault — BMSIT × NFThing Web3 Workshop Fork

> Project-level context for any Claude session that opens in this folder.
> Read this before doing anything else here.

---

## What this repo is

This is the **canonical workshop fork** of the CryptedVault project — a decentralized encrypted file vault DApp.

It is the spine of a **two-day Web3 workshop** Kushal (NFThing) is delivering at **BMSIT Bengaluru** for CS/IT students. The workshop teaches Web3 from first principles by progressively building this exact codebase, branch by branch, over six teaching blocks.

Upstream reference: `https://github.com/kshitijofficial/cryptedVaultYT`
Workshop fork (to be created): owned by Kushal — public — students fork it.

---

## Workshop snapshot

| | |
|---|---|
| **Audience** | BMSIT CS/IT students. Web3 beginners. Frontend + backend basics ARE prerequisite. |
| **Schedule** | 2 full days, 9:00 AM – 4:00 PM. 6 teaching blocks. ~720 min total. |
| **Stack — frontend** | Vite + React 18 + Tailwind, **ethers v6**, axios, react-hot-toast, react-router |
| **Stack — backend**  | Express 4 + Mongoose, **ethers v5** (signature verify), @pinata/sdk, jsonwebtoken, multer, AES-256-CBC via Node `crypto` |
| **Stack — contracts**| Solidity in **Remix IDE**, deployed to **Sepolia testnet** |
| **Wallet** | MetaMask + Sepolia, funded from Google Cloud Sepolia faucet |
| **Outcome** | Every student walks out with a deployed DApp + an NFThing post |

⚠️ **Critical version split:** frontend uses `ethers v6` syntax (`new ethers.BrowserProvider`, `provider.getSigner()`), backend uses `ethers v5` syntax (`ethers.utils.verifyMessage`). Do not conflate when editing.

---

## Where the rest of the workshop lives

All slides, runbooks, handouts, and planning artifacts are in the sibling folder:

```
C:\Users\nfthing\Desktop\BMSIT_PRESENTATION\
├── 01_Schedule_Overview/             ← master schedule deck
├── 02_Day1_Session1_Web3_Foundations/ ← Block 1 deck (DONE)
├── 03_Day1_Session2_Smart_Contracts_Theory/
├── 04_Day1_Session3_Solidity_Deploy/
├── 05_Day2_Session1_Solidity_HandsOn/
├── 06_Day2_Session2_Backend/
├── 07_Day2_Session3_Frontend_Deploy_QA/
├── 08_Code_Artifacts/                ← starter snippets, ABIs
├── 09_Handouts_For_Students/         ← prerequisite doc + email template
└── 10_Instructor_Runbooks/           ← speaker scripts (Block 1 DONE)
```

If a session lands here and the user asks about slides/runbooks, point them to that folder first.

---

## Branch strategy

This repo uses **branches-per-block-checkpoint** so students can `git checkout` to catch up if they fall behind during the workshop.

| Branch | At end of | What it contains |
|---|---|---|
| `00-starter` | Block 2 | Empty scaffold: `client/`, `server/`, `contracts/` directory structure. `.env.example`. README. No implementation. |
| `01-contract-basic` | Block 3 | `contracts/Upload.sol` — basic version (mapping, uploadFile, viewFiles). Heavily commented. |
| `02-contract-extended` | Block 4 | Same contract extended — events, owner modifier, additional require statements. |
| `03-backend-done` | Block 5 | Full `server/` — Express, JWT signature auth, AES encryption, Pinata, MongoDB. Postman-testable end-to-end. |
| `04-frontend-integrated` | Block 6 (mid) | Full `client/` — Vite + React + ethers v6 wired to backend + contract. UI works end-to-end on local. |
| `main` (= `05-final`) | Workshop complete | Polished, env hardened, README finalized, deployable to Vercel/Render. |

**Rule:** branches advance forward only; students pull, don't merge.

See `docs/WORKSHOP_BRANCH_PLAN.md` for per-branch file lists and "what students learn" notes.

---

## Comment density rules

Two tiers (see `docs/COMMENT_GUIDE.md`):

- **Heavy** comments on Web3-specific code: `Upload.sol`, `connectWallet.js`, `authController.js`, `encryption.js`. Comment every non-trivial line — explain *why*, not just *what*.
- **Light** comments on standard web-stack code: Express routes, Mongo models, vanilla React. One docstring per file/function. No line-by-line.

Use **session markers** in modified files when introducing changes between branches:
```js
// === SESSION 5 — JWT signature auth flow ===
// Backend verifies the signed "Welcome to Crypto Vault" message.
// If the recovered address matches the claimed address, issue a JWT.
```

Students can `grep -r "SESSION 5"` to find all changes in that block.

---

## Live-code vs branch-checkout strategy

| Block | Mode | Why |
|---|---|---|
| Block 3 (Solidity basics) | **Type live in Remix** | Solidity syntax is short; typing builds muscle memory. |
| Block 4 (Solidity extend) | **Type live in Remix** | Same reasoning. |
| Block 5 (Backend) | **Checkout `03-backend-done` and walk through** | 135 min isn't enough to type Express + AES + Pinata from scratch. |
| Block 6 (Frontend) | **Checkout `04-frontend-integrated`; students implement 1–2 functions live** | Walk most of it; let them type `connectWallet` and one form handler. |

The speaker runbook for each block should include `git checkout <branch>` cues at the right moments.

---

## Important constraints / known issues to fix vs. upstream

1. Contract address is **hardcoded** in `client/src/utils/connectWallet.js` — must be moved to a Vite env var (`VITE_CONTRACT_ADDRESS`) before students fork.
2. Backend CORS is wide-open (`app.use(cors())` with no config) — fine for workshop, mention as "what you'd lock down in prod".
3. Backend stores per-user AES encryption key in MongoDB — pedagogically interesting compromise (point this out: "this defeats some of the trustless promise — how would we do better with client-side encryption?").
4. `authController.js` has a variable shadowing bug: `const address = recoveredAddress.toLowerCase()` shadows `req.query.address`. Functionally OK, but use as a teaching moment.
5. `authenticateToken` returns `500` on missing token — should be `401`. Same — teaching moment for HTTP status hygiene.

---

## When a session opens in this folder, you are likely…

1. Setting up workshop branches (creating, populating, pushing to GitHub)
2. Writing student-friendly comments in code
3. Drafting the per-block walkthrough that the instructor reads as code is shown
4. Fixing one of the upstream issues listed above before workshop day
5. Updating the student-facing README (currently the upstream one — needs a workshop variant)
6. Building or updating slide decks in `BMSIT_PRESENTATION/`
7. Customizing the deployed contract address per redeployment

If unsure what the user wants, ask before editing — the project is in a sensitive "pre-workshop" state.

---

## Open decisions (resolve before workshop day)

- **GitHub URL:** Kushal will share with students — needs to be created, pushed, made public.
- **Per-student deployments:** Are we hosting individual backend instances, or one shared demo? (Render free-tier limits.)
- **Hardhat:** Stick with Remix-only? Or add a Hardhat config for students who want to keep building post-workshop?
- **Contract redeploy:** Workshop will deploy a fresh contract during Block 3. The address goes into `.env` then. Reference deployment at `0x53739B9302192a91979b99b2E645B3a42d941318` is upstream's — workshop will use its own.

---

## Quick conventions

- **Solidity files:** `contracts/*.sol`, license `SPDX-License-Identifier: GPL-3.0`, pragma `^0.8.0`.
- **Backend env keys:** `MONGODB_URL`, `PORT`, `JWT_SECRETKEY`, `PINATA_APIKEY`, `PINATA_SECRETKEY`.
- **Frontend env keys:** `VITE_API_URL`, `VITE_CONTRACT_ADDRESS`, `VITE_RPC_URL` (none of these exist yet — need to add).
- **Default ports:** server `3000`, client (Vite default) `5173`.
- **Deploy targets:** Vercel (frontend), Render or Railway (backend).
