import { useState, useRef, useEffect } from 'react';
import StartMenu from './components/StartMenu.jsx';
import GameCanvas from './components/GameCanvas.jsx';
import { useHands } from './hooks/useHands.js';

export default function App() {
  const [screen, setScreen] = useState('menu');
  const [mode, setMode] = useState('1p');
  const hands = useHands();
  const { start } = hands;
  const videoRef = useRef(null);

  useEffect(() => {
    if (!videoRef.current) return;
    return start(videoRef.current);
  }, [start]);

  const handleStart = (selectedMode) => {
    setMode(selectedMode);
    setScreen('playing');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <video ref={videoRef} className="hidden" playsInline muted />

      <main className="flex-1 flex items-center justify-center p-4">
        {screen === 'menu' && (
          <StartMenu
            onStart={handleStart}
            hands={hands}
            videoRef={videoRef}
          />
        )}
        {screen === 'playing' && (
          <GameCanvas
            onHome={() => setScreen('menu')}
            hands={hands}
            videoRef={videoRef}
            mode={mode}
          />
        )}
      </main>
      <footer className="text-center text-xs text-slate-500 py-6">
        © 2026 무궁무진클래스 · 용쌤 ·{" "}
        <a href="https://mumuclass.kr" className="hover:text-slate-300">mumuclass.kr</a>
      </footer>
    </div>
  );
}
