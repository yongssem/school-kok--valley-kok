import { useRef, useEffect, useCallback, useState } from 'react';
import { STAGE, NET, WIN_SCORE } from '../game/constants.js';
import { Player } from '../game/player.js';
import { Ball } from '../game/ball.js';
import { collideBallPlayer } from '../game/physics.js';
import { drawPlayer, drawBall, drawBackground, tickFrame } from '../game/sprites.js';
import { useHands } from '../hooks/useHands.js';
import { useGameLoop } from '../hooks/useGameLoop.js';
import Hud from './Hud.jsx';

export default function GameCanvas({ p1Char, p2Char, onGameOver }) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const { leftHand, rightHand, ready, start } = useHands();

  const p1Ref = useRef(new Player(true));
  const p2Ref = useRef(new Player(false));
  const ballRef = useRef(new Ball());

  const [scoreLeft, setScoreLeft] = useState(0);
  const [scoreRight, setScoreRight] = useState(0);
  const [message, setMessage] = useState(null);
  const [gameOver, setGameOver] = useState(false);

  const scoreRef = useRef({ left: 0, right: 0 });
  const pauseRef = useRef(0);
  const serveLeftRef = useRef(true);

  // Set character types
  useEffect(() => {
    p1Ref.current.charType = p1Char;
    p2Ref.current.charType = p2Char;
  }, [p1Char, p2Char]);

  // Start camera
  useEffect(() => {
    if (videoRef.current) {
      start(videoRef.current);
    }
  }, [start]);

  const update = useCallback(() => {
    if (pauseRef.current > 0) {
      pauseRef.current--;
      if (pauseRef.current === 0) {
        setMessage(null);
        // Reset positions
        const ball = ballRef.current;
        const p1 = p1Ref.current;
        const p2 = p2Ref.current;
        p1.reset();
        p2.reset();
        ball.reset(serveLeftRef.current);
      }
      return;
    }

    const p1 = p1Ref.current;
    const p2 = p2Ref.current;
    const ball = ballRef.current;

    // Read hand input
    const lh = leftHand.current;
    const rh = rightHand.current;

    if (lh.active) {
      // Map hand x (0~1, mirrored) to left side of stage
      p1.targetX = (1 - lh.x) * (NET.X - NET.W / 2);
      if (lh.jump) p1.jump();
      p1.fist = lh.fist;
      if (lh.fist && p1.jumping) p1.spike = true;
      if (lh.fist && !p1.jumping) p1.dive();
    }

    if (rh.active) {
      // Map hand x (0~1, mirrored) to right side of stage
      p2.targetX = NET.X + NET.W / 2 + (1 - rh.x) * (STAGE.W - NET.X - NET.W / 2);
      if (rh.jump) p2.jump();
      p2.fist = rh.fist;
      if (rh.fist && p2.jumping) p2.spike = true;
      if (rh.fist && !p2.jumping) p2.dive();
    }

    p1.update();
    p2.update();

    // Ball-player collision
    const hit1 = collideBallPlayer(ball, p1);
    if (hit1) {
      ball.vx = hit1.vx;
      ball.vy = hit1.vy;
    }
    const hit2 = collideBallPlayer(ball, p2);
    if (hit2) {
      ball.vx = hit2.vx;
      ball.vy = hit2.vy;
    }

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

      pauseRef.current = 60; // 1 second pause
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
  }, []);

  const { startLoop, stopLoop } = useGameLoop(update, render);

  // Start game loop once ready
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
    pauseRef.current = 0;
    serveLeftRef.current = true;
    p1Ref.current.reset();
    p2Ref.current.reset();
    ballRef.current.reset(true);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative" style={{ width: STAGE.W, height: STAGE.H }}>
        <canvas
          ref={canvasRef}
          width={STAGE.W}
          height={STAGE.H}
          className="border-2 border-slate-600 rounded-lg"
          style={{ imageRendering: 'pixelated' }}
        />
        <Hud
          scoreLeft={scoreLeft}
          scoreRight={scoreRight}
          message={message}
          gameOver={gameOver}
          onRestart={handleRestart}
        />
      </div>

      {/* Hidden video for MediaPipe */}
      <video
        ref={videoRef}
        className="hidden"
        playsInline
        muted
      />

      {!ready && (
        <p className="text-yellow-400 text-sm animate-pulse">
          카메라 연결 중... (카메라 권한을 허용해주세요)
        </p>
      )}
    </div>
  );
}
