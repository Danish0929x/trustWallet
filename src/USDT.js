import React, { useState, useEffect } from 'react';
import { Wallet } from 'lucide-react';

function USDT() {
  const [address, setAddress] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    checkIfWalletConnected();
  }, []);

  const checkIfWalletConnected = async () => {
    try {
      if (window.tronWeb && window.tronWeb.defaultAddress.base58) {
        setAddress(window.tronWeb.defaultAddress.base58);
      }
    } catch (err) {
      console.log('Wallet not connected');
    }
  };

  const connectWallet = async () => {
    setIsConnecting(true);
    setError('');

    try {
      // Check if TronLink/Trust Wallet is installed
      if (typeof window.tronWeb === 'undefined') {
        setError('Please install Trust Wallet or TronLink extension');
        setIsConnecting(false);
        return;
      }

      // Request account access
      const res = await window.tronWeb.request({ 
        method: 'tron_requestAccounts' 
      });

      if (window.tronWeb.defaultAddress.base58) {
        setAddress(window.tronWeb.defaultAddress.base58);
      } else {
        setError('Failed to connect wallet');
      }
    } catch (err) {
      setError(err.message || 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setAddress('');
    setError('');
  };

  const formatAddress = (addr) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-500 via-red-600 to-red-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">USDT</h1>
          <p className="text-gray-600">Tron Network</p>
        </div>

        {!address ? (
          <button
            onClick={connectWallet}
            disabled={isConnecting}
            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <Wallet size={24} />
            {isConnecting ? 'Connecting...' : 'Connect Trust Wallet'}
          </button>
        ) : (
          <div className="space-y-4">
            <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
              <p className="text-sm text-green-700 font-medium mb-2">Connected</p>
              <p className="text-lg font-mono text-gray-800 break-all">
                {formatAddress(address)}
              </p>
              <p className="text-xs text-gray-500 mt-2">Tron Network</p>
            </div>
            <button
              onClick={disconnectWallet}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-xl transition-all duration-200"
            >
              Disconnect
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-50 border-2 border-red-200 rounded-xl p-4">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Make sure Trust Wallet or TronLink is installed</p>
        </div>
      </div>
    </div>
  );
}

export default USDT;