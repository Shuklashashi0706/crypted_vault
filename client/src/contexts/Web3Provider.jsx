import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { Web3Context } from './createWeb3Context';
import contractAbi from '../constants/contractAbi.json';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

const Web3Provider = ({ children }) => {
  const [web3State, setWeb3State] = useState({
    contractInstance: null,
    selectedAccount: null,
  });

  const updateWeb3State = (newState) => {
    setWeb3State((prev) => ({ ...prev, ...newState }));
  };

  // Auto-restore the connection if MetaMask is already authorized.
  // Uses eth_accounts (no popup) instead of eth_requestAccounts.
  useEffect(() => {
    const restore = async () => {
      if (!window.ethereum) return;
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length === 0) return;

        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const contractInstance = new ethers.Contract(CONTRACT_ADDRESS, contractAbi, signer);

        setWeb3State({ contractInstance, selectedAccount: accounts[0] });
      } catch (error) {
        console.error('Failed to restore wallet connection:', error);
      }
    };

    restore();
  }, []);

  return (
    <Web3Context.Provider value={{ web3State, updateWeb3State }}>
      {children}
    </Web3Context.Provider>
  );
};

export default Web3Provider;
