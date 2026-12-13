import { useEffect, useMemo, useRef, useState } from "react";
import {
  aiMove,
  emptyBoard,
  getWinner,
  isDraw,
  pickWinPhrase,
} from "./game.js";
import {
  loadStats,
  recordGame,
  resetStats,
  winRate,
} from "./storage.js";

const VIEWS = {
  home: "home",
  how: "how",
  stats: "stats",
  setupPvp: "setupPvp",
  setupAi: "setupAi",
  game: "game",
};

function Star({ className, size = 28 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 1.6l2.4 6.9h7.2l-5.8 4.3 2.2 7-6-4.4-6 4.4 2.2-7-5.8-4.3h7.2z" />
    </svg>
  );
}

function Sparkle({ className, size = 22 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0l1.8 8.2L22 12l-8.2 3.8L12 24l-1.8-8.2L2 12l8.2-3.8z" />
    </svg>
  );
}

function Confetti({ show }) {
  const bits = useMemo(() => {
    const colors = ["#FF8FA3", "#FFD166", "#A8DADC", "#B8A1E3", "#E56B82"];
    return Array.from({ length: 42 }, (_, i) => ({
      id: i,
      left: `${(i * 7.3) % 100}%`,
      delay: `${(i % 10) * 0.05}s`,
      duration: `${1.6 + (i % 5) * 0.18}s`,
      color: colors[i % colors.length],
      rotate: i * 17,
    }));
  }, []);

  if (!show) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((bit) => (
        <i
          key={bit.id}
          style={{
            left: bit.left,
            background: bit.color,
            animationDelay: bit.delay,
            animationDuration: bit.duration,
            transform: `rotate(${bit.rotate}deg)`,
          }}
        />
      ))}
    </div>
  );
}

function Header({ view, go }) {
  return (
    <header className="site-header">
      <button className="wordmark" type="button" onClick={() => go(VIEWS.home)} aria-label="TIC TAC TOE home">
        <span className="tic">TIC!</span>
        <span className="tac">TAC!</span>
        <span className="toe">TOE</span>
      </button>
      <nav className="nav">
        <button className={`nav-btn ${view === VIEWS.home ? "active" : ""}`} type="button" onClick={() => go(VIEWS.home)}>
          Home
        </button>
        <button className={`nav-btn ${view === VIEWS.stats ? "active" : ""}`} type="button" onClick={() => go(VIEWS.stats)}>
          Statistics
        </button>
        <button className={`nav-btn ${view === VIEWS.how ? "active" : ""}`} type="button" onClick={() => go(VIEWS.how)}>
          How to Play
        </button>
      </nav>
    </header>
  );
}

function Home({ stats, go }) {
  const rate = winRate(stats.overall.wins, stats.overall.games);
  return (
    <section className="page">
      <div className="hero">
        <div>
          <span className="kicker">
            <Sparkle size={14} /> Independent playhouse
          </span>
          <h1>READY TO HAVE SOME FUN?</h1>
          <p className="lede">Challenge your friends or test your skills against AI.</p>
        </div>
        <div className="hero-board-wrap">
          <Star className="doodle" size={26} />
          <div className="hero-board" aria-hidden="true">
            {["X", "", "O", "", "X", "", "O", "", "X"].map((mark, i) => (
              <div key={i} className={`hero-cell ${mark.toLowerCase()}`}>
                {mark}
              </div>
            ))}
          </div>
          <div className="sticker one">best of one. forever.</div>
          <div className="sticker two">no extra fuss.</div>
        </div>
      </div>

      <div className="mode-grid">
        <article className="mode-card friend">
          <div className="blob" style={{ background: "#fff" }} />
          <h2>PLAY WITH A FRIEND</h2>
          <p>Two players. One board. Endless fun.</p>
          <button className="btn yellow" type="button" onClick={() => go(VIEWS.setupPvp)}>
            PLAY NOW
          </button>
        </article>
        <article className="mode-card ai">
          <div className="blob" style={{ background: "#fff" }} />
          <h2>PLAY AGAINST AI</h2>
          <p>Think you can beat the computer?</p>
          <button className="btn paper" type="button" onClick={() => go(VIEWS.setupAi)}>
            CHALLENGE AI
          </button>
        </article>
      </div>

      <div className="stats-preview">
        <h3>Your little highlight reel</h3>
        <div className="stat-pill">
          <div className="label">Total Games</div>
          <div className="value">{stats.overall.games}</div>
        </div>
        <div className="stat-pill">
          <div className="label">Total Wins</div>
          <div className="value">{stats.overall.wins}</div>
        </div>
        <div className="stat-pill">
          <div className="label">Win Rate</div>
          <div className="value">{rate}%</div>
        </div>
      </div>

      <HowTo />
      <footer className="site-footer">Made for fun, not for stress!</footer>
    </section>
  );
}

