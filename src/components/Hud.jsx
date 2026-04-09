import { useRef, useEffect, useCallback } from 'react';
import { WIN_SCORE } from '../game/constants.js';

const HOLD_FRAMES = 60;

export default function Hud({
  scoreLeft, scoreRight, message, gameOver, paused,
  onRestart, onPause, onHome, scale = 1,
  fingerScreenPos, containerRef,
}) {
  const btnSize = `${Math.max(0.75, scale * 0.5)}rem`;
  const fontSize = Math.max(1, scale * 0.8);

  // Button refs
  const btnHomeRef = useRef(null);
  const btnPauseRef = useRef(null);
  const btnRestartRef = useRef(null);
  const btnHomeOverRef = useRef(null);  // home in overlay
  const btnResumeRef = useRef(null);
  const btnPauseHomeRef = useRef(null);

  // Hover hold state
  const hoverRef = useRef({ target: null, frames: 0 });
  const gaugeCanvasRef = useRef(null);

  const actions = useRef({});
  actions.current = {
    home: onHome,
    pause: onPause,
    restart: onRestart,
    homeOver: onHome,
    resume: onPause,
    pauseHome: onHome,
  };

  const btnMap = useCallback(() => [
    { key: 'home', ref: btnHomeRef },
    { key: 'pause', ref: btnPauseRef },
    { key: 'restart', ref: btnRestartRef },
    { key: 'homeOver', ref: btnHomeOverRef },
    { key: 'resume', ref: btnResumeRef },
    { key: 'pauseHome', ref: btnPauseHomeRef },
  ], []);

  useEffect(() => {
    const gauge = gaugeCanvasRef.current;
    if (!gauge) return;

    let raf;
    function tick() {
      const ctx = gauge.getContext('2d');
      const container = containerRef?.current;
      if (!container) { raf = requestAnimationFrame(tick); return; }

      const contRect = container.getBoundingClientRect();
      if (gauge.width !== Math.round(contRect.width) || gauge.height !== Math.round(contRect.height)) {
        gauge.width = Math.round(contRect.width);
        gauge.height = Math.round(contRect.height);
      }
      ctx.clearRect(0, 0, gauge.width, gauge.height);

      const fp = fingerScreenPos?.current;
      if (!fp || !fp.active) {
        hoverRef.current = { target: null, frames: 0 };
        raf = requestAnimationFrame(tick);
        return;
      }

      // Check which button the finger is over
      let hoveredKey = null;
      for (const { key, ref } of btnMap()) {
        const el = ref.current;
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const bx = r.left - contRect.left;
        const by = r.top - contRect.top;
        if (fp.x >= bx && fp.x <= bx + r.width && fp.y >= by && fp.y <= by + r.height) {
          hoveredKey = key;
          break;
        }
      }

      const h = hoverRef.current;
      if (hoveredKey && hoveredKey === h.target) {
        h.frames++;
        if (h.frames >= HOLD_FRAMES) {
          const action = actions.current[hoveredKey];
          if (action) action();
          h.target = null;
          h.frames = 0;
        }
      } else {
        h.target = hoveredKey;
        h.frames = hoveredKey ? 1 : 0;
      }

      // Draw gauge + highlight
      if (h.target && h.frames > 0) {
        // Highlight button
        for (const { key, ref } of btnMap()) {
          if (key !== h.target) continue;
          const el = ref.current;
          if (!el) break;
          const r = el.getBoundingClientRect();
          const bx = r.left - contRect.left;
          const by = r.top - contRect.top;
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 3;
          ctx.strokeRect(bx - 2, by - 2, r.width + 4, r.height + 4);
        }

        // Circle gauge at finger position
        const progress = h.frames / HOLD_FRAMES;
        const gx = fp.x;
        const gy = fp.y;
        ctx.beginPath();
        ctx.arc(gx, gy, 22, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(gx, gy, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.lineCap = 'butt';
      }

      raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fingerScreenPos, containerRef, btnMap]);

  return (
    <>
      {/* Gauge overlay canvas */}
      <canvas
        ref={gaugeCanvasRef}
        className="absolute inset-0 z-[2]"
        style={{ pointerEvents: 'none' }}
      />

      <div className="absolute inset-0 pointer-events-none flex flex-col z-[1]">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 pt-2">
          <button
            ref={btnHomeRef}
            onClick={onHome}
            className="pointer-events-auto px-3 py-1 bg-slate-700/80 hover:bg-slate-600 text-white font-bold rounded-lg cursor-pointer"
            style={{ fontSize: btnSize }}
          >
            HOME
          </button>
          <button
            ref={btnPauseRef}
            onClick={onPause}
            className="pointer-events-auto px-3 py-1 bg-slate-700/80 hover:bg-slate-600 text-white font-bold rounded-lg cursor-pointer"
            style={{ fontSize: btnSize }}
          >
            {paused ? '▶' : '⏸'}
          </button>
        </div>

        {/* Score message */}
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
                  ref={btnRestartRef}
                  onClick={onRestart}
                  className="pointer-events-auto px-6 py-3 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-bold rounded-xl cursor-pointer"
                  style={{ fontSize: `${fontSize * 1.1}rem` }}
                >
                  다시 하기
                </button>
                <button
                  ref={btnHomeOverRef}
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

        {/* Pause overlay */}
        {paused && !gameOver && (
          <div className="flex-1 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg">
              <div className="flex flex-col items-center gap-4">
                <p className="text-white font-bold text-4xl">일시정지</p>
                <div className="flex gap-3">
                  <button
                    ref={btnResumeRef}
                    onClick={onPause}
                    className="pointer-events-auto px-6 py-3 bg-green-500 hover:bg-green-400 text-white font-bold text-xl rounded-xl cursor-pointer"
                  >
                    계속하기
                  </button>
                  <button
                    ref={btnPauseHomeRef}
                    onClick={onHome}
                    className="pointer-events-auto px-6 py-3 bg-slate-600 hover:bg-slate-500 text-white font-bold text-xl rounded-xl cursor-pointer"
                  >
                    홈으로
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
