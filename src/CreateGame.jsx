import { useState } from "react";
import { ethers } from "ethers";
import { contractABI, contractBytecode } from "./contractConfig";

const MOVES = [
  { id: 1, name: "Rock" },
  { id: 2, name: "Paper" },
  { id: 3, name: "Scissors" },
  { id: 4, name: "Spock" },
  { id: 5, name: "Lizard" },
];

function generateSaltHex() {
  const arr = new Uint8Array(32);
  crypto.getRandomValues(arr);
  return "0x" + Array.from(arr).map(b => b.toString(16).padStart(2, "0")).join("");
}

function computeCommit(move, saltHex) {
  try {
    if (typeof ethers.solidityPackedKeccak256 === "function") {
      return ethers.solidityPackedKeccak256(["uint8", "uint256"], [move, saltHex]);
    }
  } catch (e) {}

  if (ethers.utils && typeof ethers.utils.solidityKeccak256 === "function") {
    return ethers.utils.solidityKeccak256(["uint8", "uint256"], [move, saltHex]);
  }

  const encoded = ethers.utils.defaultAbiCoder.encode(["uint8", "uint256"], [move, saltHex]);
  return ethers.utils.keccak256(encoded);
}

export default function CreateGame({ account, onDeployed }) {
  const [selectedMove, setSelectedMove] = useState(null);
  const [commitHash, setCommitHash] = useState(null);
  const [saltHex, setSaltHex] = useState(null);
  const [opponent, setOpponent] = useState("");
  const [stakeInput, setStakeInput] = useState("");
  const [deploying, setDeploying] = useState(false);
  const [deployedAddress, setDeployedAddress] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    if (!selectedMove) return alert("Choose a move first");
    const salt = generateSaltHex();
    const commit = computeCommit(Number(selectedMove), salt);
    setSaltHex(salt);
    setCommitHash(commit);

    const key = `rpsls_${account}_${Date.now()}`;
    localStorage.setItem(key, JSON.stringify({ salt, move: selectedMove, commit }));
    localStorage.setItem("rpsls_last_commit_key", key);

    alert("Commit generated & saved locally ✅");
  };

  const handleDeployOnChain = async () => {
    if (!commitHash) return alert("Generate commit first");
    if (!opponent) return alert("Enter opponent address");
    if (!stakeInput) return alert("Enter stake amount");

    setDeploying(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      const parseEther = ethers.parseEther ?? ethers.utils.parseEther;
      const stakeValue = parseEther(stakeInput);

      const factory = new ethers.ContractFactory(contractABI, contractBytecode, signer);
      const contract = await factory.deploy(commitHash, opponent, { value: stakeValue });
      if (contract.waitForDeployment) await contract.waitForDeployment();

      const gameAddress = contract.target ?? contract.address;
      console.log("✅ Game deployed at:", gameAddress);
      setDeployedAddress(gameAddress);
      setCopied(false);

      if (onDeployed) onDeployed(gameAddress);
    } catch (err) {
      console.error(err);
      alert("Deployment failed: " + err.message);
    }
    setDeploying(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(deployedAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div style={{ padding: 16, borderRadius: 8, background: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
      <h3>Create Game (local commit)</h3>
      <p>Connected: {account}</p>

      <label>Pick your move:</label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {MOVES.map(m => (
          <button
            key={m.id}
            onClick={() => setSelectedMove(m.id)}
            style={{
              border: selectedMove === m.id ? "2px solid #2b6cb0" : "1px solid #ccc",
              padding: "8px 12px",
              borderRadius: 6,
              cursor: "pointer"
            }}
          >
            {m.name}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 12 }}>
        <label>Stake (ETH):</label>
        <input
          value={stakeInput}
          onChange={e => setStakeInput(e.target.value)}
          placeholder="e.g. 0.01"
          style={{ marginLeft: 8 }}
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <label>Opponent (j2):</label>
        <input
          value={opponent}
          onChange={e => setOpponent(e.target.value)}
          placeholder="0x..."
          style={{ marginLeft: 8, width: "250px" }}
        />
      </div>

      <div style={{ marginTop: 12 }}>
        <button onClick={handleGenerate}>Generate commit & save salt</button>
        <button onClick={handleDeployOnChain} style={{ marginLeft: 8 }} disabled={deploying}>
          {deploying ? "Deploying..." : "Deploy Game on Sepolia"}
        </button>
      </div>

      {deployedAddress && (
        <div
          style={{
            marginTop: 16,
            background: "#e6ffe6",
            padding: 8,
            borderRadius: 6,
            fontFamily: "monospace",
            display: "flex",
            alignItems: "center",
            gap: 8
          }}
        >
          ✅ Game deployed at:
          <span style={{ color: "#007a00", fontWeight: "bold", userSelect: "all" }}>{deployedAddress}</span>
          <button
            onClick={handleCopy}
            style={{
              padding: "2px 6px",
              borderRadius: 4,
              border: "1px solid #007a00",
              background: copied ? "#007a00" : "white",
              color: copied ? "white" : "#007a00",
              cursor: "pointer",
              fontSize: "0.8rem"
            }}
          >
            {copied ? "Copied!" : "📋 Copy"}
          </button>
        </div>
      )}
    </div>
  );
}
