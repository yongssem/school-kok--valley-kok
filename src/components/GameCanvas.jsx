import { useRef, useEffect, useCallback, useState } from 'react';
import { STAGE, NET, WIN_SCORE } from '../game/constants.js';
import { Player } from '../game/player.js';
import { Ball } from '../game/ball.js';
import { collideBallPlayer } from '../game/physics.js';
import { drawPlayer, drawBall, drawBackground, tickFrame } from '../game/sprites.js';
import { useHands } from '../hooks/useHands.js';
import { useGameLoop } from '../hooks/useGameLoop.js';
import Hud from './Hud.jsx';

// Hand skeleton connections for drawing
const HAND_CONNECTIONS = [
  [0,1],[1,2],[2,3],[3,4],
  [0,5],[5,6],[6,7],[7,8],
  [5,9],[9,10],[10,11],[11,12],
  [9,13],[13,14],[14,15],[15,16],
  [13,17],[17,18],[18,19],[19,20],[0,17],
];

function drawHandOverlay(ctx, landmarksData, w, h) {
  for (const { landmarks, label, jump, fist } of landmarksData) {
    // Draw connections
    const color = label === 'Right' ? 'rgba(59,130,246,0.5)' : 'rgba(239,68,68,0.5)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    for (const [a, b] of HAND_CONNECTIONS) {
      ctx.beginPath();
      ctx.moveTo((1 - landmarks[a].x) * w, landmarks[a].y * h);
      ctx.lineTo((1 - landmarks[b].x) * w, landmarks[b].y * h);
      ctx.stroke();
    }

    // Draw landmarks — highlight index finger tip (8) extra big
    for (let i = 0; i < landmarks.length; i++) {
      const lm = landmarks[i];
      const x = (1 - lm.x) * w;
      const y = lm.y * h;
      const isIndex = i === 8;
      const isFingerTip = [4, 8, 12, 16, 20].includes(i);

      ctx.beginPath();
      ctx.arc(x, y, isIndex ? 10 : isFingerTip ? 5 : 2, 0, Math.PI * 2);

      if (isIndex) {
        // Big glowing index finger pointer
        ctx.fillStyle = jump ? '#facc15' : fist ? '#f87171' : '#00ff88';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Label
        ctx.font = 'bold 12px sans-serif';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.fillText(label === 'Right' ? 'P1' : 'P2', x, y - 16);
      } else {
        ctx.fillStyle = isFingerTip
          ? (jump ? '#facc15' : fist ? '#f87171' : '#22d3ee')
          : 'rgba(255,255,255,0.5)';
        ctx.fill();
      }
    }

    // Gesture label near wrist
    const wrist = landmarks[0];
    const wx = (1 - wrist.x) * w;
    const wy = wrist.y * h + 24;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    if (jump) {
      ctx.fillStyle = '#facc15';
      ctx.fillText('JUMP!', wx, wy);
    } else if (fist) {
      ctx.fillStyle = '#f87171';
      ctx.fillText('FIST!', wx, wy);
    }
  }
}

