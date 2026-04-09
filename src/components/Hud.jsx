import { WIN_SCORE } from '../game/constants.js';

export default function Hud({
  scoreLeft, scoreRight, message, gameOver, paused,
  onRestart, onPause, onHome, scale = 1,
}) {
  const fontSize = Math.max(1, scale * 0.8);

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col" style={{ fontSize: `${fontSize}rem` }}>
      {/* Top bar: Home / Score / Pause */}
      <div className="flex items-center justify-between px-4 pt-2">
        <button
          onClick={onHome}
          className="pointer-events-auto px-3 py-1 bg-slate-700/80 hover:bg-slate-600 text-white font-bold rounded-lg cursor-pointer text-sm"
          style={{ fontSize: `${Math.max(0.75, scale * 0.5)}rem` }}
        >
          HOME
        </button>

        <div className="flex items-center gap-4">
          <span className="text-blue-400 font-bold tabular-nums" style={{ fontSize: `${fontSize * 1.4}rem` }}>
            P1: {scoreLeft}
          </span>
          <span className="text-slate-500" style={{ fontSize: `${fontSize * 0.9}rem` }}>vs</span>
          <span className="text-red-400 font-bold tabular-nums" style={{ fontSize: `${fontSize * 1.4}rem` }}>
            P2: {scoreRight}
          </span>
        </div>

        <button
          onClick={onPause}
          className="pointer-events-auto px-3 py-1 bg-slate-700/80 hover:bg-slate-600 text-white font-bold rounded-lg cursor-pointer text-sm"
          style={{ fontSize: `${Math.max(0.75, scale * 0.5)}rem` }}
        >
          {paused ? '▶' : '⏸'}
        </button>
      </div>

      {/* Score message overlay */}
      {message && !gameOver && (
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-black/70 px-8 py-4 rounded-2xl">
            <p className="text-yellow-300 font-bold" style={{ fontSize: `${fontSize * 1.8}rem` }}>
              {message}
            </p>
          </div>
        </div>
      )}

      {/* Game over */}
      {gameOver && (
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-black/80 px-10 py-8 rounded-2xl flex flex-col items-center gap-4">
            <p className="text-yellow-300 font-bold" style={{ fontSize: `${fontSize * 2}rem` }}>
              {scoreLeft >= WIN_SCORE ? 'P1 승리!' : 'P2 승리!'}
            </p>
            <div className="flex gap-3">
              <button
                onClick={onRestart}
                className="pointer-events-auto px-6 py-3 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-bold rounded-xl cursor-pointer"
                style={{ fontSize: `${fontSize * 1.1}rem` }}
              >
                다시 하기
              </button>
              <button
                onClick={onHome}
                className="pointer-events-auto px-6 py-3 bg-slate-600 hover:bg-slate-500 text-white font-bold rounded-xl cursor-pointer"
                style={{ fontSize: `${fontSize * 1.1}rem` }}
              >
                홈으로
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
