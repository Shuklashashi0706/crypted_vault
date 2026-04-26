import { ShieldCheck } from 'lucide-react';
import ConnectedAccount from './ConnectedAccount';

const Navbar = () => {
  return (
    <nav className="w-full bg-surface-tonal-a0 border-b border-surface-tonal-a20 px-6 py-4">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-primary-a20" />
          <span className="font-heading font-bold text-lg text-primary-a40">
            CryptedVault
          </span>
        </div>
        <ConnectedAccount />
      </div>
    </nav>
  );
};

export default Navbar;
