# TIC! TAC! TOE

A polished, responsive Tic Tac Toe game built with React and Vite. Play against a friend or challenge the computer at Easy, Medium, or Hard difficulty.

## Features

- Two-player mode
- Easy, Medium, and Hard AI opponents
- Unbeatable Hard AI using the Minimax algorithm
- Animated X and O placements
- Winning-cell highlights and draw detection
- Confetti for player wins
- Persistent statistics using browser LocalStorage
- PVP and AI statistics dashboards
- Reset statistics confirmation
- Responsive desktop, tablet, and mobile design
- Reduced-motion support

## Requirements

- Node.js 18 or newer
- npm

## Installation

```powershell
cd C:\Users\User\cursor_test1
npm install
```

## Run the Development Server

```powershell
npm run dev
```

Open the local URL shown in the terminal, usually:

```text
http://localhost:5173
```

## Create a Production Build

```powershell
npm run build
```

The compiled website is written to the `dist` directory.

## Preview the Production Build

```powershell
npm run preview
```

## Project Structure

```text
.
├── index.html
├── package.json
├── vite.config.js
├── src
│   ├── App.jsx
│   ├── game.js
│   ├── index.css
│   ├── main.jsx
│   └── storage.js
└── README.md
```

## How to Play

1. Choose **Play with a Friend** or **Play Against AI**.
2. Enter player names and select the starting player or AI difficulty.
3. Take turns placing X and O marks on the 3×3 board.
4. The first player to connect three marks horizontally, vertically, or diagonally wins.
5. If every square is filled without a winner, the round is a draw.

## Statistics

Statistics are stored in browser LocalStorage and remain available after refreshing the page. Use **Reset statistics** on the Statistics page to clear saved data after confirmation.

## Scripts

- `npm run dev` — Start the development server
- `npm run build` — Create a production build
- `npm run preview` — Preview the production build
