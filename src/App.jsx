import { useState } from 'react';
import StartMenu from './components/StartMenu.jsx';
import GameCanvas from './components/GameCanvas.jsx';

export default function App() {
  const [screen, setScreen] = useState('menu'); // menu | playing

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <main className="flex-1 flex items-center justify-center p-4">
        {screen === 'menu' && <StartMenu onStart={() => setScreen('playing')} />}
        {screen === 'playing' && (
          <GameCanvas onHome={() => setScreen('menu')} />
        )}
      </main>
      <footer className="text-center text-xs text-slate-500 py-6">
        © 2026 무궁무진클래스 · 용쌤 ·{" "}
        <a href="https://mumuclass.kr" className="hover:text-slate-300">mumuclass.kr</a>
      </footer>
    </div>
  );
}
