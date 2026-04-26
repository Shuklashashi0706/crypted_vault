import { Wallet } from 'lucide-react';
import { useWeb3Context } from '../contexts/useWeb3Context';

const ConnectedAccount = () => {
  const { web3State } = useWeb3Context();
  const { selectedAccount } = web3State;

  if (!selectedAccount) return null;

  const truncated = `${selectedAccount.slice(0, 6)}...${selectedAccount.slice(-4)}`;

  return (
    <div className="flex items-center gap-2 bg-surface-tonal-a10 border border-surface-tonal-a20 rounded-lg px-3 py-2">
      <Wallet className="w-4 h-4 text-primary-a30" />
      <span className="font-label text-sm text-primary-a40">{truncated}</span>
    </div>
  );
};

export default ConnectedAccount;
