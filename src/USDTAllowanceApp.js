import React, { useState, useEffect } from "react";

const TronWalletConnect = () => {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState("");
  const [walletConnectUri, setWalletConnectUri] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);

  // Check if running in Trust Wallet DApp browser
  const isTrustWalletBrowser = () => {
    return window.ethereum && window.ethereum.isTrust;
  };

  // Check if TronLink is available
  const isTronLink = () => {
    return (
      typeof window.tronWeb !== "undefined" ||
      typeof window.tronLink !== "undefined"
    );
  };

  useEffect(() => {
    checkWalletConnection();
  }, []);

  const checkWalletConnection = async () => {
    // For Trust Wallet DApp Browser with TRON
    if (window.tronWeb && window.tronWeb.ready) {
      const addr = window.tronWeb.defaultAddress.base58;
      if (addr) {
        setAccount(addr);
        await getTronBalance(addr);
      }
    }

    // For Trust Wallet DApp Browser with Ethereum
    if (isTrustWalletBrowser()) {
      try {
        const accounts = await window.ethereum.request({
          method: "eth_accounts",
        });
        if (accounts.length > 0) {
          setAccount(accounts[0]);
          await getEthBalance(accounts[0]);
        }
      } catch (err) {
        console.error("Error:", err);
      }
    }
  };

  const connectTronWallet = async () => {
    setError("");
    setIsConnecting(true);

    try {
      // Method 1: TronLink (Desktop/Extension)
      if (window.tronLink) {
        const res = await window.tronLink.request({
          method: "tron_requestAccounts",
        });

        if (res.code === 200) {
          await new Promise((resolve) => setTimeout(resolve, 1000));

          if (window.tronWeb && window.tronWeb.ready) {
            const addr = window.tronWeb.defaultAddress.base58;
            setAccount(addr);
            await getTronBalance(addr);
          }
        }
      }
      // Method 2: Trust Wallet DApp Browser
      else if (window.tronWeb) {
        const addr = window.tronWeb.defaultAddress.base58;
        if (addr) {
          setAccount(addr);
          await getTronBalance(addr);
        } else {
          setError("Please open this page in Trust Wallet DApp browser");
        }
      }
      // Method 3: WalletConnect (for mobile connection from desktop)
      else {
        setError(
          "Please open in Trust Wallet DApp browser or install TronLink"
        );
        // Generate WalletConnect URI for QR code
        generateWalletConnectUri();
      }
    } catch (err) {
      console.error("Error connecting:", err);
      setError("Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  };

  const connectEthWallet = async () => {
    setError("");
    setIsConnecting(true);

    try {
      if (!window.ethereum) {
        setError("Please open in Trust Wallet DApp browser");
        setIsConnecting(false);
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (accounts.length > 0) {
        setAccount(accounts[0]);
        await getEthBalance(accounts[0]);
      }
    } catch (err) {
      console.error("Error:", err);
      if (err.code === 4001) {
        setError("Connection rejected");
      } else {
        setError("Failed to connect");
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const getTronBalance = async (address) => {
    try {
      if (!window.tronWeb) return;

      const balance = await window.tronWeb.trx.getBalance(address);
      setBalance((balance / 1000000).toFixed(6) + " TRX");
    } catch (err) {
      console.error("Error getting balance:", err);
    }
  };

  const getEthBalance = async (address) => {
    try {
      const bal = await window.ethereum.request({
        method: "eth_getBalance",
        params: [address, "latest"],
      });

      const ethBalance = parseInt(bal, 16) / 1e18;
      setBalance(ethBalance.toFixed(6) + " ETH");
    } catch (err) {
      console.error("Error getting balance:", err);
    }
  };

  const sendTronTransaction = async () => {
    try {
      if (!window.tronWeb) {
        setError("TronWeb not available");
        return;
      }

      const toAddress = "TRecipientAddress"; // Replace
      const amount = 1; // TRX

      const tx = await window.tronWeb.trx.sendTransaction(
        toAddress,
        amount * 1000000
      );

      console.log("Transaction:", tx);
      alert("Transaction sent!");
    } catch (err) {
      console.error("Error:", err);
      setError("Transaction failed");
    }
  };

  const signTronMessage = async () => {
    try {
      if (!window.tronWeb) {
        setError("TronWeb not available");
        return;
      }

      const message = "Sign this message";
      const signature = await window.tronWeb.trx.sign(
        window.tronWeb.toHex(message)
      );

      console.log("Signature:", signature);
      alert("Message signed!");
    } catch (err) {
      console.error("Error:", err);
      setError("Signing failed");
    }
  };

  const generateWalletConnectUri = () => {
    // For WalletConnect integration, you would typically use @walletconnect/web3-provider
    // This is a placeholder to show the concept
    const uri = "wc:example-uri-would-go-here";
    setWalletConnectUri(uri);
  };

  const openInTrustWallet = () => {
    const currentUrl = window.location.href;
    const trustWalletUrl = `https://link.trustwallet.com/open_url?coin_id=195&url=${encodeURIComponent(
      currentUrl
    )}`;
    window.location.href = trustWalletUrl;
  };

  const disconnectWallet = () => {
    setAccount(null);
    setBalance(null);
    setError("");
  };

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
      <h1>Trust Wallet - TRON Connection</h1>

      {error && (
        <div
          style={{
            color: "red",
            marginBottom: "10px",
            padding: "10px",
            background: "#fee",
            borderRadius: "5px",
          }}
        >
          {error}
        </div>
      )}

      {!account ? (
        <div>
          <h3>Connection Methods:</h3>

          <div style={{ marginBottom: "15px" }}>
            <button
              onClick={connectTronWallet}
              disabled={isConnecting}
              style={{ marginRight: "10px" }}
            >
              {isConnecting ? "Connecting..." : "Connect TRON Wallet"}
            </button>

            <button onClick={connectEthWallet} disabled={isConnecting}>
              Connect Ethereum Wallet
            </button>
          </div>

          <div
            style={{
              padding: "15px",
              background: "#f0f8ff",
              borderRadius: "5px",
              marginTop: "20px",
            }}
          >
            <h4>For Trust Wallet Mobile:</h4>
            <ol style={{ fontSize: "14px", lineHeight: "1.6" }}>
              <li>Open Trust Wallet app</li>
              <li>Tap "Browser" tab at bottom</li>
              <li>Navigate to your DApp URL</li>
              <li>Click "Connect" button above</li>
            </ol>

            <button onClick={openInTrustWallet} style={{ marginTop: "10px" }}>
              Open in Trust Wallet
            </button>
          </div>

          {walletConnectUri && (
            <div style={{ marginTop: "20px" }}>
              <h4>Or scan QR code with Trust Wallet:</h4>
              <p style={{ fontSize: "12px" }}>URI: {walletConnectUri}</p>
            </div>
          )}
        </div>
      ) : (
        <div>
          <h2>✓ Connected</h2>
          <p>
            <strong>Address:</strong> {account}
          </p>
          <p>
            <strong>Balance:</strong> {balance}
          </p>

          <div style={{ marginTop: "20px" }}>
            <h3>Actions:</h3>
            <button onClick={disconnectWallet}>Disconnect</button>
            <button
              onClick={sendTronTransaction}
              style={{ marginLeft: "10px" }}
            >
              Send Transaction
            </button>
            <button onClick={signTronMessage} style={{ marginLeft: "10px" }}>
              Sign Message
            </button>
          </div>

          <div
            style={{
              marginTop: "20px",
              padding: "10px",
              background: "#f5f5f5",
            }}
          >
            <h3>Integration Code:</h3>
            <pre style={{ fontSize: "11px", overflow: "auto" }}>
              {`// Trust Wallet DApp Browser Detection
const isTrustWallet = window.ethereum?.isTrust;

// TRON Connection (Trust Wallet Browser)
const addr = window.tronWeb.defaultAddress.base58;
const balance = await window.tronWeb.trx.getBalance(addr);

// ETH Connection (Trust Wallet Browser)
const accounts = await window.ethereum.request({ 
  method: 'eth_requestAccounts' 
});

// Deep Link to Trust Wallet
const url = 'https://link.trustwallet.com/open_url?coin_id=195&url=' + 
  encodeURIComponent(yourDAppUrl);`}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default TronWalletConnect;
