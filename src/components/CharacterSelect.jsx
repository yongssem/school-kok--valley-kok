import { useState } from 'react';

const CHARACTERS = [
  { id: 'boy_blue', label: '남학생', team: 'blue', emoji: '' },
  { id: 'girl_blue', label: '여학생', team: 'blue', emoji: '' },
  { id: 'boy_red', label: '남학생', team: 'red', emoji: '' },
  { id: 'girl_red', label: '여학생', team: 'red', emoji: '' },
];

function CharCard({ char, selected, onClick }) {
  const teamColor = char.team === 'blue' ? 'border-blue-400 bg-blue-900/30' : 'border-red-400 bg-red-900/30';
  const selColor = selected ? 'ring-4 ring-yellow-400' : '';
  const shirtColor = char.team === 'blue' ? 'bg-blue-500' : 'bg-red-500';

  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 ${teamColor} ${selColor} transition-all cursor-pointer hover:scale-105`}
    >
      {/* Pixel art character preview */}
      <div className="w-16 h-20 relative flex items-end justify-center">
        {/* Head */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2">
          <div className="w-8 h-8 bg-[#fdd] rounded-sm relative">
            {/* Hair */}
            <div className={`absolute -top-1 left-0 w-8 ${char.id.includes('girl') ? 'h-4' : 'h-3'} ${char.id.includes('girl') ? 'bg-[#654]' : 'bg-[#432]'} rounded-t-sm`} />
            {/* Eyes */}
            <div className="absolute top-3 left-2 w-1.5 h-1.5 bg-slate-800 rounded-full" />
          </div>
        </div>
        {/* Body */}
        <div className={`absolute top-8 left-1/2 -translate-x-1/2 w-8 h-6 ${shirtColor} rounded-sm`} />
        {/* Legs */}
        <div className="absolute top-14 left-1/2 -translate-x-1/2 flex gap-1">
          <div className="w-3 h-5 bg-slate-600 rounded-b-sm" />
          <div className="w-3 h-5 bg-slate-600 rounded-b-sm" />
        </div>
      </div>
      <span className="text-white font-bold text-sm">{char.label}</span>
      <span className={`text-xs ${char.team === 'blue' ? 'text-blue-300' : 'text-red-300'}`}>
        {char.team === 'blue' ? '파란팀' : '빨간팀'}
      </span>
    </button>
  );
}

export default function CharacterSelect({ onConfirm }) {
  const [p1, setP1] = useState('boy_blue');
  const [p2, setP2] = useState('boy_red');

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] gap-8">
      <h2 className="text-3xl font-bold text-white">캐릭터 선택</h2>

      {/* P1 */}
      <div>
        <p className="text-yellow-400 font-bold mb-3 text-center">P1 (왼손)</p>
        <div className="flex gap-3">
          {CHARACTERS.map((c) => (
            <CharCard key={c.id} char={c} selected={p1 === c.id} onClick={() => setP1(c.id)} />
          ))}
        </div>
      </div>

      {/* P2 */}
      <div>
        <p className="text-cyan-400 font-bold mb-3 text-center">P2 (오른손)</p>
        <div className="flex gap-3">
          {CHARACTERS.map((c) => (
            <CharCard key={c.id} char={c} selected={p2 === c.id} onClick={() => setP2(c.id)} />
          ))}
        </div>
      </div>

      <button
        onClick={() => onConfirm(p1, p2)}
        className="px-8 py-3 bg-green-500 hover:bg-green-400 text-white font-bold text-xl rounded-xl transition-colors shadow-lg cursor-pointer"
      >
        게임 시작!
      </button>
    </div>
  );
}
