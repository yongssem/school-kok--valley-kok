import { useRef, useEffect, useCallback, useState } from 'react';
import { STAGE, NET, WIN_SCORE } from '../game/constants.js';
import { Ball } from '../game/ball.js';
import { collideBallFinger } from '../game/physics.js';
import { drawBall, drawBackground, tickFrame, tickClouds } from '../game/sprites.js';
import { useHands } from '../hooks/useHands.js';
import { useGameLoop } from '../hooks/useGameLoop.js';
import { updateAI, resetAI } from '../game/ai.js';
import { playHit, playScore, playWin, playRally } from '../game/audio.js';
import {
  spawnParticles, updateParticles, drawParticles,
  pushTrail, drawTrail, clearTrail,
  pushFingerTrail, drawFingerTrail,
  triggerShake, getShakeOffset,
  addRally, resetRally, getRallyMessage, updateRallyMessage,
} from '../game/effects.js';
import Hud from './Hud.jsx';

const FINGER_R = 18;

// Hand skeleton connections
const HAND_CONNECTIONS = [
  [0,1],[1,2],[2,3],[3,4],
  [0,5],[5,6],[6,7],[7,8],
  [5,9],[9,10],[10,11],[11,12],
  [9,13],[13,14],[14,15],[15,16],
  [13,17],[17,18],[18,19],[19,20],[0,17],
];

function drawHandOverlay(ctx, landmarksData, w, h) {
  for (const { landmarks, label } of landmarksData) {
    const color = label === 'Right' ? 'rgba(59,130,246,0.4)' : 'rgba(239,68,68,0.4)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    for (const [a, b] of HAND_CONNECTIONS) {
      ctx.beginPath();
      ctx.moveTo((1 - landmarks[a].x) * w, landmarks[a].y * h);
      ctx.lineTo((1 - landmarks[b].x) * w, landmarks[b].y * h);
      ctx.stroke();
    }
    for (let i = 0; i < landmarks.length; i++) {
      if (i === 8) continue;
      const lm = landmarks[i];
      ctx.beginPath();
      ctx.arc((1 - lm.x) * w, lm.y * h, 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fill();
    }
  }
}

function drawFingerPointer(ctx, x, y, isP1) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, FINGER_R + 6);
  grad.addColorStop(0, isP1 ? 'rgba(59,130,246,0.5)' : 'rgba(239,68,68,0.5)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, FINGER_R + 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, FINGER_R, 0, Math.PI * 2);
  ctx.strokeStyle = isP1 ? '#60a5fa' : '#f87171';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fillStyle = isP1 ? '#93c5fd' : '#fca5a5';
  ctx.fill();

  ctx.font = 'bold 10px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(isP1 ? 'P1' : 'P2', x, y - FINGER_R - 4);
}

// Big pixel-style score numbers
function drawBigScore(ctx, score, x, y, color) {
  ctx.font = 'bold 48px sans-serif';
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillText(score, x + 2, y + 2);
  // Main
  ctx.fillStyle = color;
  ctx.fillText(score, x, y);
}

