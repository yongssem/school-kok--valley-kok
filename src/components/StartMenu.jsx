import { useState, useEffect } from 'react';

export default function StartMenu({ onStart, ready, p1Active }) {
  // Poll hand active state for reactivity
  const [handDetected, setHandDetected] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setHandDetected(p1Active), 200);
    return () => clearInterval(id);
  }, [p1Active]);

  const canStart = ready;

  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] gap-6 px-6 max-w-lg mx-auto">

      {/* Title */}
      <div className="text-center">
        <h1 className="font-title text-7xl text-yellow-300 drop-shadow-lg tracking-wide">
          배구콕!
        </h1>
        <p className="font-title text-xl text-sky-300 mt-2">
          손가락으로 공을 쳐라!
        </p>
      </div>

      {/* Animated ball icon */}
      <div className="relative w-20 h-20 animate-bounce">
        <div className="w-20 h-20 rounded-full bg-white border-4 border-red-400 flex items-center justify-center shadow-xl">
          <div className="w-12 h-1 bg-red-400 rounded-full absolute" />
          <div className="w-1 h-12 bg-blue-400 rounded-full absolute" />
        </div>
      </div>

      {/* Camera status */}
      <div className={`flex items-center gap-3 px-5 py-3 rounded-2xl border ${
        ready
          ? 'bg-green-500/10 border-green-500/30'
          : 'bg-yellow-500/10 border-yellow-500/30 animate-pulse'
      }`}>
        <div className={`w-3 h-3 rounded-full ${ready ? 'bg-green-400' : 'bg-yellow-400'}`} />
        <p className={`font-title text-sm ${ready ? 'text-green-400' : 'text-yellow-400'}`}>
          {!ready
            ? '카메라 연결 중...'
            : handDetected
              ? '손 인식 완료! 게임을 시작하세요!'
              : '카메라 준비 완료 — 손을 보여주세요!'
          }
        </p>
      </div>

      {/* How to play — step cards */}
      <div className="w-full space-y-3">
        <div className="flex items-center gap-4 bg-slate-800/60 rounded-2xl px-5 py-4 backdrop-blur">
          <div className="text-3xl w-12 h-12 bg-sky-500/20 rounded-xl flex items-center justify-center shrink-0">
            <span className="font-title text-sky-400">1</span>
          </div>
          <div>
            <p className="font-title text-white text-lg">카메라를 켜세요</p>
            <p className="text-slate-400 text-sm">화면에 손이 보이면 준비 완료!</p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-slate-800/60 rounded-2xl px-5 py-4 backdrop-blur">
          <div className="text-3xl w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center shrink-0">
            <span className="font-title text-yellow-400">2</span>
          </div>
          <div>
            <p className="font-title text-white text-lg">검지 손가락을 세워요</p>
            <p className="text-slate-400 text-sm">검지가 공을 치는 라켓이에요!</p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-slate-800/60 rounded-2xl px-5 py-4 backdrop-blur">
          <div className="text-3xl w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center shrink-0">
            <span className="font-title text-green-400">3</span>
          </div>
          <div>
            <p className="font-title text-white text-lg">공을 쳐서 넘기면 끝!</p>
            <p className="text-slate-400 text-sm">상대 바닥에 떨어뜨리면 득점! 15점 먼저 내면 승리</p>
          </div>
        </div>
      </div>

      {/* Player info */}
      <div className="flex gap-6 text-center">
        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl px-5 py-3">
          <p className="font-title text-blue-400 text-lg">왼손</p>
          <p className="text-slate-400 text-xs mt-1">P1 (파란쪽)</p>
        </div>
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-5 py-3">
          <p className="font-title text-red-400 text-lg">오른손</p>
          <p className="text-slate-400 text-xs mt-1">P2 (빨간쪽)</p>
        </div>
      </div>

      <p className="text-slate-500 text-xs text-center">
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
  );
}
