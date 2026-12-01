import { useRef, useEffect, useState, useCallback } from 'react';

const HOLD_FRAMES = 60; // 1 second at 60fps

const updates = [
  {
    date: '2026-12-02',
    changes: [
      '첫 화면에서 최근 업데이트 날짜와 변경 내역을 볼 수 있어요.',
      '카메라를 시작할 수 없을 때 해결 방법을 안내해요.',
      '게임을 만드는 데 쓰는 도구의 보안 업데이트를 적용했어요.',
    ],
  },
  { date: '2026-04-10', changes: ['게임에서 사용하는 공 그림을 바꿨어요.'] },
];

export default function StartMenu({ onStart, hands, videoRef }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const { landmarks, ready, cameraError } = hands;
  const [handDetected, setHandDetected] = useState(false);

  // Button refs for hit-testing
  const btn1PRef = useRef(null);
  const btn2PRef = useRef(null);

  // Hover state: which button is being held, and for how long
  const hoverRef = useRef({ target: null, frames: 0 });

  const handleSelect = useCallback((mode) => {
    onStart(mode);
  }, [onStart]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');

    function getFingerScreenPos(lm) {
      const tip = lm[8];
      // Normalized coords → screen coords relative to container
      const rect = container.getBoundingClientRect();
      return {
        x: (1 - tip.x) * rect.width,
        y: tip.y * rect.height,
        canvasX: (1 - tip.x) * canvas.width,
        canvasY: tip.y * canvas.height,
      };
    }

    function isInsideButton(btnRef, fx, fy) {
      if (!btnRef.current || !container) return false;
      const btnRect = btnRef.current.getBoundingClientRect();
      const contRect = container.getBoundingClientRect();
      // Convert button rect to container-relative coords
      const bx = btnRect.left - contRect.left;
      const by = btnRect.top - contRect.top;
      const bw = btnRect.width;
      const bh = btnRect.height;
      // finger pos is also container-relative
      return fx >= bx && fx <= bx + bw && fy >= by && fy <= by + bh;
    }

    function drawCircleGauge(cx, cy, progress) {
      const r = 24;
      // Background ring
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Progress arc
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.lineCap = 'butt';
    }

    let raf;
    function draw() {
      // Resize canvas to match container
      const rect = container.getBoundingClientRect();
      if (canvas.width !== Math.round(rect.width) || canvas.height !== Math.round(rect.height)) {
        canvas.width = Math.round(rect.width);
        canvas.height = Math.round(rect.height);
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Camera feed
      const vid = videoRef?.current;
      if (vid && vid.readyState >= 2) {
        ctx.save();
        ctx.globalAlpha = 0.12;
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      }

      const lmData = landmarks.current;
      let detected = false;
      let hoveredBtn = null;
      let fingerCanvasX = 0, fingerCanvasY = 0;

      for (const { landmarks: lm, label } of lmData) {
        detected = true;
        const pos = getFingerScreenPos(lm);
        const isP1 = label === 'Right';
        const cx = pos.canvasX;
        const cy = pos.canvasY;
        fingerCanvasX = cx;
        fingerCanvasY = cy;

        // Finger line
        ctx.strokeStyle = isP1 ? 'rgba(59,130,246,0.6)' : 'rgba(239,68,68,0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (const idx of [5, 6, 7, 8]) {
          const pt = lm[idx];
          const px = (1 - pt.x) * canvas.width;
          const py = pt.y * canvas.height;
          if (idx === 5) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Tip glow
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 18);
        grad.addColorStop(0, isP1 ? 'rgba(59,130,246,0.6)' : 'rgba(239,68,68,0.6)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.fill();

        // Tip dot
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fillStyle = isP1 ? '#60a5fa' : '#f87171';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Label
        ctx.font = 'bold 12px Jua, sans-serif';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.fillText(isP1 ? 'P1' : 'P2', cx, cy - 22);

        // Check button hover (use screen-relative coords)
        if (isInsideButton(btn1PRef, pos.x, pos.y)) hoveredBtn = '1p';
        else if (isInsideButton(btn2PRef, pos.x, pos.y)) hoveredBtn = '2p';
      }

      // Update hover hold timer
      const h = hoverRef.current;
      if (hoveredBtn && hoveredBtn === h.target) {
        h.frames++;
        if (h.frames >= HOLD_FRAMES) {
          h.frames = 0;
          h.target = null;
          handleSelect(hoveredBtn);
        }
      } else {
        h.target = hoveredBtn;
        h.frames = hoveredBtn ? 1 : 0;
      }

      // Draw gauge if hovering a button
      if (h.target && h.frames > 0 && detected) {
        const progress = h.frames / HOLD_FRAMES;
        drawCircleGauge(fingerCanvasX, fingerCanvasY, progress);
      }

      // Highlight hovered button
      if (h.target) {
        const btnRef = h.target === '1p' ? btn1PRef : btn2PRef;
        if (btnRef.current && container) {
          const btnRect = btnRef.current.getBoundingClientRect();
          const contRect = container.getBoundingClientRect();
          const bx = (btnRect.left - contRect.left) / contRect.width * canvas.width;
          const by = (btnRect.top - contRect.top) / contRect.height * canvas.height;
          const bw = btnRect.width / contRect.width * canvas.width;
          const bh = btnRect.height / contRect.height * canvas.height;

          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 3;
          ctx.strokeRect(bx - 2, by - 2, bw + 4, bh + 4);
        }
      }

      setHandDetected(detected);
      raf = requestAnimationFrame(draw);
    }

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [landmarks, videoRef, handleSelect]);

  const canStart = ready;

  return (
    <div ref={containerRef} className="relative flex flex-col items-center justify-center min-h-[85vh] w-full">

      {/* Background image — 90% opacity, full cover */}
      <div className="absolute inset-0 overflow-hidden rounded-3xl">
        <img src="/back1.png" alt="" className="w-full h-full object-cover" style={{ opacity: 0.9 }} />
      </div>

      {/* Canvas overlay */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full rounded-3xl z-[1]"
        style={{ pointerEvents: 'none' }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-5 px-6 max-w-lg mx-auto py-8">

        {/* Title with text splash background */}
        <div className="text-center px-8 py-4 rounded-3xl"
             style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)' }}>
          <h1 className="font-title text-yellow-300 tracking-wide"
              style={{ fontSize: 'clamp(4rem, 12vw, 7rem)', textShadow: '0 0 20px rgba(250,204,21,0.5), 0 4px 8px rgba(0,0,0,0.8), 0 0 60px rgba(250,204,21,0.2)' }}>
            배구콕!
          </h1>
          <p className="font-title text-xl text-sky-300 mt-1"
             style={{ textShadow: '0 2px 6px rgba(0,0,0,0.8)' }}>
            손가락으로 공을 쳐라!
          </p>
        </div>

        <details className="w-full rounded-2xl bg-slate-900/85 px-4 text-sm text-slate-100">
          <summary className="cursor-pointer py-2.5 font-title text-sky-200">
            최근 업데이트: <time dateTime={updates[0].date}>{updates[0].date}</time>
          </summary>
          <ol className="space-y-3 pb-3">
            {updates.map(({ date, changes }) => (
              <li key={date}>
                <time dateTime={date} className="font-bold">{date}</time>
                <ul className="ml-5 list-disc space-y-1 pt-1">
                  {changes.map(change => <li key={change}>{change}</li>)}
                </ul>
              </li>
            ))}
          </ol>
        </details>

        {/* Camera status */}
        <div role="status" className={`flex items-center gap-3 px-5 py-3 rounded-2xl border backdrop-blur-sm ${
          cameraError ? 'bg-slate-900/85 border-red-400/60 text-red-200'
            : ready ? 'bg-green-500/10 border-green-500/30 text-green-400'
              : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400 animate-pulse'
        }`}>
          <div className="w-3 h-3 shrink-0 rounded-full bg-current" />
          <p className="font-title text-sm">
            {cameraError || (!ready
              ? '카메라 연결 중...'
              : handDetected
                ? '손 인식 완료! 버튼 위에 1초간 손가락을 올려보세요!'
                : '카메라 준비 완료 — 손을 보여주세요!'
            )}
          </p>
        </div>

        {/* How to play */}
        <div className="w-full space-y-2.5">
          <div className="flex items-center gap-4 bg-slate-800/70 rounded-2xl px-5 py-3.5 backdrop-blur-sm">
            <span className="font-title text-2xl text-sky-400 w-8 text-center shrink-0">1</span>
            <div>
              <p className="font-title text-white">카메라를 켜세요</p>
              <p className="text-slate-400 text-xs">화면에 손이 보이면 준비 완료!</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-slate-800/70 rounded-2xl px-5 py-3.5 backdrop-blur-sm">
            <span className="font-title text-2xl text-yellow-400 w-8 text-center shrink-0">2</span>
            <div>
              <p className="font-title text-white">검지 손가락을 세워요</p>
              <p className="text-slate-400 text-xs">검지가 공을 치는 라켓이에요!</p>
            </div>
          </div>
          <div className="flex items-center gap-4 bg-slate-800/70 rounded-2xl px-5 py-3.5 backdrop-blur-sm">
            <span className="font-title text-2xl text-green-400 w-8 text-center shrink-0">3</span>
            <div>
              <p className="font-title text-white">공을 쳐서 넘기면 끝!</p>
              <p className="text-slate-400 text-xs">바닥에 떨어뜨리면 득점! 15점 먼저 내면 승리</p>
            </div>
          </div>
        </div>

        {/* Player info */}
        <div className="flex gap-4 text-center">
          <div className="bg-blue-500/15 border border-blue-500/30 rounded-xl px-5 py-2.5 backdrop-blur-sm">
            <p className="font-title text-blue-400">왼손 = P1</p>
          </div>
          <div className="bg-red-500/15 border border-red-500/30 rounded-xl px-5 py-2.5 backdrop-blur-sm">
            <p className="font-title text-red-400">오른손 = P2</p>
          </div>
        </div>

        {/* Mode selection buttons */}
        <div className="flex gap-4 w-full">
          <button
            ref={btn1PRef}
            onClick={() => canStart && handleSelect('1p')}
            disabled={!canStart}
            className={`font-title flex-1 py-5 text-2xl rounded-2xl transition-all shadow-xl ${
              canStart
                ? 'bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white cursor-pointer hover:scale-105 active:scale-95'
                : 'bg-slate-700 text-slate-500 cursor-not-allowed'
            }`}
          >
            1인 모드
            {canStart && <span className="block text-sm font-normal mt-1 opacity-70">vs AI</span>}
          </button>
          <button
            ref={btn2PRef}
            onClick={() => canStart && handleSelect('2p')}
            disabled={!canStart}
            className={`font-title flex-1 py-5 text-2xl rounded-2xl transition-all shadow-xl ${
              canStart
                ? 'bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-400 hover:to-red-400 text-white cursor-pointer hover:scale-105 active:scale-95'
                : 'bg-slate-700 text-slate-500 cursor-not-allowed'
            }`}
          >
            2인 모드
            {canStart && <span className="block text-sm font-normal mt-1 opacity-70">친구와 함께</span>}
          </button>
        </div>

        {canStart && (
          <p className="text-slate-500 text-xs text-center">
            손가락을 버튼 위에 1초간 올려도 시작돼요!
          </p>
        )}
      </div>
    </div>
  );
}
