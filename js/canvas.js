// js/canvas.js

let canvas, ctx;
let isDrawing = false;
let lastPos   = null;

let brushColor = '#ff4444';
let brushSize  = 8;
let eraseSize  = 40;

// For move/drag
let allStrokes      = [];
let currentStroke   = [];
let isDragging      = false;
let dragStartPinch  = null;
let dragStartOffset = { x: 0, y: 0 };
let canvasOffset    = { x: 0, y: 0 };

export function initCanvas(canvasEl) {
  canvas = canvasEl;
  ctx    = canvas.getContext('2d');
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  clearCanvas();
}

export function updateCanvas(mode, pos) {
  const px = pos.x * canvas.width;
  const py = pos.y * canvas.height;

  if (mode === 'draw') {
    // ── save any drag state ──
    isDragging     = false;
    dragStartPinch = null;

    // ── add point to current stroke ──
    currentStroke.push({ x: px - canvasOffset.x, y: py - canvasOffset.y });
    isDrawing = true;
    redrawAll();

  } else if (mode === 'erase') {
    // ── finish any open stroke ──
    finishStroke();
    isDragging     = false;
    dragStartPinch = null;

    // ── remove points near eraser ──
    const ex = px - canvasOffset.x;
    const ey = py - canvasOffset.y;
    allStrokes = allStrokes
      .map(s => ({
        ...s,
        points: s.points.filter(p => Math.hypot(p.x - ex, p.y - ey) > eraseSize)
      }))
      .filter(s => s.points.length > 1);

    redrawAll();

  } else if (mode === 'move') {
    // ── finish any open stroke ──
    finishStroke();

    if (!isDragging) {
      // first frame of fist: record where we started
      isDragging      = true;
      dragStartPinch  = { x: px, y: py };
      dragStartOffset = { ...canvasOffset };
    } else {
      // shift the whole canvas by how much fist moved
      canvasOffset.x = dragStartOffset.x + (px - dragStartPinch.x);
      canvasOffset.y = dragStartOffset.y + (py - dragStartPinch.y);
      redrawAll();
    }

  } else {
    // idle — finish stroke
    finishStroke();
    isDragging     = false;
    dragStartPinch = null;
  }
}

function finishStroke() {
  if (currentStroke.length > 1) {
    allStrokes.push({ points: [...currentStroke], color: brushColor, size: brushSize });
  }
  currentStroke = [];
  isDrawing     = false;
  lastPos       = null;
}

export function clearCanvas() {
  allStrokes    = [];
  currentStroke = [];
  canvasOffset  = { x: 0, y: 0 };
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

export function setBrushColor(color) { brushColor = color; }
export function setBrushSize(size)   { brushSize = Number(size); }

// ── Redraw everything ────────────────────────────────────────────────────────

function redrawAll() {
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(canvasOffset.x, canvasOffset.y);

  for (const stroke of allStrokes) {
    drawStrokePoints(stroke.points, stroke.color, stroke.size);
  }

  if (currentStroke.length > 1) {
    drawStrokePoints(currentStroke, brushColor, brushSize);
  }

  ctx.restore();
}

// ── Draw a smooth stroke ─────────────────────────────────────────────────────

function drawStrokePoints(points, color, size) {
  if (points.length < 2) return;

  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth   = size;
  ctx.lineCap     = 'round';
  ctx.lineJoin    = 'round';

  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
  }
  ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
  ctx.stroke();
}

// ── Resize ───────────────────────────────────────────────────────────────────

function resizeCanvas() {
  if (!canvas) return;
  canvas.width  = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  redrawAll();
}