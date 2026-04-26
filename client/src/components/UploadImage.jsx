import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ImageUp } from 'lucide-react';
import { useWeb3Context } from '../contexts/useWeb3Context';

const API_URL = import.meta.env.VITE_API_URL;

const UploadImage = ({ reloadEffect }) => {
  const { web3State } = useWeb3Context();
  const { selectedAccount, contractInstance } = web3State;
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!contractInstance) {
      toast.error('Wallet not connected');
      return;
    }
    try {
      setLoading(true);

      // Step 1: send the file to our backend, which encrypts and pins to IPFS.
      const formData = new FormData();
      formData.append('file', file);
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_URL}/api/uploadImage`, formData, {
        headers: { 'x-access-token': token },
      });
      toast.success('Encrypted and pinned to IPFS');

      // Step 2: anchor the IPFS hash on-chain via MetaMask.
      const tx = await contractInstance.uploadFile(selectedAccount, res.data.ipfsHash);
      await tx.wait();
      toast.success('Anchored on Sepolia');

      setFile(null);
      reloadEffect();
    } catch (error) {
      console.error(error);
      toast.error('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bg-surface-tonal-a10 border border-surface-tonal-a20 rounded-2xl p-6">
      <h2 className="font-heading font-semibold text-lg text-primary-a40 mb-4">
        Upload File
      </h2>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <input
          type="file"
          accept=".jpg,.jpeg,.png"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          disabled={loading}
          className="font-label text-sm text-surface-a50
                     file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0
                     file:bg-surface-tonal-a20 file:text-primary-a40
                     hover:file:bg-surface-tonal-a30 file:font-label file:text-sm
                     file:cursor-pointer"
        />

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="flex items-center gap-2 px-5 py-2 bg-primary-a0 hover:bg-primary-a10 disabled:bg-surface-tonal-a20 disabled:text-surface-a40 disabled:cursor-not-allowed text-white rounded-lg font-label font-semibold transition-colors"
        >
          <ImageUp className="w-4 h-4" />
          {loading ? 'Uploading...' : 'Upload'}
        </button>
      </div>

      {!file && (
        <p className="mt-3 font-label text-xs text-surface-a40">
          Choose a JPG, JPEG or PNG file to encrypt and store.
        </p>
      )}
    </section>
  );
};

export default UploadImage;
