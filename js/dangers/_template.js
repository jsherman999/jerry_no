/**
 * DANGER TEMPLATE (for agents & contributors)
 *
 * To add a new "bad thing" to Jerry No:
 * 1. Copy this file to `js/dangers/<yourDangerName>.js`
 * 2. Fill in `id`, `label`, timing, and canvas draw functions below
 * 3. Import and add it to the `DANGERS` array in `js/dangers/index.js`
 *
 * Coordinate notes:
 * - Logical canvas is 800x500; floor is at `FLOOR_Y` (412).
 * - `danger.x`, `danger.y` is the bottom-center resting point on the floor.
 * - `danger.rotation` is non-zero while the danger is being flung out of frame.
 * - When Jerry dies, he automatically rotates 90 degrees horizontal at `fallAt`
 *   with his face expression unchanged.
 */

// import { FLOOR_Y, getJerryHeadPos } from '../jerry.js';

export default {
  // Unique slug identifier
  id: 'example-danger',

  // Short basic label shown when the danger drops into the room
  label: 'example danger',

  // Horizontal distance (px) from danger.x where Jerry stops to interact
  interactDistance: 58,

  // Total duration (seconds) of the harm animation sequence
  harmDuration: 1.5,

  // Normalized progress (0..1) when Jerry tips over horizontal
  fallAt: 0.5,

  // Optional sound cue: 'zap' | 'crash' | 'snap' | 'gulp' | 'boom'
  sound: 'crash',

  /**
   * Draw the danger while dropping into the room, waiting on the floor,
   * or spinning out of frame after the user hits "NO JERRY".
   */
  drawIdle(ctx, danger, _time) {
    ctx.save();
    ctx.translate(danger.x, danger.y);
    ctx.rotate(danger.rotation);

    ctx.fillStyle = '#ff6b6b';
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-24, -48, 48, 48, 8);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  },

  /**
   * Optional: Pose Jerry during the harm sequence (progress: 0 -> 1).
   * You can set `jerry.armReach` (0..1), `jerry.armRaise` (0..1),
   * `jerry.shakeX` (px), and `jerry.tint` (CSS rgba string or null).
   */
  updateJerry(jerry, progress, _time) {
    jerry.armReach = progress < 0.4 ? 1 : 0;
    jerry.armRaise = 0;
  },

  /**
   * Optional: Draw elements BEHIND Jerry during the harm animation.
   */
  // drawHarmBack(ctx, danger, jerry, progress, time) {},

  /**
   * Draw elements IN FRONT OF Jerry during the harm animation (progress: 0 -> 1).
   */
  drawHarmFront(ctx, danger, _jerry, _progress, _time) {
    this.drawIdle(ctx, danger, _time);
  },
};
