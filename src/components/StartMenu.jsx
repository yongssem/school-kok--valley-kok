import { useRef, useEffect, useState } from 'react';

export default function StartMenu({ onStart, hands, videoRef }) {
  const canvasRef = useRef(null);
  const { p1, p2, landmarks, ready } = hands;
  const [handDetected, setHandDetected] = useState(false);

  // Draw camera preview + finger pointers on the canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let raf;
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Camera feed (mirrored, 15% opacity)
      const vid = videoRef?.current;
      if (vid && vid.readyState >= 2) {
        ctx.save();
        ctx.globalAlpha = 0.15;
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      }

      // Draw index finger tips from landmarks
      const lmData = landmarks.current;
      let detected = false;
      for (const { landmarks: lm, label } of lmData) {
        detected = true;
        const tip = lm[8];
        const x = (1 - tip.x) * canvas.width;
        const y = tip.y * canvas.height;
        const isP1 = label === 'Right';

        // Finger line (5→6→7→8)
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
        const grad = ctx.createRadialGradient(x, y, 0, x, y, 18);
        grad.addColorStop(0, isP1 ? 'rgba(59,130,246,0.6)' : 'rgba(239,68,68,0.6)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, 18, 0, Math.PI * 2);
        ctx.fill();

        // Tip dot
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fillStyle = isP1 ? '#60a5fa' : '#f87171';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Label
        ctx.font = 'bold 12px Jua, sans-serif';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.fillText(isP1 ? 'P1' : 'P2', x, y - 22);
      }

      setHandDetected(detected);
      raf = requestAnimationFrame(draw);
    }

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [landmarks, videoRef]);

  const canStart = ready;

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[85vh] w-full">

      {/* Background image */}
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-3xl">
        <img src="/back1.png" alt="" className="w-full h-full object-cover opacity-30 blur-[2px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/70 via-slate-900/40 to-slate-900/80" />
      </div>

      {/* Camera + finger preview canvas (covers full area) */}
      <canvas
        ref={canvasRef}
        width={640}
        height={480}
        className="absolute inset-0 w-full h-full rounded-3xl z-[1]"
        style={{ pointerEvents: 'none' }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-5 px-6 max-w-lg mx-auto py-8">

        {/* Hero image */}
        <div className="w-72 rounded-2xl overflow-hidden shadow-2xl border-2 border-yellow-400/30">
          <img src="/back1.png" alt="배구콕 게임 미리보기" className="w-full" />
        </div>

        {/* Title */}
        <div className="text-center">
          <h1 className="font-title text-7xl text-yellow-300 drop-shadow-lg tracking-wide">
            배구콕!
          </h1>
          <p className="font-title text-xl text-sky-300 mt-1">
            손가락으로 공을 쳐라!
          </p>
        </div>

        {/* Camera status */}
        <div className={`flex items-center gap-3 px-5 py-3 rounded-2xl border backdrop-blur-sm ${
          ready
            ? 'bg-green-500/10 border-green-500/30'
            : 'bg-yellow-500/10 border-yellow-500/30 animate-pulse'
        }`}>
          <div className={`w-3 h-3 rounded-full ${ready ? (handDetected ? 'bg-green-400' : 'bg-green-400') : 'bg-yellow-400'}`} />
          <p className={`font-title text-sm ${ready ? 'text-green-400' : 'text-yellow-400'}`}>
            {!ready
              ? '카메라 연결 중...'
              : handDetected
                ? '손 인식 완료! 게임을 시작하세요!'
                : '카메라 준비 완료 — 손을 보여주세요!'
            }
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

        <p className="text-slate-400 text-xs text-center">
          혼자 할 땐 왼손만 올리면 AI가 상대해줘요!
        </p>

        {/* Start button */}
        <button
          onClick={canStart ? onStart : undefined}
          disabled={!canStart}
          className={`font-title px-14 py-5 text-3xl rounded-2xl transition-all shadow-2xl ${
            canStart
              ? 'bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-300 hover:to-orange-300 text-slate-900 cursor-pointer hover:scale-105 active:scale-95'
              : 'bg-slate-700 text-slate-500 cursor-not-allowed'
          }`}
        >
          {canStart ? '게임 시작!' : '카메라 준비 중...'}
        </button>
      </div>
    </div>
  );
}
