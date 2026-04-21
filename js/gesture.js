// js/gesture.js

import { distance } from './utils.js';

const STABILITY_FRAMES = 4;

let lastGesture  = 'idle';
let gestureBuffer = [];

export function detectGesture(landmarks) {
  if (!landmarks || landmarks.length < 21) return 'idle';

  const raw = classifyRawGesture(landmarks);

  gestureBuffer.push(raw);
  if (gestureBuffer.length > STABILITY_FRAMES) gestureBuffer.shift();

  const allSame = gestureBuffer.every(g => g === gestureBuffer[0]);
  if (allSame && gestureBuffer.length === STABILITY_FRAMES) {
    lastGesture = gestureBuffer[0];
  }

  return lastGesture;
}

function classifyRawGesture(lm) {
  const thumbUp  = isFingerUp(lm, 4,  3);   // thumb  tip vs thumb IP
  const indexUp  = isFingerUp(lm, 8,  6);   // index  tip vs PIP
  const middleUp = isFingerUp(lm, 12, 10);  // middle tip vs PIP
  const ringUp   = isFingerUp(lm, 16, 14);  // ring   tip vs PIP
  const pinkyUp  = isFingerUp(lm, 20, 18);  // pinky  tip vs PIP

  // ✍️  DRAW — index + middle fingers up, ring + pinky + thumb down
  if (indexUp && middleUp && !ringUp && !pinkyUp) {
    return 'draw';
  }

  // ✊  MOVE — ALL fingers closed (fist)
  if (!indexUp && !middleUp && !ringUp && !pinkyUp) {
    return 'move';
  }

  // 🖐  ERASE — ALL fingers open
  if (indexUp && middleUp && ringUp && pinkyUp) {
    return 'erase';
  }

  return 'idle';
}

// Finger is UP if its tip is higher on screen than its PIP joint
// (smaller y = higher on screen in MediaPipe)
function isFingerUp(lm, tipIdx, pipIdx) {
  return lm[tipIdx].y < lm[pipIdx].y;
}