export default function GameCanvas({ onHome }) {
  const canvasRef = useRef(null);
  const overlayRef = useRef(null);
  const videoRef = useRef(null);
  const { p1, p2, landmarks, ready, start } = useHands();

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
  const lastSideRef = useRef(null); // track which side last hit ball for rally counting

  const prevP1 = useRef({ x: STAGE.W * 0.25, y: STAGE.H * 0.5 });
  const prevP2 = useRef({ x: STAGE.W * 0.75, y: STAGE.H * 0.5 });
  const curP1 = useRef({ x: STAGE.W * 0.25, y: STAGE.H * 0.5, active: false });
  const curP2 = useRef({ x: STAGE.W * 0.75, y: STAGE.H * 0.5, active: false });

  // AI state
  const aiPos = useRef({ x: STAGE.W * 0.75, y: STAGE.H * 0.4 });
  const useAI = useRef(false);

  const [scale, setScale] = useState(1);

  useEffect(() => {
    function resize() {
      const maxW = window.innerWidth - 32;
      const maxH = window.innerHeight - 120;
      setScale(Math.max(Math.min(maxW / STAGE.W, maxH / STAGE.H), 1));
    }
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    if (videoRef.current) start(videoRef.current);
  }, [start]);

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

    tickClouds();
    updateParticles();
    updateRallyMessage();

    if (scorePauseRef.current > 0) {
      scorePauseRef.current--;
      if (scorePauseRef.current === 0) {
        setMessage(null);
        ballRef.current.reset(serveLeftRef.current);
        clearTrail();
      }
      return;
    }

    const ball = ballRef.current;
    const h1 = p1.current;
    const h2 = p2.current;

    // Detect single-player mode: only P1 hand visible → enable AI for P2
    useAI.current = h1.active && !h2.active;

    // P1 finger position
    const f1 = {
      x: h1.active ? h1.x * STAGE.W : curP1.current.x,
      y: h1.active ? h1.y * STAGE.H : curP1.current.y,
    };
    f1.x = Math.max(FINGER_R, Math.min(NET.X - NET.W / 2 - FINGER_R, f1.x));

    // P2 finger position (AI or real hand)
    let f2;
    if (useAI.current) {
      const newAi = updateAI(ball, aiPos.current);
      aiPos.current = newAi;
      f2 = { x: newAi.x, y: newAi.y };
    } else {
      f2 = {
        x: h2.active ? h2.x * STAGE.W : curP2.current.x,
        y: h2.active ? h2.y * STAGE.H : curP2.current.y,
      };
    }
    f2.x = Math.max(NET.X + NET.W / 2 + FINGER_R, Math.min(STAGE.W - FINGER_R, f2.x));

    // P1 collision
    if (h1.active || false) {
      const hit = collideBallFinger(ball, f1, prevP1.current);
      if (hit) {
        ball.vx = hit.vx; ball.vy = hit.vy;
        ball.x = hit.px; ball.y = hit.py;
        playHit();
        spawnParticles(hit.px, hit.py, '#60a5fa', 6);
        if (lastSideRef.current === 'right') { addRally(); playRally(); }
        lastSideRef.current = 'left';
      }
    }

    // P2 collision (AI or real)
    {
      const hit = collideBallFinger(ball, f2, prevP2.current);
      if (hit) {
        ball.vx = hit.vx; ball.vy = hit.vy;
        ball.x = hit.px; ball.y = hit.py;
        playHit();
        spawnParticles(hit.px, hit.py, '#f87171', 6);
        if (lastSideRef.current === 'left') { addRally(); playRally(); }
        lastSideRef.current = 'right';
      }
    }

    prevP1.current = { x: f1.x, y: f1.y };
    prevP2.current = { x: f2.x, y: f2.y };
    curP1.current = { ...f1, active: h1.active };
    curP2.current = { ...f2, active: h2.active || useAI.current };

    // Ball trail
    pushTrail(ball.x, ball.y);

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

      playScore();
      triggerShake(8, 4);
      spawnParticles(ball.x, ball.y, '#facc15', 12);
      resetRally();
      lastSideRef.current = null;

      if (s.left >= WIN_SCORE || s.right >= WIN_SCORE) {
        playWin();
        setGameOver(true);
        return;
      }
      scorePauseRef.current = 60;
    }

    // Finger trails
    if (curP1.current.active) pushFingerTrail('p1', f1.x, f1.y);
    if (curP2.current.active) pushFingerTrail('p2', f2.x, f2.y);

    tickFrame();
  }, [p1, p2]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Screen shake
    const shake = getShakeOffset();
    ctx.save();
    ctx.translate(shake.x, shake.y);

    drawBackground(ctx);

    // Ball trail (behind ball)
    drawTrail(ctx, ballRef.current.r);

    // Finger trails
    drawFingerTrail(ctx, 'p1', '#60a5fa');
    drawFingerTrail(ctx, 'p2', '#f87171');

    // Finger pointers
    const c1 = curP1.current;
    const c2 = curP2.current;
    if (c1.active) drawFingerPointer(ctx, c1.x, c1.y, true);
    if (c2.active) drawFingerPointer(ctx, c2.x, c2.y, false);

    drawBall(ctx, ballRef.current);

    // Particles on top
    drawParticles(ctx);

    // Big score numbers (corners)
    drawBigScore(ctx, scoreRef.current.left, 50, 8, '#ef4444');
    drawBigScore(ctx, scoreRef.current.right, STAGE.W - 50, 8, '#ef4444');

    // Rally message
    const rallyMsg = getRallyMessage();
    if (rallyMsg) {
      ctx.font = 'bold 20px sans-serif';
      ctx.fillStyle = '#facc15';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(rallyMsg, STAGE.W / 2, STAGE.H / 2 - 40);
    }

    ctx.restore(); // end shake

    // Overlay: camera + hand skeleton
    const overlay = overlayRef.current;
    if (overlay) {
      const octx = overlay.getContext('2d');
      octx.clearRect(0, 0, overlay.width, overlay.height);

      if (videoRef.current && videoRef.current.readyState >= 2) {
        octx.save();
        octx.globalAlpha = 0.2;
        octx.translate(overlay.width, 0);
        octx.scale(-1, 1);
        octx.drawImage(videoRef.current, 0, 0, overlay.width, overlay.height);
        octx.restore();
      }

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
    ballRef.current.reset(true);
    resetAI();
    resetRally();
    clearTrail();
    lastSideRef.current = null;
  };

  const displayW = Math.round(STAGE.W * scale);
  const displayH = Math.round(STAGE.H * scale);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: displayW, height: displayH }}>
        <canvas
          ref={canvasRef}
          width={STAGE.W}
          height={STAGE.H}
          className="absolute inset-0 rounded-lg"
          style={{ width: displayW, height: displayH, imageRendering: 'pixelated' }}
        />
        <canvas
          ref={overlayRef}
          width={640}
          height={360}
          className="absolute inset-0 rounded-lg"
          style={{ width: displayW, height: displayH, pointerEvents: 'none' }}
        />
        <div className="absolute inset-0" style={{ width: displayW, height: displayH }}>
          <Hud
            message={message}
            gameOver={gameOver}
            paused={paused}
            scoreLeft={scoreLeft}
            scoreRight={scoreRight}
            onRestart={handleRestart}
            onPause={togglePause}
            onHome={onHome}
            scale={scale}
          />
        </div>
        {paused && !gameOver && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg"
               style={{ width: displayW, height: displayH }}>
            <div className="flex flex-col items-center gap-4">
              <p className="text-white font-bold text-4xl">일시정지</p>
              <div className="flex gap-3">
                <button onClick={togglePause}
                  className="px-6 py-3 bg-green-500 hover:bg-green-400 text-white font-bold text-xl rounded-xl cursor-pointer">
                  계속하기
                </button>
                <button onClick={onHome}
                  className="px-6 py-3 bg-slate-600 hover:bg-slate-500 text-white font-bold text-xl rounded-xl cursor-pointer">
                  홈으로
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <video ref={videoRef} className="hidden" playsInline muted />
      {!ready && (
        <p className="text-yellow-400 text-sm animate-pulse">
          카메라 연결 중... (카메라 권한을 허용해주세요)
        </p>
      )}
    </div>
  );
}