export default function GameCanvas({ p1Char, p2Char, onHome }) {
  const canvasRef = useRef(null);
  const overlayRef = useRef(null);
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const { leftHand, rightHand, landmarks, ready, start } = useHands();

  const p1Ref = useRef(new Player(true));
  const p2Ref = useRef(new Player(false));
  const ballRef = useRef(new Ball());

  const [scoreLeft, setScoreLeft] = useState(0);
  const [scoreRight, setScoreRight] = useState(0);
  const [message, setMessage] = useState(null);
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(false);

  const scoreRef = useRef({ left: 0, right: 0 });
  const scorePauseRef = useRef(0);
  const serveLeftRef = useRef(true);
  const pausedRef = useRef(false);

  // Scale state for 1080p fill
  const [scale, setScale] = useState(1);

  // Set character types
  useEffect(() => {
    p1Ref.current.charType = p1Char;
    p2Ref.current.charType = p2Char;
  }, [p1Char, p2Char]);

  // Responsive scaling to fill screen
  useEffect(() => {
    function resize() {
      const maxW = window.innerWidth - 32;
      const maxH = window.innerHeight - 120; // leave room for HUD buttons + footer
      const s = Math.min(maxW / STAGE.W, maxH / STAGE.H);
      setScale(Math.max(s, 1));
    }
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Start camera
  useEffect(() => {
    if (videoRef.current) {
      start(videoRef.current);
    }
  }, [start]);

  // ESC key for pause
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape' && !gameOver) {
        pausedRef.current = !pausedRef.current;
        setPaused(pausedRef.current);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gameOver]);

  const togglePause = useCallback(() => {
    if (gameOver) return;
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  }, [gameOver]);

  const update = useCallback(() => {
    if (pausedRef.current) return;

    if (scorePauseRef.current > 0) {
      scorePauseRef.current--;
      if (scorePauseRef.current === 0) {
        setMessage(null);
        p1Ref.current.reset();
        p2Ref.current.reset();
        ballRef.current.reset(serveLeftRef.current);
      }
      return;
    }

    const p1 = p1Ref.current;
    const p2 = p2Ref.current;
    const ball = ballRef.current;

    const lh = leftHand.current;
    const rh = rightHand.current;

    if (lh.active) {
      // Mirror x (0=right edge of camera → left of court), map full range to left court
      const leftMin = p1.w / 2;
      const leftMax = NET.X - NET.W / 2 - p1.w / 2;
      p1.targetX = leftMin + (1 - lh.x) * (leftMax - leftMin);
      if (lh.jump) p1.jump();
      p1.fist = lh.fist;
      if (lh.fist && p1.jumping) p1.spike = true;
      if (lh.fist && !p1.jumping) p1.dive();
    }

    if (rh.active) {
      const rightMin = NET.X + NET.W / 2 + p2.w / 2;
      const rightMax = STAGE.W - p2.w / 2;
      p2.targetX = rightMin + (1 - rh.x) * (rightMax - rightMin);
      if (rh.jump) p2.jump();
      p2.fist = rh.fist;
      if (rh.fist && p2.jumping) p2.spike = true;
      if (rh.fist && !p2.jumping) p2.dive();
    }

    p1.update();
    p2.update();

    const hit1 = collideBallPlayer(ball, p1);
    if (hit1) { ball.vx = hit1.vx; ball.vy = hit1.vy; }
    const hit2 = collideBallPlayer(ball, p2);
    if (hit2) { ball.vx = hit2.vx; ball.vy = hit2.vy; }

    const scored = ball.update();

    if (scored) {
      const s = scoreRef.current;
      if (scored === 'left') {
        s.left++;
        setScoreLeft(s.left);
        setMessage('P1 득점!');
        serveLeftRef.current = true;
      } else {
        s.right++;
        setScoreRight(s.right);
        setMessage('P2 득점!');
        serveLeftRef.current = false;
      }

      if (s.left >= WIN_SCORE || s.right >= WIN_SCORE) {
        setGameOver(true);
        return;
      }

      scorePauseRef.current = 60;
    }

    tickFrame();
  }, [leftHand, rightHand]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    drawBackground(ctx);
    drawPlayer(ctx, p1Ref.current, p1Ref.current.charType);
    drawPlayer(ctx, p2Ref.current, p2Ref.current.charType);
    drawBall(ctx, ballRef.current);

    // Draw hand overlay on the separate overlay canvas
    const overlay = overlayRef.current;
    if (overlay) {
      const octx = overlay.getContext('2d');
      octx.clearRect(0, 0, overlay.width, overlay.height);

      // Draw mirrored camera feed (semi-transparent)
      if (videoRef.current && videoRef.current.readyState >= 2) {
        octx.save();
        octx.globalAlpha = 0.25;
        octx.translate(overlay.width, 0);
        octx.scale(-1, 1);
        octx.drawImage(videoRef.current, 0, 0, overlay.width, overlay.height);
        octx.restore();
      }

      // Draw hand skeletons + finger points
      const lmData = landmarks.current;
      if (lmData.length > 0) {
        drawHandOverlay(octx, lmData, overlay.width, overlay.height);
      }
    }
  }, [landmarks]);

  const { startLoop, stopLoop } = useGameLoop(update, render);

  useEffect(() => {
    startLoop();
    return () => stopLoop();
  }, [startLoop, stopLoop]);

  const handleRestart = () => {
    scoreRef.current = { left: 0, right: 0 };
    setScoreLeft(0);
    setScoreRight(0);
    setMessage(null);
    setGameOver(false);
    pausedRef.current = false;
    setPaused(false);
    scorePauseRef.current = 0;
    serveLeftRef.current = true;
    p1Ref.current.reset();
    p2Ref.current.reset();
    ballRef.current.reset(true);
  };

  const displayW = Math.round(STAGE.W * scale);
  const displayH = Math.round(STAGE.H * scale);

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        ref={containerRef}
        className="relative"
        style={{ width: displayW, height: displayH }}
      >
        {/* Game canvas — scaled up with pixelated rendering */}
        <canvas
          ref={canvasRef}
          width={STAGE.W}
          height={STAGE.H}
          className="absolute inset-0 rounded-lg"
          style={{
            width: displayW,
            height: displayH,
            imageRendering: 'pixelated',
          }}
        />

        {/* Camera + hand overlay canvas — same display size */}
        <canvas
          ref={overlayRef}
          width={640}
          height={360}
          className="absolute inset-0 rounded-lg"
          style={{
            width: displayW,
            height: displayH,
            pointerEvents: 'none',
          }}
        />

        {/* HUD layer */}
        <div className="absolute inset-0" style={{ width: displayW, height: displayH }}>
          <Hud
            scoreLeft={scoreLeft}
            scoreRight={scoreRight}
            message={message}
            gameOver={gameOver}
            paused={paused}
            onRestart={handleRestart}
            onPause={togglePause}
            onHome={onHome}
            scale={scale}
          />
        </div>

        {/* Pause overlay */}
        {paused && !gameOver && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg"
               style={{ width: displayW, height: displayH }}>
            <div className="flex flex-col items-center gap-4">
              <p className="text-white font-bold text-4xl">일시정지</p>
              <div className="flex gap-3">
                <button
                  onClick={togglePause}
                  className="px-6 py-3 bg-green-500 hover:bg-green-400 text-white font-bold text-xl rounded-xl cursor-pointer"
                >
                  계속하기
                </button>
                <button
                  onClick={onHome}
                  className="px-6 py-3 bg-slate-600 hover:bg-slate-500 text-white font-bold text-xl rounded-xl cursor-pointer"
                >
                  홈으로
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Hidden video for MediaPipe */}
      <video ref={videoRef} className="hidden" playsInline muted />

      {!ready && (
        <p className="text-yellow-400 text-sm animate-pulse">
          카메라 연결 중... (카메라 권한을 허용해주세요)
        </p>
      )}
    </div>
  );
}
