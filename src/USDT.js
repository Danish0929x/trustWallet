import React, { useState, useEffect, useMemo } from 'react';
import { Wallet, ExternalLink, AlertCircle } from 'lucide-react';

function USDT() {
  const [address, setAddress] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');
  const [adapter, setAdapter] = useState(null);
  const [balance, setBalance] = useState(null);

  // Initialize TronWeb and Adapter
  useEffect(() => {
    initializeAdapter();
  }, []);

  const initializeAdapter = async () => {
    try {
      // Check if TronLink is installed (browser extension)
      if (window.tronWeb && window.tronWeb.ready) {
        setAddress(window.tronWeb.defaultAddress.base58);
        fetchBalance(window.tronWeb.defaultAddress.base58);
        return;
      }

      // Listen for TronLink events
      window.addEventListener('message', handleTronMessage);
      
    } catch (err) {
      console.error('Initialization error:', err);
    }
  };

  const handleTronMessage = (e) => {
    if (e.data.message && e.data.message.action === 'setAccount') {
      if (e.data.message.data.address) {
        setAddress(e.data.message.data.address);
        fetchBalance(e.data.message.data.address);
      }
    }
  };

  const fetchBalance = async (addr) => {
    try {
      if (window.tronWeb) {
        const bal = await window.tronWeb.trx.getBalance(addr);
        setBalance((bal / 1000000).toFixed(2)); // Convert from SUN to TRX
      }
    } catch (err) {
      console.error('Balance fetch error:', err);
    }
  };

  const connectWallet = async () => {
    setIsConnecting(true);
    setError('');

    try {
      // Method 1: Check for TronLink Browser Extension
      if (typeof window.tronWeb !== 'undefined') {
        // Request account access
        const res = await window.tronLink.request({ 
          method: 'tron_requestAccounts' 
        });
        
        if (window.tronWeb.defaultAddress.base58) {
          const addr = window.tronWeb.defaultAddress.base58;
          setAddress(addr);
          fetchBalance(addr);
        } else {
          throw new Error('No address found. Please unlock your wallet.');
        }
      } 
      // Method 2: WalletConnect for mobile Trust Wallet
      else {
        setError('Please install TronLink extension or open in Trust Wallet DApp browser');
      }
    } catch (err) {
      console.error('Connection error:', err);
      setError(err.message || 'Failed to connect. Make sure TronLink is installed and unlocked.');
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = async () => {
    setAddress('');
    setBalance(null);
    setError('');
  };

  const formatAddress = (addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const openInTrustWallet = () => {
    const currentUrl = window.location.href;
    const trustWalletUrl = `https://link.trustwallet.com/open_url?url=${encodeURIComponent(currentUrl)}`;
    window.location.href = trustWalletUrl;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-500 via-red-600 to-red-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="bg-red-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
           
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">USDT Wallet</h1>
          <p className="text-gray-600">Tron Network</p>
        </div>

        {/* Connection Status */}
        {!address ? (
          <div className="space-y-4">
            <button
              onClick={connectWallet}
              disabled={isConnecting}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none"
            >
              <Wallet size={24} />
              {isConnecting ? 'Connecting...' : 'Connect Wallet'}
            </button>

            <button
              onClick={openInTrustWallet}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
              </svg>
              Open in Trust Wallet
            </button>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-800 font-medium mb-3 flex items-center gap-2">
                <AlertCircle size={16} />
                Setup Options:
              </p>
              
              <div className="space-y-3">
                <div className="bg-white rounded-lg p-3">
                  <p className="text-xs font-semibold text-gray-700 mb-1">Desktop (Browser Extension):</p>
                  <ol className="text-xs text-gray-600 space-y-1 list-decimal list-inside pl-2">
                    <li>Install TronLink Chrome extension</li>
                    <li>Create/Import wallet</li>
                    <li>Click "Connect Wallet"</li>
                  </ol>
                </div>
                
                <div className="bg-white rounded-lg p-3">
                  <p className="text-xs font-semibold text-gray-700 mb-1">Mobile (Trust Wallet):</p>
                  <ol className="text-xs text-gray-600 space-y-1 list-decimal list-inside pl-2">
                    <li>Install Trust Wallet app</li>
                    <li>Click "Open in Trust Wallet"</li>
                    <li>Browse to this page in Trust Wallet</li>
                    <li>Connect when prompted</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Connected Status */}
            <div className="bg-green-50 border-2 border-green-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <p className="text-sm text-green-700 font-semibold">Connected</p>
                </div>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Tron Mainnet</span>
              </div>
              
              <p className="text-lg font-mono text-gray-800 mb-3 break-all">
                {formatAddress(address)}
              </p>
              
              {balance !== null && (
                <div className="bg-white rounded-lg p-3 border border-green-100">
                  <p className="text-xs text-gray-600 mb-1">Balance</p>
                  <p className="text-2xl font-bold text-gray-800">{balance} TRX</p>
                </div>
              )}
            </div>

            {/* Disconnect Button */}
            <button
              onClick={disconnectWallet}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-xl transition-all duration-200"
            >
              Disconnect
            </button>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="mt-4 bg-red-50 border-2 border-red-200 rounded-xl p-4">
            <p className="text-sm text-red-700 font-medium mb-1 flex items-center gap-2">
              <AlertCircle size={16} />
              Error
            </p>
            <p className="text-xs text-red-600">{error}</p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Secured by TronLink</span>
            <a 
              href="https://www.tronlink.org/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-red-600 hover:text-red-700"
            >
              Get TronLink <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default USDT;