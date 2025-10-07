import { useState } from "react";
import { ethers } from "ethers";
import { contractABI } from "./contractConfig";

function doesWin(c1, c2) {
  if (c1 === c2) return "Draw";
  if ((c1 % 2) === (c2 % 2)) return c1 < c2 ? "Player 1" : "Player 2";
  return c1 > c2 ? "Player 1" : "Player 2";
}

export default function RevealGame({ account }) {
  const [gameAddress, setGameAddress] = useState("");
  const [storageKey, setStorageKey] = useState("");
  const [move, setMove] = useState(null);
  const [salt, setSalt] = useState(null);
  const [revealing, setRevealing] = useState(false);

  const handleLoad = () => {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (!data) return alert("Key not found");
    setMove(data.move);
    setSalt(data.salt);
  };

  const handleReveal = async () => {
    if (!move || !salt) return alert("Load data first");
    if (!window.ethereum) return alert("Connect MetaMask");

    setRevealing(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(gameAddress, contractABI, signer);

      const c2 = Number(await contract.c2());
      const winner = doesWin(move, c2);

      const tx = await contract.solve(move, BigInt(salt));
      await tx.wait();

      alert(`✅ Game revealed! Winner: ${winner}`);
    } catch (err) {
      console.error(err);
      alert("Reveal failed: " + err.message);
    }
    setRevealing(false);
  };

  return (
    <div style={{padding:16, borderRadius:8, background:"#fff", marginTop:16}}>
      <h3>Reveal Game (Player 1)</h3>
      <p>Connected: {account}</p>

      <input value={gameAddress} onChange={e=>setGameAddress(e.target.value)} placeholder="Game address" style={{width:"100%"}} />
      <input value={storageKey} onChange={e=>setStorageKey(e.target.value)} placeholder="Local storage key (rpsls_...)" style={{width:"100%", marginTop:8}} />

      <button onClick={handleLoad} style={{marginTop:8}}>Load from localStorage</button>

      {move && (
        <div style={{marginTop:12}}>
          <p><b>Move:</b> {move}</p>
          <p><b>Salt:</b> {salt}</p>
        </div>
      )}

      <button onClick={handleReveal} disabled={revealing} style={{marginTop:12}}>
        {revealing ? "Revealing..." : "Reveal on-chain"}
      </button>
    </div>
  );
}
