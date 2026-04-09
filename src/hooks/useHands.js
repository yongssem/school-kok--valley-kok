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
  const cameraRef = useRef(null);

  const start = useCallback(async (videoEl) => {
    const { Hands, Camera } = await loadMediaPipe();

    const hands = new Hands({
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
      if (!ready) setReady(true);
    });

    const camera = new Camera(videoEl, {
      onFrame: async () => {
        await hands.send({ image: videoEl });
      },
      width: 320,
      height: 240,
    });
    camera.start();
    cameraRef.current = camera;
  }, [ready]);

  return { p1: p1Ref, p2: p2Ref, landmarks: landmarksRef, ready, start };
}