function HowTo() {
  return (
    <section className="howto" id="how-to-play">
      <h2>How to Play</h2>
      <div className="steps">
        <article className="step">
          <div className="num">01</div>
          <h3>Pick a mode</h3>
          <p>Grab a friend or dare the computer. X always starts as Player 1.</p>
        </article>
        <article className="step">
          <div className="num">02</div>
          <h3>Take turns</h3>
          <p>Place your mark on any empty square. Three in a row wins the round.</p>
        </article>
        <article className="step">
          <div className="num">03</div>
          <h3>Celebrate</h3>
          <p>Wins, losses, and draws are saved on this device. Then play again.</p>
        </article>
      </div>
    </section>
  );
}

function SetupPvp({ onStart, go }) {
  const [p1, setP1] = useState("Player 1");
  const [p2, setP2] = useState("Player 2");
  const [starter, setStarter] = useState("p1");

  return (
    <section className="page">
      <div className="setup-wrap">
        <div className="setup-card">
          <h1>Two players, one board.</h1>
          <p className="sub">Player 1 uses X. Player 2 uses O.</p>
          <div className="field">
            <label htmlFor="p1">Player 1 name</label>
            <input id="p1" value={p1} onChange={(e) => setP1(e.target.value)} maxLength={18} />
          </div>
          <div className="field">
            <label htmlFor="p2">Player 2 name</label>
            <input id="p2" value={p2} onChange={(e) => setP2(e.target.value)} maxLength={18} />
          </div>
          <div className="field">
            <label>Who starts?</label>
            <div className="choice-row">
              <button className={`choice ${starter === "p1" ? "active" : ""}`} type="button" onClick={() => setStarter("p1")}>
                Player 1 starts
              </button>
              <button className={`choice ${starter === "random" ? "active" : ""}`} type="button" onClick={() => setStarter("random")}>
                Random starter
              </button>
            </div>
          </div>
          <div className="choice-row">
            <button
              className="btn"
              type="button"
              onClick={() =>
                onStart({
                  mode: "pvp",
                  p1: p1.trim() || "Player 1",
                  p2: p2.trim() || "Player 2",
                  starter,
                })
              }
            >
              Start game
            </button>
            <button className="btn ghost" type="button" onClick={() => go(VIEWS.home)}>
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function SetupAi({ onStart, go }) {
  const [name, setName] = useState("You");
  const [difficulty, setDifficulty] = useState("medium");

  return (
    <section className="page">
      <div className="setup-wrap">
        <div className="setup-card">
          <h1>Challenge the computer.</h1>
          <p className="sub">You play X. The AI plays O. You go first.</p>
          <div className="field">
            <label htmlFor="you">Your name</label>
            <input id="you" value={name} onChange={(e) => setName(e.target.value)} maxLength={18} />
          </div>
          <div className="field">
            <label>AI difficulty</label>
            <div className="diff-grid">
              <button className={`diff ${difficulty === "easy" ? "active" : ""}`} type="button" onClick={() => setDifficulty("easy")}>
                <strong>EASY</strong>
                <span>Random valid moves.</span>
              </button>
              <button className={`diff ${difficulty === "medium" ? "active" : ""}`} type="button" onClick={() => setDifficulty("medium")}>
                <strong>MEDIUM</strong>
                <span>Wins and blocks when it can.</span>
              </button>
              <button className={`diff ${difficulty === "hard" ? "active" : ""}`} type="button" onClick={() => setDifficulty("hard")}>
                <strong>HARD</strong>
                <span>Minimax. It never loses.</span>
              </button>
            </div>
          </div>
          <div className="choice-row">
            <button
              className="btn"
              type="button"
              onClick={() =>
                onStart({
                  mode: "ai",
                  p1: name.trim() || "You",
                  p2: `AI · ${difficulty}`,
                  difficulty,
                  starter: "p1",
                })
              }
            >
              Challenge AI
            </button>
            <button className="btn ghost" type="button" onClick={() => go(VIEWS.home)}>
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function pickFirst(starter) {
  if (starter === "random") return Math.random() < 0.5 ? "X" : "O";
  return "X";
}

function Game({ session, setStats, go }) {
  const [board, setBoard] = useState(emptyBoard);
  const [turn, setTurn] = useState(() => pickFirst(session.starter));
  const [scores, setScores] = useState({ x: 0, o: 0, draws: 0 });
  const [result, setResult] = useState(null);
  const [phrase, setPhrase] = useState("");
  const [winner, setWinner] = useState(null);
  const recorded = useRef(false);
  const thinking = useRef(false);
  const over = Boolean(result);

  function finishIfNeeded(nextBoard) {
    const win = getWinner(nextBoard);
    const draw = isDraw(nextBoard);
    if (!win && !draw) return false;
    if (recorded.current) return true;
    recorded.current = true;

    let outcome;
    if (draw) outcome = "draw";
    else if (session.mode === "ai") outcome = win.player === "X" ? "player" : "ai";
    else outcome = win.player === "X" ? "p1" : "p2";

    setStats((current) => recordGame(current, { mode: session.mode, outcome }));
    setScores((s) => ({
      x: s.x + (win?.player === "X" ? 1 : 0),
      o: s.o + (win?.player === "O" ? 1 : 0),
      draws: s.draws + (draw ? 1 : 0),
    }));
    setWinner(win);

    if (draw) setPhrase("IT'S A DRAW! GREAT MINDS THINK ALIKE!");
    else if (session.mode === "ai" && win.player === "O") setPhrase("THE COMPUTER WINS THIS ROUND!");
    else setPhrase(pickWinPhrase());
    setResult(draw ? "draw" : "win");
    return true;
  }

  function applyMove(index, mark) {
    if (recorded.current || board[index]) return;
    const next = board.slice();
    next[index] = mark;
    setBoard(next);
    const ended = finishIfNeeded(next);
    if (!ended) setTurn(mark === "X" ? "O" : "X");
  }

  useEffect(() => {
    if (session.mode !== "ai") return;
    if (over) return;
    if (turn !== "O") return;
    if (thinking.current) return;
    thinking.current = true;
    const id = window.setTimeout(() => {
      const move = aiMove(board, session.difficulty);
      thinking.current = false;
      if (move !== undefined) applyMove(move, "O");
    }, 380);
    return () => {
      window.clearTimeout(id);
      thinking.current = false;
    };
    // applyMove reads latest board/turn via this effect's closure
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, turn, over, session]);

  function play(index) {
    if (over || board[index] || (session.mode === "ai" && turn === "O")) return;
    applyMove(index, turn);
  }

  function restart() {
    recorded.current = false;
    thinking.current = false;
    setBoard(emptyBoard());
    setTurn(pickFirst(session.starter));
    setResult(null);
    setPhrase("");
    setWinner(null);
  }

  const showConfetti = result === "win" && !(session.mode === "ai" && winner?.player === "O");
  const currentName = turn === "X" ? session.p1 : session.p2;

  return (
    <section className="page">
      <Confetti show={showConfetti} />
      <div className="game-wrap">
        <div className="game-shell">
          <div className="game-top">
            <button className="btn ghost" type="button" onClick={() => go(VIEWS.home)}>
              Back to Home
            </button>
            <div className="scoreboard">
              <div className="score">
                <b>{scores.x}</b>
                <span>{session.p1}</span>
              </div>
              <div className="score">
                <b>{scores.draws}</b>
                <span>Draws</span>
              </div>
              <div className="score">
                <b>{scores.o}</b>
                <span>{session.p2}</span>
              </div>
            </div>
            <button className="btn yellow" type="button" onClick={restart}>
              Restart
            </button>
          </div>

          <div className="players">
            <div className={`player-card ${turn === "X" && !over ? "active" : ""}`}>
              <div className="who">Player X</div>
              <div className="name">{session.p1}</div>
            </div>
            <div className={`player-card ${turn === "O" && !over ? "active" : ""}`}>
              <div className="who">Player O</div>
              <div className="name">{session.p2}</div>
            </div>
          </div>

          <div className="turn-banner">{over ? "Round complete" : `${currentName}'s turn`}</div>

          <div className="board" role="grid" aria-label="Tic Tac Toe board">
            {board.map((mark, i) => {
              const win = winner?.line?.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  className={`cell ${mark ? mark.toLowerCase() : ""} ${win ? "win" : ""}`}
                  onClick={() => play(i)}
                  disabled={Boolean(mark) || over}
                  aria-label={`Cell ${i + 1}${mark ? `, ${mark}` : ""}`}
                >
                  {mark ? <span className="mark">{mark}</span> : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {result && (
        <div className="overlay">
          <div className="modal" role="dialog" aria-modal="true">
            <h2>{phrase}</h2>
            <p>
              {result === "draw"
                ? "The board is full and nobody lined up three."
                : `${winner.player === "X" ? session.p1 : session.p2} takes this round.`}
            </p>
            <div className="modal-actions">
              <button className="btn" type="button" onClick={restart}>
                PLAY AGAIN
              </button>
              <button className="btn ghost" type="button" onClick={() => go(VIEWS.home)}>
                BACK TO HOME
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Stats({ stats, setStats, go }) {
  const [confirm, setConfirm] = useState(false);
  const overallRate = winRate(stats.overall.wins, stats.overall.games);
  const aiRate = winRate(stats.ai.player, stats.ai.games);
  const pvpMax = Math.max(stats.pvp.p1, stats.pvp.p2, stats.pvp.draws, 1);
  const aiMax = Math.max(stats.ai.player, stats.ai.ai, stats.ai.draws, 1);

  return (
    <section className="page">
      <div className="stats-wrap">
        <div className="stats-page">
          <h1>Statistics</h1>
          <h2 className="section-title">Overall</h2>
          <div className="stats-grid">
            <div className="stat-card coral">
              <div className="label">Total Games</div>
              <div className="value">{stats.overall.games}</div>
            </div>
            <div className="stat-card mint">
              <div className="label">Total Wins</div>
              <div className="value">{stats.overall.wins}</div>
            </div>
            <div className="stat-card lav">
              <div className="label">Total Losses</div>
              <div className="value">{stats.overall.losses}</div>
            </div>
            <div className="stat-card yellow">
              <div className="label">Total Draws</div>
              <div className="value">{stats.overall.draws}</div>
            </div>
            <div className="stat-card">
              <div className="label">Win Rate</div>
              <div className="value">{overallRate}%</div>
            </div>
            <div className="stat-card coral">
              <div className="label">Current Win Streak</div>
              <div className="value">{stats.overall.streak}</div>
            </div>
          </div>

          <h2 className="section-title">Two Players</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="label">Total Games</div>
              <div className="value">{stats.pvp.games}</div>
            </div>
            <div className="stat-card coral">
              <div className="label">Player 1 Wins</div>
              <div className="value">{stats.pvp.p1}</div>
            </div>
            <div className="stat-card lav">
              <div className="label">Player 2 Wins</div>
              <div className="value">{stats.pvp.p2}</div>
            </div>
            <div className="stat-card yellow">
              <div className="label">Draws</div>
              <div className="value">{stats.pvp.draws}</div>
            </div>
          </div>
          <div className="bar-chart">
            <Bar label="Player 1" value={stats.pvp.p1} max={pvpMax} color="#FF8FA3" />
            <Bar label="Player 2" value={stats.pvp.p2} max={pvpMax} color="#B8A1E3" />
            <Bar label="Draws" value={stats.pvp.draws} max={pvpMax} color="#FFD166" />
          </div>

          <h2 className="section-title">Against AI</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="label">Total Games</div>
              <div className="value">{stats.ai.games}</div>
            </div>
            <div className="stat-card mint">
              <div className="label">Player Wins</div>
              <div className="value">{stats.ai.player}</div>
            </div>
            <div className="stat-card lav">
              <div className="label">AI Wins</div>
              <div className="value">{stats.ai.ai}</div>
            </div>
            <div className="stat-card yellow">
              <div className="label">Draws</div>
              <div className="value">{stats.ai.draws}</div>
            </div>
            <div className="stat-card coral">
              <div className="label">Win Rate</div>
              <div className="value">{aiRate}%</div>
            </div>
          </div>
          <div className="bar-chart">
            <Bar label="You" value={stats.ai.player} max={aiMax} color="#A8DADC" />
            <Bar label="AI" value={stats.ai.ai} max={aiMax} color="#B8A1E3" />
            <Bar label="Draws" value={stats.ai.draws} max={aiMax} color="#FFD166" />
          </div>

          <div className="choice-row" style={{ marginTop: 24 }}>
            <button className="btn danger" type="button" onClick={() => setConfirm(true)}>
              Reset statistics
            </button>
            <button className="btn ghost" type="button" onClick={() => go(VIEWS.home)}>
              Back to Home
            </button>
          </div>
        </div>
      </div>

      {confirm && (
        <div className="overlay">
          <div className="modal" role="dialog" aria-modal="true">
            <h2>Reset everything?</h2>
            <p>This clears all saved scores on this device. You cannot undo it.</p>
            <div className="modal-actions">
              <button
                className="btn danger"
                type="button"
                onClick={() => {
                  setStats(resetStats());
                  setConfirm(false);
                }}
              >
                Yes, reset
              </button>
              <button className="btn ghost" type="button" onClick={() => setConfirm(false)}>
                Keep stats
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Bar({ label, value, max, color }) {
  const width = `${Math.round((value / max) * 100)}%`;
  return (
    <div className="bar-row">
      <span>{label}</span>
      <div className="bar-track">
        <div className="bar-fill" style={{ width, background: color }} />
      </div>
      <span>{value}</span>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState(VIEWS.home);
  const [stats, setStats] = useState(loadStats);
  const [session, setSession] = useState(null);

  function go(next) {
    setView(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function startGame(nextSession) {
    setSession(nextSession);
    go(VIEWS.game);
  }

  return (
    <div className="app">
      <div className="bg-shape a" />
      <div className="bg-shape b" />
      <div className="bg-shape c" />
      <Sparkle className="doodle" size={18} />
      <Header view={view} go={go} />
      {view === VIEWS.home && <Home stats={stats} go={go} />}
      {view === VIEWS.how && (
        <section className="page howto-page">
          <HowTo />
          <footer className="site-footer">Made for fun, not for stress!</footer>
        </section>
      )}
      {view === VIEWS.stats && <Stats stats={stats} setStats={setStats} go={go} />}
      {view === VIEWS.setupPvp && <SetupPvp onStart={startGame} go={go} />}
      {view === VIEWS.setupAi && <SetupAi onStart={startGame} go={go} />}
      {view === VIEWS.game && session && (
        <Game session={session} setStats={setStats} go={go} />
      )}
    </div>
  );
}
