import { useRef, useEffect, useCallback } from 'react';

const FRAME_TIME = 1000 / 60; // ~16.67ms for 60fps

export function useGameLoop(update, render) {
  const rafRef = useRef(null);
  const accRef = useRef(0);
  const lastRef = useRef(0);
  const activeRef = useRef(false);

  const loop = useCallback((timestamp) => {
    if (!activeRef.current) return;

    if (lastRef.current === 0) lastRef.current = timestamp;
    const delta = timestamp - lastRef.current;
    lastRef.current = timestamp;

    accRef.current += delta;

    // Fixed timestep accumulator — cap to avoid spiral of death
    if (accRef.current > FRAME_TIME * 5) {
      accRef.current = FRAME_TIME * 5;
    }

    while (accRef.current >= FRAME_TIME) {
      update();
      accRef.current -= FRAME_TIME;
    }

    render();

    rafRef.current = requestAnimationFrame(loop);
  }, [update, render]);

  const startLoop = useCallback(() => {
    if (activeRef.current) return;
    activeRef.current = true;
    lastRef.current = 0;
    accRef.current = 0;
    rafRef.current = requestAnimationFrame(loop);
  }, [loop]);

  const stopLoop = useCallback(() => {
    activeRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      activeRef.current = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return { startLoop, stopLoop };
}
