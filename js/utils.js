// js/utils.js
// Utility functions used by other modules

/**
 * Smooths a position using a moving average.
 * This prevents the finger tracking from jumping around (jitter).
 *
 * @param {Array} history - array of past {x, y} positions
 * @param {{x, y}} newPoint - the latest detected position
 * @param {number} maxHistory - how many frames to average (default 5)
 * @returns {{x, y}} - the smoothed position
 */
export function smoothPosition(history, newPoint, maxHistory = 5) {
  history.push(newPoint);

  // Keep only the most recent frames
  if (history.length > maxHistory) {
    history.shift(); // remove oldest
  }

  // Average all stored positions
  const avgX = history.reduce((sum, p) => sum + p.x, 0) / history.length;
  const avgY = history.reduce((sum, p) => sum + p.y, 0) / history.length;

  return { x: avgX, y: avgY };
}

/**
 * Calculates the distance between two 2D points.
 * Used to detect pinch gestures.
 *
 * @param {{x, y}} a - first point
 * @param {{x, y}} b - second point
 * @returns {number} - distance in pixels (0 to 1 range if normalized)
 */
export function distance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Maps a value from one range to another range.
 * Example: map(0.5, 0, 1, 0, 800) → 400
 *
 * @param {number} value - input value
 * @param {number} inMin - input minimum
 * @param {number} inMax - input maximum
 * @param {number} outMin - output minimum
 * @param {number} outMax - output maximum
 * @returns {number} - mapped output value
 */
export function mapRange(value, inMin, inMax, outMin, outMax) {
  return ((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin;
}