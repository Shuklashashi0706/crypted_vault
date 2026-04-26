import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

// ─────────────────────────────────────────────────────────────────────
// 00-starter: This is the scaffolding starting point.
// The actual app is built progressively across Day 2 sessions.
// You'll write the React components in Day 2 Session 3.
// ─────────────────────────────────────────────────────────────────────

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <div className="min-h-screen bg-surface-a0 text-primary-a40 flex flex-col items-center justify-center p-8">
      <h1 className="font-heading font-bold text-4xl mb-4 gradient-text">
        CryptedVault
      </h1>
      <p className="font-body text-surface-a50 text-center max-w-md">
        Scaffolding ready. The dApp will be built progressively across
        Day 2 Sessions 2 &amp; 3.
      </p>
      <p className="font-label text-surface-a40 text-xs mt-4">
        Branch: 00-starter
      </p>
    </div>
  </React.StrictMode>
);
