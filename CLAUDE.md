# 핸드 배구 (Hand Volleyball)

MediaPipe Hands 제스처로 조종하는 2D 픽셀아트 배구 게임.
무궁무진클래스 오리지널 IP.

## 스택
- React + Vite + Tailwind CSS
- MediaPipe Hands (CDN, `@mediapipe/hands`, `@mediapipe/camera_utils`)
- Canvas 2D (게임 렌더링)
- Firebase Hosting 또는 Vercel 배포
- 도메인: 추후 mumuclass.kr 서브도메인

## 디렉터리
```
src/
  App.jsx              # 라우팅 (메뉴 → 캐릭터 선택 → 게임)
  components/
    StartMenu.jsx      # 시작 화면
    CharacterSelect.jsx # 캐릭터 4종 선택 (남/여 × 2)
    GameCanvas.jsx     # 게임 캔버스 + 루프
    HandTracker.jsx    # MediaPipe 초기화 및 결과 제공
    Hud.jsx            # 점수판, 오버레이
  game/
    physics.js         # 중력, 충돌, 히트 로직 (순수 함수)
    player.js          # Player 클래스
    ball.js            # Ball 클래스
    sprites.js         # 캐릭터별 픽셀아트 드로잉 함수
    constants.js       # 물리 상수 (튜닝 포인트)
  hooks/
    useHands.js        # MediaPipe 래퍼 훅
    useGameLoop.js     # requestAnimationFrame 훅
```

## 물리 엔진 원칙
**모든 물리는 `game/physics.js`의 순수 함수로.** 상태는 Player/Ball 객체에.
- 단위: px, frame (60fps 기준)
- 중력: 양의 y 방향으로 가속도 적용
- 프레임 독립이 아닌 **고정 timestep** (원작 스타일 재현)
- 상수는 전부 `constants.js`에 모아두기 → 용쌤이 직접 튜닝 가능

### 핵심 상수 (constants.js)
```js
export const STAGE = { W: 640, H: 360, GROUND_Y: 330 };
export const NET   = { X: 320, W: 6, TOP_Y: 250 };
export const GRAVITY_PLAYER = 0.42;
export const GRAVITY_BALL   = 0.28;
export const JUMP_VY        = -11;
export const MOVE_LERP      = 0.18;
export const BALL_BOUNCE_WALL = 0.9;
export const BALL_BOUNCE_NET  = 0.7;
export const SPIKE_VX         = 9;
export const SPIKE_VY         = 6;
export const DIVE_VX          = 7;
export const WIN_SCORE        = 15;
```

## 제스처 매핑
| 동작 | 손 제스처 |
|---|---|
| 좌우 이동 | 손 중심(landmark 9) x좌표 → 자기 진영에 매핑 |
| 점프 | 검지만 위 (다른 손가락 접힘) |
| 스파이크 | 공중에서 주먹 |
| 다이빙 | 지상에서 주먹 |

**거울 보정 필수**: MediaPipe `Right` 라벨 = 사용자의 왼손 = P1.
`maxNumHands: 2`, `modelComplexity: 0` (갤탭 성능 대응).

## 캐릭터 시스템
4종 선택 가능 (모두 오리지널 픽셀아트, 코드로 드로잉):
- `boy_blue` — 파란 티셔츠 남학생
- `girl_blue` — 파란 티셔츠 여학생 (긴 머리)
- `boy_red` — 빨간 티셔츠 남학생
- `girl_red` — 빨간 티셔츠 여학생

P1/P2가 각자 시작 전 고르는 구조. `sprites.js`에 캐릭터별 draw 함수.
몸통·팔·다리·머리 부위별 함수로 쪼개서 포즈(idle/run/jump/spike/dive) 재사용.

## 게임 루프 상태
`menu → charSelect → ready → playing → scored → gameover → (restart)`

- `scored`: 60프레임 정지 + "P1 득점!" 표시 후 자동 재개
- 서브권: 마지막 득점자
- 승리: 15점 선취

## Claude Code 작업 원칙
- **CLAUDE.md 무단 생성·수정 금지.** 명시적 요청 시에만.
- 물리값 건드릴 땐 반드시 `constants.js`에서만. 하드코딩 금지.
- MediaPipe 로직은 `useHands.js` 훅에 격리. 게임 로직과 분리.
- 렌더링은 Canvas 2D만. `image-rendering: pixelated` 필수.
- 외부 이미지 에셋 0개 원칙. 캐릭터는 전부 코드 드로잉.
- 푸터: 모든 페이지에 `© 2026 무궁무진클래스 · 용쌤` 자동 적용.
- `--dangerously-skip-permissions` 플래그 사용.

## 저작권
- **원작 피카츄 배구와 무관한 오리지널 프로젝트.** 캐릭터·코드·에셋 전부 자체 제작.
- MediaPipe: Apache 2.0 (사용 가능).

## 배포 전 체크리스트
- [ ] HTTPS 환경 확인 (카메라 권한 필수 조건)
- [ ] 모바일 세로 모드 대응 (가로 강제 또는 반응형)
- [ ] 카메라 권한 거부 시 안내 메시지
- [ ] 갤탭 크롬 실제 테스트
- [ ] 무궁무진클래스 푸터 렌더링 확인
- [ ] SEO 메타태그 + og-image
