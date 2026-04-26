// SPDX-License-Identifier: GPL-3.0
// ─────────────────────────────────────────────────────────────────────
// Upload.sol — The CryptedVault smart contract
//
// PURPOSE:
//   Anchor each user's IPFS file hashes on-chain. The contract acts
//   as a per-user, append-only registry of CIDs (content hashes)
//   that point to their encrypted files on IPFS.
//
// CONCEPTS USED (all from solidity_practice):
//   • mapping(address => string[])  — see 05_Mappings.sol
//   • modifier with require()        — see 08_Inheritance.sol
//   • external + view functions      — see 03_Visibility.sol + 04_Mutability.sol
//
// WHY ON-CHAIN AT ALL?
//   • Trustless ownership: no centralized DB can fake who owns which file
//   • Censorship-resistant: as long as IPFS has the blob, the hash on-chain
//     proves the user uploaded it
//   • Verifiable history: anyone can audit the upload trail via Etherscan
//
// WHY NOT STORE THE FILE ITSELF ON-CHAIN?
//   • Way too expensive — storing 1 MB on Ethereum costs thousands of dollars
//   • Solution: store ONLY the IPFS hash (60-ish bytes) on-chain.
//     The actual encrypted file lives on IPFS.
// ─────────────────────────────────────────────────────────────────────

pragma solidity >=0.8.0 <0.9.0;

contract Upload {
    // Each address has its own list of IPFS CIDs.
    // `private` because the auto-getter for an array only returns one
    // element at a time — we expose `viewFiles` instead which returns
    // the whole array.
    mapping(address => string[]) private userFiles;

    // ACCESS CONTROL MODIFIER
    // ──────────────────────────────────────────────────────────────
    // Reusable check that prevents anyone except `_user` from calling
    // a function. The `_;` is where the wrapped function body runs.
    modifier onlyOwnerAccess(address _user) {
        require(msg.sender == _user, "You are not authorized");
        _;
    }

    // Append a new IPFS hash to this user's list.
    // `external` because it's only called from outside (frontend via MetaMask).
    // No access control here intentionally — the backend just relays the
    // hash for the authenticated user. In a more strict design, you'd add
    // `onlyOwnerAccess(_user)` here too.
    function uploadFile(address _user, string memory _ipfsHash) external {
        userFiles[_user].push(_ipfsHash);
    }

    // Read all IPFS hashes for a user.
    // `view` = read-only, free if called externally (no transaction).
    // `onlyOwnerAccess` ensures only the user can list their own files.
    function viewFiles(address _user)
        external
        view
        onlyOwnerAccess(_user)
        returns (string[] memory)
    {
        return userFiles[_user];
    }
}

// ─────────────────────────────────────────────────────────────────────
// DEPLOYMENT (do this in Day 2 Session 1):
//   1. Open https://remix.ethereum.org
//   2. New file → paste this contract
//   3. Solidity Compiler tab → Compile (any 0.8.x version)
//   4. Deploy & Run tab:
//        Environment → "Injected Provider - MetaMask"
//        (MetaMask must be on Sepolia testnet)
//   5. Click "Deploy" → confirm in MetaMask → wait for confirmation
//   6. Copy the deployed contract address
//   7. Paste into client/.env as VITE_CONTRACT_ADDRESS
//
// VERIFY ON ETHERSCAN:
//   https://sepolia.etherscan.io/address/<your_contract_address>
//
// CHALLENGE — see if you can extend this with:
//   • An event emitted on every uploadFile (use 07_Events.sol pattern)
//   • A `deleteFile(uint index)` function (with access control)
//   • A `transferOwnership` flow (give a file's CID to another address)
// ─────────────────────────────────────────────────────────────────────
