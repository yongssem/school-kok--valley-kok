import { useState, useRef, useEffect } from 'react';
import StartMenu from './components/StartMenu.jsx';
import GameCanvas from './components/GameCanvas.jsx';
import { useHands } from './hooks/useHands.js';

export default function App() {
  const [screen, setScreen] = useState('menu');
  const hands = useHands();
  const videoRef = useRef(null);

  // Start camera once on mount
  useEffect(() => {
    if (videoRef.current) hands.start(videoRef.current);
  }, [hands.start]);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Shared hidden video for MediaPipe */}
      <video ref={videoRef} className="hidden" playsInline muted />

      <main className="flex-1 flex items-center justify-center p-4">
        {screen === 'menu' && (
          <StartMenu
            onStart={() => setScreen('playing')}
            ready={hands.ready}
            p1Active={hands.p1.current.active}
          />
        )}
        {screen === 'playing' && (
          <GameCanvas onHome={() => setScreen('menu')} hands={hands} videoRef={videoRef} />
        )}
      </main>
      <footer className="text-center text-xs text-slate-500 py-6">
        © 2026 무궁무진클래스 · 용쌤 ·{" "}
        <a href="https://mumuclass.kr" className="hover:text-slate-300">mumuclass.kr</a>
      </footer>
    </div>
  );
}
