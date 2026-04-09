import { useRef, useState, useCallback } from 'react';

function isFingerCurled(landmarks, tip, pip) {
  return landmarks[tip].y > landmarks[pip].y;
}

function isIndexUp(landmarks) {
  const indexUp = landmarks[8].y < landmarks[6].y;
  const middleCurled = isFingerCurled(landmarks, 12, 10);
  const ringCurled = isFingerCurled(landmarks, 16, 14);
  const pinkyCurled = isFingerCurled(landmarks, 20, 18);
  return indexUp && middleCurled && ringCurled && pinkyCurled;
}

function isFist(landmarks) {
  return (
    isFingerCurled(landmarks, 8, 6) &&
    isFingerCurled(landmarks, 12, 10) &&
    isFingerCurled(landmarks, 16, 14) &&
    isFingerCurled(landmarks, 20, 18)
  );
}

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
  const leftHandRef = useRef({ active: false, x: 0.25, y: 0.5, jump: false, fist: false });
  const rightHandRef = useRef({ active: false, x: 0.75, y: 0.5, jump: false, fist: false });
  const landmarksRef = useRef([]); // raw landmarks for overlay drawing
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
      leftHandRef.current = { active: false, x: 0.25, y: 0.5, jump: false, fist: false };
      rightHandRef.current = { active: false, x: 0.75, y: 0.5, jump: false, fist: false };

      // Store raw landmarks for overlay rendering
      const rawLandmarks = [];

      if (results.multiHandLandmarks && results.multiHandedness) {
        for (let i = 0; i < results.multiHandLandmarks.length; i++) {
          const landmarks = results.multiHandLandmarks[i];
          const label = results.multiHandedness[i].label;
          const indexTip = landmarks[8]; // index finger tip — character follows this

          const handData = {
            active: true,
            x: indexTip.x,
            y: indexTip.y,
            jump: isIndexUp(landmarks),
            fist: isFist(landmarks),
          };

          rawLandmarks.push({ landmarks, label, jump: handData.jump, fist: handData.fist });

          // Mirror correction: MediaPipe "Right" = user's left hand = P1
          if (label === 'Right') {
            leftHandRef.current = handData;
          } else {
            rightHandRef.current = handData;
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

  return {
    leftHand: leftHandRef,
    rightHand: rightHandRef,
    landmarks: landmarksRef,
    ready,
    start,
  };
}
