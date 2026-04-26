import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWeb3Context } from '../contexts/useWeb3Context';
import Navbar from '../components/Navbar';
import UploadImage from '../components/UploadImage';
import GetImage from '../components/GetImage';

const Home = () => {
  const navigate = useNavigate();
  const { web3State } = useWeb3Context();
  const { selectedAccount } = web3State;
  const [reload, setReload] = useState(false);

  // If user lands here without a wallet (e.g., direct URL), bounce to connect.
  // Small delay to let auto-restore complete first.
  useEffect(() => {
    const t = setTimeout(() => {
      if (!selectedAccount) navigate('/');
    }, 600);
    return () => clearTimeout(t);
  }, [selectedAccount, navigate]);

  const reloadEffect = () => setReload((v) => !v);

  return (
    <div className="min-h-screen bg-surface-a0 flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 space-y-10">
        <UploadImage reloadEffect={reloadEffect} />
        <GetImage reload={reload} />
      </main>
    </div>
  );
};

export default Home;
