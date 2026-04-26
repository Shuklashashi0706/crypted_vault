import { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { CircleArrowLeft, CircleArrowRight, Loader2 } from 'lucide-react';
import { useWeb3Context } from '../contexts/useWeb3Context';

const API_URL = import.meta.env.VITE_API_URL;
const PAGE_SIZE = 2;

const GetImage = ({ reload }) => {
  const { web3State } = useWeb3Context();
  const { selectedAccount, contractInstance } = web3State;
  const [currentPage, setCurrentPage] = useState(1);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchImages = async () => {
      if (!contractInstance) return;
      try {
        setLoading(true);

        // Step 1: read all IPFS hashes for this user from the contract.
        const ipfsHashes = await contractInstance.viewFiles(selectedAccount);
        const ipfsHashArray = Object.values(ipfsHashes);

        // Step 2: send the hash list to our backend, which fetches and decrypts.
        const url = `${API_URL}/api/getImage?page=${currentPage}&limit=${PAGE_SIZE}`;
        const token = localStorage.getItem('token');
        const res = await axios.post(url, ipfsHashArray, {
          headers: { 'x-access-token': token },
        });

        setImages(res.data.decryptedImageArr || []);
      } catch (error) {
        console.error(error);
        toast.error('Error fetching images');
      } finally {
        setLoading(false);
      }
    };

    fetchImages();
  }, [contractInstance, selectedAccount, currentPage, reload]);

  return (
    <section className="bg-surface-tonal-a10 border border-surface-tonal-a20 rounded-2xl p-6">
      <h2 className="font-heading font-semibold text-lg text-primary-a40 mb-4">
        Your Files
      </h2>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="w-6 h-6 text-primary-a30 animate-spin" />
        </div>
      ) : images.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {images.map((data, idx) => (
            <img
              key={idx}
              src={`data:image/jpeg;base64,${data}`}
              alt={`File ${idx + 1}`}
              className="w-full h-56 object-cover rounded-xl"
            />
          ))}
        </div>
      ) : (
        <p className="text-surface-a40 font-label text-sm text-center py-8">
          No files yet. Upload one above.
        </p>
      )}

      <div className="flex justify-center items-center gap-6 mt-6">
        <button
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1 || loading}
          className="text-primary-a30 hover:text-primary-a50 disabled:text-surface-a30 disabled:cursor-not-allowed transition-colors"
        >
          <CircleArrowLeft className="w-7 h-7" />
        </button>
        <span className="font-heading font-bold text-xl text-primary-a40">
          {currentPage}
        </span>
        <button
          onClick={() => setCurrentPage((p) => p + 1)}
          disabled={loading}
          className="text-primary-a30 hover:text-primary-a50 disabled:text-surface-a30 disabled:cursor-not-allowed transition-colors"
        >
          <CircleArrowRight className="w-7 h-7" />
        </button>
      </div>
    </section>
  );
};

export default GetImage;
