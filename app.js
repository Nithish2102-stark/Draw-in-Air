// app.js  ← lives in the ROOT folder, NOT inside js/
// This is the "conductor" — it connects camera, gesture, and canvas

import { startCamera }   from './js/camera.js';
import { detectGesture } from './js/gesture.js';
import { initCanvas, updateCanvas, clearCanvas, setBrushColor, setBrushSize } from './js/canvas.js';
import { smoothPosition } from './js/utils.js';

// ─── Grab DOM elements ───────────────────────────────────────────────────────
const videoEl    = document.getElementById('webcam');
const overlayEl  = document.getElementById('overlay-canvas');
const drawCanvas = document.getElementById('draw-canvas');
const modeName   = document.getElementById('mode-name');
const clearBtn   = document.getElementById('clear-btn');
const colorPick  = document.getElementById('color-picker');
const brushRange = document.getElementById('brush-size');

// ─── Position smoothing history ─────────────────────────────────────────────
const posHistory = [];

// ─── Initialize canvas ──────────────────────────────────────────────────────
initCanvas(drawCanvas);

// ─── Toolbar event listeners ────────────────────────────────────────────────
clearBtn.addEventListener('click', () => clearCanvas());

colorPick.addEventListener('input', (e) => {
  setBrushColor(e.target.value);
});

brushRange.addEventListener('input', (e) => {
  setBrushSize(e.target.value);
});

// ─── Frame callback: called by camera.js every frame ────────────────────────
function onHandResults(landmarks) {
  if (!landmarks) {
    // No hand in frame
    setModeDisplay('idle');
    updateCanvas('idle', { x: 0.5, y: 0.5 });
    return;
  }

  // ── Detect gesture ──
  const gesture = detectGesture(landmarks);

  // ── Get index finger tip position (landmark 8) ──
  // MediaPipe gives x, y in 0–1 range (normalized)
  // The video is mirrored, so we flip x: (1 - x)
  const rawPos = {
    x: 1 - landmarks[8].x,  // flip because video is mirrored
    y: landmarks[8].y,
  };

  // ── Smooth the position to reduce jitter ──
  const smoothPos = smoothPosition(posHistory, rawPos, 6);

  // ── Update canvas ──
  updateCanvas(gesture, smoothPos);

  // ── Update the mode label in the status bar ──
  setModeDisplay(gesture);
}

// ─── Update the status bar text and color ───────────────────────────────────
function setModeDisplay(gesture) {
  const labels = {
    draw:  '✏️  Drawing',
    erase: '🧹  Erasing',
    move:  '✋  Moving',
    idle:  '💤  Idle',
  };

  modeName.textContent = labels[gesture] || 'Waiting...';

  // Remove all mode classes, add current one
  modeName.className = '';
  modeName.classList.add(gesture);
}

// ─── Start the camera ────────────────────────────────────────────────────────
startCamera(videoEl, overlayEl, onHandResults)
  .then(() => {
    console.log('Draw Air ready!');
    setModeDisplay('idle');
  })
  .catch((err) => {
    console.error('Camera error:', err);
    modeName.textContent = '❌ Camera blocked – check browser permissions';
  });