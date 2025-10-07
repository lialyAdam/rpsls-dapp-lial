import { useState, useEffect } from "react";
import CreateGame from "./CreateGame";
import JoinGame from "./JoinGame";
import RevealGame from "./RevealGame";

export default function App() {
  const [account, setAccount] = useState("");

  const connect = async () => {
    if (!window.ethereum) {
      alert("MetaMask not detected. Please install it first.");
      return;
    }
    const [addr] = await window.ethereum.request({ method: "eth_requestAccounts" });
    setAccount(addr);
  };

  useEffect(() => { connect(); }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw", 
        background: "#f7f9fb",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 20px",
        fontFamily: "Segoe UI, Roboto, sans-serif",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: "30px" }}>
        <h1 style={{ fontSize: "2.2rem", margin: "0", color: "#1e293b" }}>
          🎮 <span style={{ color: "#2563eb" }}>RPSLS</span> DApp
        </h1>
        <p style={{ color: "#475569", marginTop: "8px" }}>
          Rock · Paper · Scissors · Lizard · Spock — Sepolia Testnet
        </p>
      </div>

      {account ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "24px",
            width: "100%",
            maxWidth: "480px",
          }}
        >
          {[CreateGame, JoinGame, RevealGame].map((Component, idx) => (
            <div
              key={idx}
              style={{
                padding: "20px 28px",
                borderRadius: "12px",
                background: "#fff",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                width: "100%",
              }}
            >
              <Component account={account} />
            </div>
          ))}
        </div>
      ) : (
        <button
          onClick={connect}
          style={{
            padding: "12px 24px",
            borderRadius: "10px",
            background: "#2563eb",
            color: "white",
            border: "none",
            cursor: "pointer",
            fontSize: "17px",
            fontWeight: "500",
          }}
          onMouseOver={(e) => (e.target.style.background = "#1e40af")}
          onMouseOut={(e) => (e.target.style.background = "#2563eb")}
        >
          Connect Wallet
        </button>
      )}

      <footer
        style={{
          marginTop: "40px",
          color: "#94a3b8",
          fontSize: "13px",
        }}
      >
        © 2025 RPSLS DApp — Sepolia Network
      </footer>
    </div>
  );
}
