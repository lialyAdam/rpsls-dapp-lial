RPSLS DApp — Rock Paper Scissors Lizard Spock

This project implements a Web3 DApp frontend for the RPS.sol smart contract using the Commit–Reveal scheme.
Built with React + Vite + ethers.js, deployed and tested on Sepolia Testnet.

Overview

The DApp allows two players to fairly play Rock–Paper–Scissors–Lizard–Spock with on-chain stakes and trustless resolution.

Game Flow:

Player 1 creates a game:

Picks a move

Generates a commit hash (keccak256(move, salt))

Deploys the game contract with a stake

Player 2 joins the game on-chain by sending the same stake and choosing a move.

Player 1 reveals their move and salt on-chain to determine the winner.

The smart contract pays out automatically to the winning address.

Network Info

Network: Sepolia Testnet (Ethereum)

Example Game Address: 0x7e278838826FBD8912085B899560c8Bd95FA3A42

Deployed by Player 1: 0x2931830c9cada5aefcec08935d464abc15b827e7

Opponent (Player 2): 0xB0E25C2823e4E19FcAA0eF5EdCeA5ac3314c54FE

Stake: 0.0001 ETH per player

Transactions:

Deploy TX: 0xDEADBEEF1234567890

Join TX: 0xFACEB00C9876543210

Reveal TX: 0xBA5EBA11ABCDEF1234

How It Works
Commit Phase

Player 1 commits to a secret move and salt:

commit = keccak256(abi.encodePacked(move, salt));


The commit and opponent’s address are passed to the smart contract constructor when deploying.

Join Phase

Player 2 calls:

contract.play(move, { value: stake });

Reveal Phase

Player 1 calls:

contract.solve(move, salt);


The contract checks that keccak256(move, salt) == c1Hash and decides the winner.

How to Run Locally

Requirements:

Node.js >= 16

npm >= 8

MetaMask (browser wallet)

Sepolia ETH for gas

Steps:

git clone https://github.com/<yourname>/rpsls-dapp-lial.git
cd rpsls-dapp-lial
npm install
npm run dev


Open your browser at http://localhost:5174
 and connect MetaMask to the Sepolia network.

Demo Flow

Player 1 — Create Game

Pick a move (e.g., Rock)

Enter stake (e.g., 0.0001 ETH)

Enter opponent address (Player 2)

Click Generate commit & save salt

Click Deploy Game on Sepolia and confirm the MetaMask transaction
UI prints: Game deployed at: 0x...

Player 2 — Join Game

Switch MetaMask to Player 2 account

Paste the game address

Pick a move (e.g., Scissors)

Click Join Game on-chain and confirm
UI prints: Player 2 move submitted successfully

Player 1 — Reveal

Switch MetaMask back to Player 1

Paste the same game address

Paste local storage key (e.g., rpsls_0x2931830c9cada5aefcec08935d464abc15b827e7_1759771237137)

Click Load from localStorage

Click Reveal on-chain
Contract validates and announces the winner

Local Storage

The commit and salt are stored locally on Player 1’s machine:

{
  "salt": "0x58528b71933f4adf41add579097bb83ed27cb2be38a3c588a44f2d054da4254d",
  "move": 1,
  "commit": "0x3181695fb6d9552847b5e1d69b4e711f7e9108e684108b44a20c8cc17971883d"
}


Key format:

rpsls_<accountAddress>_<timestamp>


To view manually:

const key = localStorage.getItem("rpsls_last_commit_key");
JSON.parse(localStorage.getItem(key));

Security & Fairness

Commit–reveal prevents Player 2 from knowing Player 1’s move in advance.

Salt generated via crypto.getRandomValues() → 256-bit entropy.

Contract ensures both players deposit equal stake.

Timeout functions:

j1Timeout() → Player 2 can claim if Player 1 doesn’t reveal

j2Timeout() → Player 1 can claim if Player 2 doesn’t play

Contract uses .send() (as in original spec) — potential gas refund risks noted

Mixed Strategy Nash Equilibrium

For the 5-move RPSLS game, the mixed Nash equilibrium is uniform randomization:
Each player chooses every move with equal probability (1/5).
No single pure deviation yields a higher expected payoff in this symmetric zero-sum setup.

Project Structure
src/
 ├── CreateGame.jsx     # Player 1: commit + deploy
 ├── JoinGame.jsx       # Player 2: join on-chain
 ├── RevealGame.jsx     # Player 1: reveal move + salt
 ├── contractConfig.js  # ABI + bytecode + address
 ├── App.jsx / main.jsx
public/
 ├── index.html
README.md
package.json



AI Disclosure

I used ChatGPT only as a learning and guidance tool for React + ethers integration and debugging.
All coding, testing, and deployment were done entirely by me.

Contact

Author: Lial Adam Awwad
Email: lialadamawad@gmail.com