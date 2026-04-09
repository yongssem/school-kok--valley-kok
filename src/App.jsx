import { useState } from 'react';
import StartMenu from './components/StartMenu.jsx';
import CharacterSelect from './components/CharacterSelect.jsx';
import GameCanvas from './components/GameCanvas.jsx';

export default function App() {
  const [screen, setScreen] = useState('menu'); // menu | charSelect | playing
  const [p1Char, setP1Char] = useState('boy_blue');
  const [p2Char, setP2Char] = useState('boy_red');

  const handleStart = () => setScreen('charSelect');

  const handleConfirm = (c1, c2) => {
    setP1Char(c1);
    setP2Char(c2);
    setScreen('playing');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <main className="flex-1 flex items-center justify-center p-4">
        {screen === 'menu' && <StartMenu onStart={handleStart} />}
        {screen === 'charSelect' && <CharacterSelect onConfirm={handleConfirm} />}
        {screen === 'playing' && (
          <GameCanvas
            p1Char={p1Char}
            p2Char={p2Char}
            onGameOver={() => setScreen('menu')}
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
