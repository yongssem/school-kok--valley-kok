import { WIN_SCORE } from '../game/constants.js';

export default function Hud({ scoreLeft, scoreRight, message, gameOver, onRestart }) {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col">
      {/* Scoreboard */}
      <div className="flex justify-center gap-8 pt-2">
        <div className="text-blue-400 font-bold text-2xl tabular-nums">
          P1: {scoreLeft}
        </div>
        <div className="text-slate-500 text-lg self-center">vs</div>
        <div className="text-red-400 font-bold text-2xl tabular-nums">
          P2: {scoreRight}
        </div>
      </div>

      {/* Score message overlay */}
      {message && (
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-black/70 px-8 py-4 rounded-2xl">
            <p className="text-yellow-300 font-bold text-3xl">{message}</p>
          </div>
        </div>
      )}

      {/* Game over */}
      {gameOver && (
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-black/80 px-10 py-8 rounded-2xl flex flex-col items-center gap-4">
            <p className="text-yellow-300 font-bold text-4xl">
              {scoreLeft >= WIN_SCORE ? 'P1 승리!' : 'P2 승리!'}
            </p>
            <button
              onClick={onRestart}
              className="pointer-events-auto px-6 py-3 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-bold text-xl rounded-xl cursor-pointer"
            >
              다시 하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
