import { useState } from "react";
import { ethers } from "ethers";
import { contractABI } from "./contractConfig";

const MOVES = [
  { id: 1, name: "Rock" },
  { id: 2, name: "Paper" },
  { id: 3, name: "Scissors" },
  { id: 4, name: "Spock" },
  { id: 5, name: "Lizard" },
];

export default function JoinGame({ account }) {
  const [gameAddress, setGameAddress] = useState("");
  const [selectedMove, setSelectedMove] = useState(null);
  const [joining, setJoining] = useState(false);

  const handleJoin = async () => {
    if (!window.ethereum) return alert("MetaMask not found");
    if (!gameAddress) return alert("Enter game address");
    if (!selectedMove) return alert("Choose a move");

    setJoining(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const signerAddress = await signer.getAddress();
      const contract = new ethers.Contract(gameAddress, contractABI, signer);

      // 🔍 Logs to debug
      const stake = await contract.stake();
      const j2 = await contract.j2();
      const c2 = await contract.c2();

      console.log("🪙 Stake required:", stake.toString());
      console.log("🎯 Expected j2:", j2);
      console.log("🧑 Your address:", signerAddress);
      console.log("📄 Current c2 value:", c2);

      // Now send the transaction
      const tx = await contract.play(selectedMove, { value: stake });
      await tx.wait();

      alert("✅ Player 2 move submitted successfully");
    } catch (err) {
      console.error("❌ Detailed error:", err);
      alert("Join failed: " + (err.message || err));
    }
    setJoining(false);
  };

  return (
    <div
      style={{
        padding: 16,
        borderRadius: 8,
        background: "#fff",
        marginTop: 16,
        boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
      }}
    >
      <h3>Join Game (Player 2)</h3>
      <p>Connected: {account}</p>

      <input
        value={gameAddress}
        onChange={(e) => setGameAddress(e.target.value)}
        placeholder="Game address (0x...)"
        style={{ width: "100%", marginBottom: 8 }}
      />

      <div style={{ display: "flex", gap: 8 }}>
        {MOVES.map((m) => (
          <button
            key={m.id}
            onClick={() => setSelectedMove(m.id)}
            style={{
              border: selectedMove === m.id ? "2px solid #2b6cb0" : "1px solid #ccc",
              padding: "6px 10px",
              borderRadius: 6,
              background: selectedMove === m.id ? "#e6f0ff" : "#f9f9f9",
            }}
          >
            {m.name}
          </button>
        ))}
      </div>

      <button
        onClick={handleJoin}
        disabled={joining}
        style={{
          marginTop: 12,
          background: "#2b6cb0",
          color: "#fff",
          padding: "8px 16px",
          border: "none",
          borderRadius: 6,
          cursor: "pointer",
        }}
      >
        {joining ? "Joining..." : "Join Game on-chain"}
      </button>
    </div>
  );
}
