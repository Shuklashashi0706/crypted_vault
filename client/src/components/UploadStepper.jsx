import { CheckCircle2, Circle, Loader2, XCircle } from 'lucide-react';

// stage flow: idle → select → ipfs → sign → mine → done (or error at any step)
const STEPS = [
  {
    id: 'select',
    title: 'File Selected',
    description: 'Your file is ready to be encrypted and stored.',
  },
  {
    id: 'ipfs',
    title: 'Encrypted & Pinned to IPFS',
    description: 'AES-256 encryption with your unique key, then distributed via Pinata.',
  },
  {
    id: 'sign',
    title: 'MetaMask Signature',
    description: 'Confirm the transaction in MetaMask to anchor the hash on-chain.',
  },
  {
    id: 'mine',
    title: 'Confirmed on Sepolia',
    description: 'IPFS hash recorded immutably on the Ethereum testnet.',
  },
];

const stageOrder = ['select', 'ipfs', 'sign', 'mine'];

// 'select' is an instant action (file picker), so it goes straight to done — never "active".
// Only ipfs / sign / mine can be the actively-running step.
const getStepStatus = (stepId, stage, errorAt) => {
  if (errorAt === stepId) return 'error';
  if (stage === 'idle') return 'pending';
  if (stage === 'done') return 'done';
  if (stage === 'select') return stepId === 'select' ? 'done' : 'pending';

  const stepIdx = stageOrder.indexOf(stepId);
  const stageIdx = stageOrder.indexOf(stage);
  if (stepIdx < stageIdx) return 'done';
  if (stepIdx === stageIdx) return 'active';
  return 'pending';
};

const StepIcon = ({ status }) => {
  if (status === 'done') return <CheckCircle2 className="w-5 h-5 text-success-a0" />;
  if (status === 'active') return <Loader2 className="w-5 h-5 text-primary-a30 animate-spin" />;
  if (status === 'error') return <XCircle className="w-5 h-5 text-danger-a10" />;
  return <Circle className="w-5 h-5 text-surface-a30" />;
};

const UploadStepper = ({ stage, errorAt }) => {
  return (
    <div className="bg-surface-tonal-a10 border border-surface-tonal-a20 rounded-2xl p-6">
      <h3 className="font-heading font-semibold text-base text-primary-a40 mb-5">
        Upload Status
      </h3>

      <div className="space-y-4">
        {STEPS.map((step, idx) => {
          const status = getStepStatus(step.id, stage, errorAt);
          const isLast = idx === STEPS.length - 1;
          return (
            <div key={step.id} className="relative flex gap-3">
              {!isLast && (
                <div
                  className={`absolute left-[9px] top-7 bottom-[-12px] w-px ${
                    status === 'done' ? 'bg-success-a0' : 'bg-surface-tonal-a30'
                  }`}
                />
              )}
              <div className="relative z-10 flex-shrink-0 mt-0.5">
                <StepIcon status={status} />
              </div>
              <div className="flex-1 pb-1">
                <div
                  className={`font-label text-sm font-semibold ${
                    status === 'done'
                      ? 'text-success-a10'
                      : status === 'active'
                      ? 'text-primary-a40'
                      : status === 'error'
                      ? 'text-danger-a10'
                      : 'text-surface-a40'
                  }`}
                >
                  {step.title}
                </div>
                <div className="font-body text-xs text-surface-a50 mt-0.5">
                  {step.description}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UploadStepper;
