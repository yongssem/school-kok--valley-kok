export default function StartMenu({ onStart }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] gap-8">
      <h1 className="text-6xl font-bold text-white tracking-tight">
        배구콕
      </h1>
      <p className="text-slate-400 text-lg">
        손 제스처로 조종하는 2D 픽셀아트 배구
      </p>
      <button
        onClick={onStart}
        className="px-10 py-4 bg-yellow-400 hover:bg-yellow-300 text-slate-900 font-bold text-2xl rounded-xl transition-colors shadow-lg cursor-pointer"
      >
        시작
      </button>
      <div className="text-sm text-slate-500 mt-4 space-y-1">
        <p>카메라 2개의 손으로 P1 / P2를 조종하세요</p>
        <p>검지 올리기 = 점프 | 주먹 = 스파이크/다이빙</p>
      </div>
    </div>
  );
}
