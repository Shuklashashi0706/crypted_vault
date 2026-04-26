import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useWeb3Context } from '../contexts/useWeb3Context';
import { connectWallet } from '../utils/connectWallet';

const Wallet = () => {
  const navigate = useNavigate();
  const { web3State, updateWeb3State } = useWeb3Context();
  const { selectedAccount } = web3State;

  // If wallet already connected (from auto-restore), bounce to /home.
  useEffect(() => {
    if (selectedAccount) navigate('/home');
  }, [selectedAccount, navigate]);

  const handleConnect = async () => {
    const result = await connectWallet();
    if (result) updateWeb3State(result);
  };

  return (
    <div className="min-h-screen bg-surface-a0 flex flex-col items-center justify-center p-8">
      <div className="w-16 h-16 mb-6 rounded-2xl bg-surface-tonal-a10 border border-surface-tonal-a20 flex items-center justify-center">
        <ShieldCheck className="w-8 h-8 text-primary-a30" />
      </div>

      <h1 className="font-heading font-bold text-5xl gradient-text mb-3">
        CryptedVault
      </h1>
      <p className="font-body text-surface-a50 text-center max-w-md mb-8">
        Decentralized encrypted file storage powered by Web3
      </p>

      <button
        onClick={handleConnect}
        className="px-8 py-3 bg-primary-a0 hover:bg-primary-a10 text-white rounded-xl font-label font-semibold transition-colors"
      >
        Connect Wallet
      </button>

      <p className="mt-6 text-surface-a30 font-label text-xs">
        Requires MetaMask on Sepolia testnet
      </p>
    </div>
  );
};

export default Wallet;
