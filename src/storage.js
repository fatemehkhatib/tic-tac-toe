const KEY = "tic-tac-toe-stats-v1";

export const emptyStats = {
  overall: { games: 0, wins: 0, losses: 0, draws: 0, streak: 0 },
  pvp: { games: 0, p1: 0, p2: 0, draws: 0 },
  ai: { games: 0, player: 0, ai: 0, draws: 0 },
};

export function loadStats() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(emptyStats);
    const parsed = JSON.parse(raw);
    return {
      overall: { ...emptyStats.overall, ...parsed.overall },
      pvp: { ...emptyStats.pvp, ...parsed.pvp },
      ai: { ...emptyStats.ai, ...parsed.ai },
    };
  } catch {
    return structuredClone(emptyStats);
  }
}

export function saveStats(stats) {
  localStorage.setItem(KEY, JSON.stringify(stats));
}

export function resetStats() {
  const next = structuredClone(emptyStats);
  saveStats(next);
  return next;
}

/**
 * Home player: Player 1 in PVP, human in AI.
 * Draws never count as wins or losses.
 */
export function recordGame(stats, { mode, outcome }) {
  const next = structuredClone(stats);
  next.overall.games += 1;

  if (mode === "pvp") {
    next.pvp.games += 1;
    if (outcome === "p1") {
      next.pvp.p1 += 1;
      next.overall.wins += 1;
      next.overall.streak += 1;
    } else if (outcome === "p2") {
      next.pvp.p2 += 1;
      next.overall.losses += 1;
      next.overall.streak = 0;
    } else {
      next.pvp.draws += 1;
      next.overall.draws += 1;
      next.overall.streak = 0;
    }
  } else {
    next.ai.games += 1;
    if (outcome === "player") {
      next.ai.player += 1;
      next.overall.wins += 1;
      next.overall.streak += 1;
    } else if (outcome === "ai") {
      next.ai.ai += 1;
      next.overall.losses += 1;
      next.overall.streak = 0;
    } else {
      next.ai.draws += 1;
      next.overall.draws += 1;
      next.overall.streak = 0;
    }
  }

  saveStats(next);
  return next;
}

export function winRate(wins, games) {
  if (!games) return 0;
  return Math.round((wins / games) * 100);
}
