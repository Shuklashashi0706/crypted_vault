import { ethers } from 'ethers';
import { toast } from 'react-toastify';
import axios from 'axios';
import contractAbi from '../constants/contractAbi.json';

const API_URL = import.meta.env.VITE_API_URL;
const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

// Connect MetaMask, sign auth message, get JWT, build contract instance.
export const connectWallet = async () => {
  try {
    if (!window.ethereum) {
      throw new Error('MetaMask is not installed');
    }

    // Step 1: ask MetaMask for the user's accounts (prompts if not authorized).
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    const selectedAccount = accounts[0];

    // Step 2: build the ethers provider + signer for this user.
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();

    // Step 3: ask user to sign a known message — this proves they own the address.
    const message = 'Welcome to Crypto Vault Website';
    const signature = await signer.signMessage(message);

    // Step 4: hand the signature to our backend, which verifies and issues a JWT.
    const url = `${API_URL}/api/authentication?address=${selectedAccount}`;
    const res = await axios.post(url, { signature });
    localStorage.setItem('token', res.data.token);

    // Step 5: build a contract instance the React state can use to call the chain.
    const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, contractAbi, signer);

    return { contractInstance, selectedAccount };
  } catch (error) {
    toast.error('Wallet connection failed');
    console.error(error);
    return null;
  }
};
