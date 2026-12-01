import { useRef, useState, useCallback } from 'react';

async function loadMediaPipe() {
  const handsModule = await import(
    /* @vite-ignore */
    'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js'
  );
  const cameraModule = await import(
    /* @vite-ignore */
    'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js'
  );
  return {
    Hands: handsModule.Hands || window.Hands,
    Camera: cameraModule.Camera || window.Camera,
  };
}

export function useHands() {
  const [ready, setReady] = useState(false);
  // Each pointer: { active, x, y } — normalized 0~1, mirrored
  const p1Ref = useRef({ active: false, x: 0.25, y: 0.5 });
  const p2Ref = useRef({ active: false, x: 0.75, y: 0.5 });
  const landmarksRef = useRef([]);
  const [cameraError, setCameraError] = useState(null);

  const start = useCallback((videoEl) => {
    let stopped = false;
    let hasResults = false;
    let camera;
    let hands;

    async function stopCamera() {
      try {
        await camera?.stop();
      } finally {
        await hands?.close();
      }
    }

    function reportFailure(error) {
      if (stopped) return;
      stopped = true;
      setReady(false);
      setCameraError(error?.name === 'NotAllowedError'
        ? '브라우저에서 카메라 권한을 허용한 뒤 새로고침해 주세요.'
        : '카메라를 시작할 수 없어요. 연결 상태를 확인한 뒤 새로고침해 주세요.');
      void stopCamera().catch(() => {});
    }

    async function connectCamera() {
      const { Hands, Camera } = await loadMediaPipe();
      if (stopped) return;
      hands = new Hands({
        locateFile: (file) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });

      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 0,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.5,
      });

      hands.onResults((results) => {
        if (stopped) return;
        p1Ref.current = { active: false, x: 0.25, y: 0.5 };
        p2Ref.current = { active: false, x: 0.75, y: 0.5 };
        const rawLandmarks = [];

        if (results.multiHandLandmarks && results.multiHandedness) {
          for (let i = 0; i < results.multiHandLandmarks.length; i++) {
            const lm = results.multiHandLandmarks[i];
            const label = results.multiHandedness[i].label;
            const tip = lm[8]; // index finger tip

            const data = {
              active: true,
              x: 1 - tip.x, // mirror
              y: tip.y,
            };

            rawLandmarks.push({ landmarks: lm, label });

            // MediaPipe "Right" = user's left hand = P1
            if (label === 'Right') {
              p1Ref.current = data;
            } else {
              p2Ref.current = data;
            }
          }
        }

        landmarksRef.current = rawLandmarks;
        if (!hasResults) {
          hasResults = true;
          setReady(true);
        }
      });

      camera = new Camera(videoEl, {
        onFrame: async () => {
          if (stopped) return;
          try {
            await hands.send({ image: videoEl });
          } catch (error) {
            reportFailure(error);
          }
        },
        width: 320,
        height: 240,
      });
      await camera.start();
      if (stopped) await camera.stop();
    }

    void connectCamera().catch(reportFailure);
    return () => {
      if (stopped) return;
      stopped = true;
      void stopCamera().catch(() => {});
    };
  }, []);

  return { p1: p1Ref, p2: p2Ref, landmarks: landmarksRef, ready, cameraError, start };
}
