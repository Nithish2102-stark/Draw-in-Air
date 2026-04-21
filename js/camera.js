// js/camera.js
// Sets up the webcam — RIGHT HAND ONLY

export async function startCamera(videoEl, overlayEl, onResults) {
  const overlayCtx = overlayEl.getContext('2d');

  const hands = new Hands({
    locateFile: (file) =>
      `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
  });

  hands.setOptions({
    maxNumHands: 2,              // detect up to 2 so we can pick the right one
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.6,
  });

  hands.onResults((results) => {
    overlayEl.width  = videoEl.videoWidth  || overlayEl.offsetWidth;
    overlayEl.height = videoEl.videoHeight || overlayEl.offsetHeight;
    overlayCtx.clearRect(0, 0, overlayEl.width, overlayEl.height);

    let rightHandLandmarks = null;

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      // Loop through all detected hands
      for (let i = 0; i < results.multiHandLandmarks.length; i++) {
        const landmarks  = results.multiHandLandmarks[i];
        const handedness = results.multiHandedness[i]; // {label: "Left" or "Right"}

        // ⚠️ Because video is MIRRORED:
        //    MediaPipe "Left"  = your actual RIGHT hand
        //    MediaPipe "Right" = your actual LEFT hand
        if (handedness.label === 'Left') {
          rightHandLandmarks = landmarks;

          // Draw skeleton only for the right hand
          drawConnectors(overlayCtx, landmarks, HAND_CONNECTIONS, {
            color: '#00ff88',
            lineWidth: 2,
          });
          drawLandmarks(overlayCtx, landmarks, {
            color: '#ff0066',
            lineWidth: 1,
            radius: 4,
          });
        }
      }
    }

    // Pass right hand data (or null if not found)
    onResults(rightHandLandmarks);
  });

  const camera = new Camera(videoEl, {
    onFrame: async () => {
      await hands.send({ image: videoEl });
    },
    width: 640,
    height: 480,
  });

  await camera.start();
  console.log('Camera started ✓ (Right hand only)');
}