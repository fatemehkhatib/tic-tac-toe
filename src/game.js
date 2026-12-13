export const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function emptyBoard() {
  return Array(9).fill(null);
}

export function getWinner(board) {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a], line };
    }
  }
  return null;
}

export function isDraw(board) {
  return board.every(Boolean) && !getWinner(board);
}

export function emptyCells(board) {
  const cells = [];
  for (let i = 0; i < 9; i += 1) {
    if (!board[i]) cells.push(i);
  }
  return cells;
}

function findWinningMove(board, player) {
  for (const i of emptyCells(board)) {
    const next = board.slice();
    next[i] = player;
    if (getWinner(next)?.player === player) return i;
  }
  return null;
}

export function easyMove(board) {
  const cells = emptyCells(board);
  return cells[Math.floor(Math.random() * cells.length)];
}

export function mediumMove(board, ai = "O", human = "X") {
  const win = findWinningMove(board, ai);
  if (win !== null) return win;
  const block = findWinningMove(board, human);
  if (block !== null) return block;
  if (!board[4]) return 4;
  const corners = [0, 2, 6, 8].filter((i) => !board[i]);
  if (corners.length) {
    return corners[Math.floor(Math.random() * corners.length)];
  }
  return easyMove(board);
}

function minimax(board, isMax, ai, human) {
  const result = getWinner(board);
  if (result?.player === ai) return 10;
  if (result?.player === human) return -10;
  if (emptyCells(board).length === 0) return 0;

  if (isMax) {
    let best = -Infinity;
    for (const i of emptyCells(board)) {
      board[i] = ai;
      best = Math.max(best, minimax(board, false, ai, human));
      board[i] = null;
    }
    return best;
  }

  let best = Infinity;
  for (const i of emptyCells(board)) {
    board[i] = human;
    best = Math.min(best, minimax(board, true, ai, human));
    board[i] = null;
  }
  return best;
}

export function hardMove(board, ai = "O", human = "X") {
  const cells = emptyCells(board);
  let bestScore = -Infinity;
  let move = cells[0];
  const copy = board.slice();
  for (const i of cells) {
    copy[i] = ai;
    const score = minimax(copy, false, ai, human);
    copy[i] = null;
    if (score > bestScore) {
      bestScore = score;
      move = i;
    }
  }
  return move;
}

export function aiMove(board, difficulty, ai = "O", human = "X") {
  if (difficulty === "easy") return easyMove(board);
  if (difficulty === "medium") return mediumMove(board, ai, human);
  return hardMove(board, ai, human);
}

export const WIN_PHRASES = [
  "YOU DID IT!",
  "WHAT A MOVE!",
  "YOU'RE A GENIUS!",
  "ABSOLUTELY BRILLIANT!",
];

export function pickWinPhrase() {
  return WIN_PHRASES[Math.floor(Math.random() * WIN_PHRASES.length)];
}
