import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { ImageUp, FileImage, X, RotateCcw, ExternalLink } from 'lucide-react';
import { useWeb3Context } from '../contexts/useWeb3Context';
import UploadStepper from '../components/UploadStepper';

const API_URL = import.meta.env.VITE_API_URL;

const Upload = () => {
  const { web3State, refreshBalance } = useWeb3Context();
  const { selectedAccount, contractInstance } = web3State;
  const [file, setFile] = useState(null);
  const [stage, setStage] = useState('idle'); // idle | select | ipfs | sign | mine | done
  const [errorAt, setErrorAt] = useState(null);
  const [resultCid, setResultCid] = useState(null);

  const reset = () => {
    setFile(null);
    setStage('idle');
    setErrorAt(null);
    setResultCid(null);
  };

  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setStage('select');
    setErrorAt(null);
    setResultCid(null);
  };

  const handleUpload = async () => {
    if (!contractInstance) {
      toast.error('Wallet not connected. Please reconnect.');
      return;
    }

    try {
      // Step 2: Encrypt + IPFS (server-side)
      setStage('ipfs');
      const formData = new FormData();
      formData.append('file', file);
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_URL}/api/uploadImage`, formData, {
        headers: { 'x-access-token': token },
      });
      const ipfsHash = res.data.ipfsHash;

      // Step 3: MetaMask signature
      setStage('sign');
      const tx = await contractInstance.uploadFile(selectedAccount, ipfsHash);

      // Step 4: Mining
      setStage('mine');
      await tx.wait();

      setStage('done');
      setResultCid(ipfsHash);
      toast.success('File anchored on-chain');
      refreshBalance();
    } catch (error) {
      console.error(error);
      setErrorAt(['ipfs', 'sign', 'mine'].includes(stage) ? stage : null);
      toast.error(error.shortMessage || error.message || 'Upload failed');
    }
  };

  const isWorking = ['ipfs', 'sign', 'mine'].includes(stage);

  return (
    <div className="flex-1 px-6 md:px-10 py-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-heading font-bold text-3xl text-primary-a40 mb-2">
            Upload File
          </h1>
          <p className="font-body text-surface-a50">
            Encrypt and store your files securely on IPFS, anchored to the Ethereum blockchain.
          </p>
        </div>

        {/* Two-column layout: upload form + stepper */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Upload form */}
          <div className="bg-surface-tonal-a10 border border-surface-tonal-a20 rounded-2xl p-8 flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <FileImage className="w-5 h-5 text-primary-a30" />
              <h2 className="font-heading font-semibold text-lg text-primary-a40">
                Choose a file
              </h2>
            </div>

            {!file ? (
              <label className="w-full cursor-pointer">
                <div className="border-2 border-dashed border-surface-tonal-a30 hover:border-primary-a20 hover:bg-surface-tonal-a0 rounded-xl py-12 px-6 text-center transition-colors">
                  <ImageUp className="w-10 h-10 mx-auto mb-3 text-surface-a40" />
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    onChange={onFileChange}
                    className="hidden"
                    disabled={isWorking}
                  />
                  <p className="font-label text-sm text-primary-a40 font-semibold mb-1">
                    Click to choose a file
                  </p>
                  <p className="font-label text-xs text-surface-a40">
                    JPG, JPEG or PNG only
                  </p>
                </div>
              </label>
            ) : (
              <div className="bg-surface-tonal-a0 border border-surface-tonal-a20 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-3">
                  <FileImage className="w-5 h-5 text-primary-a30 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-label text-sm font-semibold text-primary-a40 truncate">
                      {file.name}
                    </p>
                    <p className="font-label text-xs text-surface-a40">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  {!isWorking && (
                    <button
                      onClick={reset}
                      className="text-surface-a40 hover:text-danger-a10 transition-colors"
                      title="Remove"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {file.type.startsWith('image/') && (
                  <img
                    src={URL.createObjectURL(file)}
                    alt="preview"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                )}
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3">
              {stage === 'done' ? (
                <button
                  onClick={reset}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary-a0 hover:bg-primary-a10 text-white rounded-xl font-label font-semibold transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Upload Another
                </button>
              ) : (
                <button
                  onClick={handleUpload}
                  disabled={!file || isWorking}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary-a0 hover:bg-primary-a10 disabled:bg-surface-tonal-a20 disabled:text-surface-a40 disabled:cursor-not-allowed text-white rounded-xl font-label font-semibold transition-colors"
                >
                  <ImageUp className="w-4 h-4" />
                  {isWorking ? 'Processing...' : 'Upload to Vault'}
                </button>
              )}
            </div>

            {/* Result */}
            {resultCid && (
              <div className="bg-success-a0/10 border border-success-a0/30 rounded-xl p-4">
                <p className="font-label text-xs font-semibold text-success-a10 mb-1 uppercase tracking-wider">
                  Success
                </p>
                <p className="font-body text-xs text-surface-a50 mb-2">
                  Stored at IPFS CID:
                </p>
                <p className="font-mono text-xs text-primary-a40 break-all mb-3">{resultCid}</p>
                <a
                  href={`https://gateway.pinata.cloud/ipfs/${resultCid}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-label text-primary-a30 hover:text-primary-a50"
                >
                  View on Pinata Gateway <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>

          {/* Right: Stepper */}
          <UploadStepper stage={stage} errorAt={errorAt} />
        </div>
      </div>
    </div>
  );
};

export default Upload;
