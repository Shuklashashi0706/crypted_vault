import { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, ExternalLink, Copy, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

const ImageModal = ({ image, onClose, onPrev, onNext, hasPrev, hasNext }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onPrev();
      if (e.key === 'ArrowRight' && hasNext) onNext();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose, onPrev, onNext, hasPrev, hasNext]);

  if (!image) return null;

  const copyCid = async () => {
    await navigator.clipboard.writeText(image.cid);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
      onClick={onClose}
    >
      {/* Close */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-surface-tonal-a10 hover:bg-surface-tonal-a20 text-primary-a40 flex items-center justify-center transition-colors"
        aria-label="Close"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Prev */}
      {hasPrev && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-surface-tonal-a10 hover:bg-surface-tonal-a20 text-primary-a40 flex items-center justify-center transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {/* Next */}
      {hasNext && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-surface-tonal-a10 hover:bg-surface-tonal-a20 text-primary-a40 flex items-center justify-center transition-colors"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}

      {/* Image + metadata */}
      <div
        className="max-w-5xl w-full flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={`data:image/jpeg;base64,${image.data}`}
          alt={`File ${image.index + 1}`}
          className="w-full max-h-[75vh] object-contain rounded-xl"
        />
        <div className="bg-surface-tonal-a10 border border-surface-tonal-a20 rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="font-label text-xs text-surface-a40 uppercase tracking-wider mb-1">
              File #{image.index + 1} · IPFS CID
            </p>
            <p className="font-mono text-xs text-primary-a40 break-all">{image.cid}</p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={copyCid}
              className="flex items-center gap-1 px-3 py-2 bg-surface-tonal-a20 hover:bg-surface-tonal-a30 text-primary-a40 rounded-lg font-label text-xs transition-colors"
            >
              {copied ? (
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
              href={`https://gateway.pinata.cloud/ipfs/${image.cid}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 px-3 py-2 bg-primary-a0 hover:bg-primary-a10 text-white rounded-lg font-label text-xs transition-colors"
            >
              <ExternalLink className="w-3 h-3" /> Open IPFS
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageModal;
