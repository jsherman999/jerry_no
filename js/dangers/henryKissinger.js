import { FLOOR_Y } from '../jerry.js';

function drawKissinger(ctx, x, y, angle, armRaise = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Legs
  ctx.beginPath();
  ctx.moveTo(-8, -36);
  ctx.lineTo(-10, -4);
  ctx.moveTo(8, -36);
  ctx.lineTo(10, -4);
  ctx.stroke();

  // Dark diplomatic suit torso
  ctx.fillStyle = '#2b2d42';
  ctx.beginPath();
  ctx.roundRect(-20, -82, 40, 48, 10);
  ctx.fill();
  ctx.stroke();

  // White shirt V + red tie
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-8, -82);
  ctx.lineTo(8, -82);
  ctx.lineTo(0, -60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d62828';
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.lineTo(4, -62);
  ctx.lineTo(0, -54);
  ctx.lineTo(-4, -62);
  ctx.closePath();
  ctx.fill();

  // Arms
  ctx.beginPath();
  ctx.moveTo(-18, -72);
  ctx.lineTo(-28, -46 - armRaise * 24);
  ctx.moveTo(18, -72);
  ctx.lineTo(28, -46 - armRaise * 28);
  ctx.stroke();

  // Briefcase in hand (when idle)
  if (armRaise < 0.2) {
    ctx.fillStyle = '#5c4033';
    ctx.beginPath();
    ctx.roundRect(18, -48, 22, 18, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Head
  ctx.fillStyle = '#f2d0b6';
  ctx.beginPath();
  ctx.ellipse(0, -104, 21, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gray swept hair on sides
  ctx.fillStyle = '#adb5bd';
  ctx.beginPath();
  ctx.arc(-17, -110, 7, 0, Math.PI * 2);
  ctx.arc(17, -110, 7, 0, Math.PI * 2);
  ctx.arc(0, -124, 15, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  // Iconic thick black round glasses
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(-8, -105, 7, 0, Math.PI * 2);
  ctx.arc(8, -105, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1, -105);
  ctx.lineTo(1, -105);
  ctx.stroke();

  // Pupils
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(-8, -105, 2.2, 0, Math.PI * 2);
  ctx.arc(8, -105, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Stern frown
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -91, 7, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  ctx.restore();
}

export default {
  id: 'henry-kissinger',
  label: 'Henry Kissinger',
  interactDistance: 72,
  harmDuration: 1.65,
  fallAt: 0.56,
  sound: 'crash',

  drawIdle(ctx, danger) {
    drawKissinger(ctx, danger.x, danger.y, danger.rotation, 0);
  },

  updateJerry(jerry, progress) {
    jerry.armReach = progress < 0.35 ? 0.8 : 0;
    jerry.armRaise = 0;
  },

  drawHarmFront(ctx, danger, jerry, progress) {
    const armRaise = progress < 0.4 ? progress / 0.4 : Math.max(0, 1 - (progress - 0.4) * 2);
    drawKissinger(ctx, danger.x, danger.y, 0, armRaise);

    // Massive stack of red-stamped policy dossiers slams down on Jerry
    if (progress >= 0.25) {
      const dropT = Math.min(1, (progress - 0.25) / 0.28);
      const ease = dropT * dropT;
      const sx = jerry.x;
      const sy = -40 + (FLOOR_Y - 12 - -40) * ease;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#e9d8a6' : '#f4f1de';
        ctx.beginPath();
        ctx.roundRect(-34 + (i % 2) * 4, -14 * (i + 1), 68, 15, 3);
        ctx.fill();
        ctx.stroke();
      }
      // Red ribbon / stamp mark
      ctx.fillStyle = '#d62828';
      ctx.fillRect(-10, -58, 20, 58);
      ctx.strokeRect(-10, -58, 20, 58);
      ctx.restore();
    }
  },
};
