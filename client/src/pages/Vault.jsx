import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Files,
  Loader2,
  ExternalLink,
  Copy,
  CheckCircle2,
  Upload as UploadIcon,
  Inbox,
} from 'lucide-react';
import { useWeb3Context } from '../contexts/useWeb3Context';
import ImageModal from '../components/ImageModal';
import Pagination from '../components/Pagination';

const API_URL = import.meta.env.VITE_API_URL;
const PAGE_SIZE = 5;

const Vault = () => {
  const { web3State } = useWeb3Context();
  const { selectedAccount, contractInstance } = web3State;
  const [allHashes, setAllHashes] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageImages, setPageImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalIdx, setModalIdx] = useState(null);
  const [copiedCid, setCopiedCid] = useState(null);

  const totalPages = Math.max(1, Math.ceil(allHashes.length / PAGE_SIZE));

  // Fetch the full list of hashes from the contract once per account.
  useEffect(() => {
    const fetchHashes = async () => {
      if (!contractInstance || !selectedAccount) return;
      try {
        setLoading(true);
        const hashes = await contractInstance.viewFiles(selectedAccount);
        setAllHashes(Object.values(hashes));
        setCurrentPage(1);
      } catch (error) {
        console.error(error);
        toast.error('Could not fetch your files');
      } finally {
        setLoading(false);
      }
    };
    fetchHashes();
  }, [contractInstance, selectedAccount]);

  // Fetch the current page of decrypted images.
  useEffect(() => {
    const fetchPage = async () => {
      if (allHashes.length === 0) {
        setPageImages([]);
        return;
      }
      try {
        setLoading(true);
        const url = `${API_URL}/api/getImage?page=${currentPage}&limit=${PAGE_SIZE}`;
        const token = localStorage.getItem('token');
        const res = await axios.post(url, allHashes, {
          headers: { 'x-access-token': token },
        });
        setPageImages(res.data.decryptedImageArr || []);
      } catch (error) {
        console.error(error);
        toast.error('Could not load images');
      } finally {
        setLoading(false);
      }
    };
    fetchPage();
  }, [allHashes, currentPage]);

  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const pageHashes = allHashes.slice(startIdx, startIdx + PAGE_SIZE);

  const cards = pageImages.map((data, i) => ({
    data,
    cid: pageHashes[i],
    index: startIdx + i,
  }));

  const copyCid = async (cid) => {
    await navigator.clipboard.writeText(cid);
    setCopiedCid(cid);
    setTimeout(() => setCopiedCid(null), 1500);
  };

  // Modal navigation within the current page.
  const openModal = (idx) => setModalIdx(idx);
  const closeModal = () => setModalIdx(null);
  const goPrev = () => setModalIdx((i) => Math.max(0, i - 1));
  const goNext = () => setModalIdx((i) => Math.min(cards.length - 1, i + 1));

  return (
    <div className="flex-1 px-6 md:px-10 py-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="font-heading font-bold text-3xl text-primary-a40 mb-2">
              My Files
            </h1>
            <p className="font-body text-surface-a50">
              {allHashes.length === 0
                ? 'Your encrypted vault is empty.'
                : `${allHashes.length} file${allHashes.length === 1 ? '' : 's'} stored on IPFS, anchored to Sepolia.`}
            </p>
          </div>
        </div>

        {/* Loading skeleton */}
        {loading && pageImages.length === 0 && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-surface-tonal-a10 border border-surface-tonal-a20 rounded-2xl p-6 animate-pulse"
              >
                <div className="flex gap-4">
                  <div className="w-48 h-48 bg-surface-tonal-a20 rounded-xl flex-shrink-0" />
                  <div className="flex-1 space-y-3">
                    <div className="h-4 bg-surface-tonal-a20 rounded w-1/3" />
                    <div className="h-3 bg-surface-tonal-a20 rounded w-2/3" />
                    <div className="h-3 bg-surface-tonal-a20 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && allHashes.length === 0 && (
          <div className="bg-surface-tonal-a10 border border-surface-tonal-a20 rounded-2xl p-16 text-center">
            <Inbox className="w-12 h-12 mx-auto mb-4 text-surface-a40" />
            <h3 className="font-heading font-semibold text-lg text-primary-a40 mb-2">
              No files yet
            </h3>
            <p className="font-body text-sm text-surface-a50 mb-6">
              Upload your first encrypted file to get started.
            </p>
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-a0 hover:bg-primary-a10 text-white rounded-xl font-label font-semibold transition-colors"
            >
              <UploadIcon className="w-4 h-4" />
              Upload a file
            </Link>
          </div>
        )}

        {/* File cards */}
        {!loading && cards.length > 0 && (
          <div className="space-y-4">
            {cards.map((card, idx) => (
              <div
                key={card.cid}
                className="bg-surface-tonal-a10 border border-surface-tonal-a20 hover:border-primary-a0/40 rounded-2xl p-5 transition-colors"
              >
                <div className="flex flex-col md:flex-row gap-5">
                  {/* Image */}
                  <button
                    onClick={() => openModal(idx)}
                    className="md:w-56 w-full flex-shrink-0 group"
                  >
                    <img
                      src={`data:image/jpeg;base64,${card.data}`}
                      alt={`File ${card.index + 1}`}
                      className="w-full h-44 md:h-44 object-cover rounded-xl group-hover:opacity-90 transition-opacity cursor-pointer"
                    />
                  </button>

                  {/* Metadata */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Files className="w-4 h-4 text-primary-a30" />
                        <h3 className="font-heading font-semibold text-base text-primary-a40">
                          File #{card.index + 1}
                        </h3>
                      </div>
                      <p className="font-label text-xs text-surface-a40 uppercase tracking-wider mb-1">
                        IPFS CID
                      </p>
                      <p className="font-mono text-xs text-primary-a30 break-all">{card.cid}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4">
                      <button
                        onClick={() => openModal(idx)}
                        className="px-3 py-2 bg-primary-a0 hover:bg-primary-a10 text-white rounded-lg font-label text-xs font-semibold transition-colors"
                      >
                        View Full Size
                      </button>
                      <button
                        onClick={() => copyCid(card.cid)}
                        className="flex items-center gap-1 px-3 py-2 bg-surface-tonal-a20 hover:bg-surface-tonal-a30 text-primary-a40 rounded-lg font-label text-xs transition-colors"
                      >
                        {copiedCid === card.cid ? (
                          <>
                            <CheckCircle2 className="w-3 h-3 text-success-a0" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> Copy CID
                          </>
                        )}
                      </button>
                      <a
                        href={`https://gateway.pinata.cloud/ipfs/${card.cid}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 px-3 py-2 bg-surface-tonal-a20 hover:bg-surface-tonal-a30 text-primary-a40 rounded-lg font-label text-xs transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        IPFS
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Loading overlay during page change */}
        {loading && pageImages.length > 0 && (
          <div className="flex justify-center py-4">
            <Loader2 className="w-6 h-6 text-primary-a30 animate-spin" />
          </div>
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>

      {modalIdx !== null && (
        <ImageModal
          image={cards[modalIdx]}
          onClose={closeModal}
          onPrev={goPrev}
          onNext={goNext}
          hasPrev={modalIdx > 0}
          hasNext={modalIdx < cards.length - 1}
        />
      )}
    </div>
  );
};

export default Vault;
