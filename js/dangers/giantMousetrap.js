import { FLOOR_Y } from '../jerry.js';

function drawCheese(ctx, x, y, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#ffd166';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-18, 10);
  ctx.lineTo(18, 10);
  ctx.lineTo(14, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cheese holes
  ctx.fillStyle = '#e9a825';
  ctx.beginPath();
  ctx.arc(-2, 2, 3.5, 0, Math.PI * 2);
  ctx.arc(8, 3, 2.5, 0, Math.PI * 2);
  ctx.arc(4, -5, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMousetrap(ctx, x, y, rotation, snapProgress) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  // Wooden base board
  ctx.fillStyle = '#d4a373';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-48, -14, 96, 16, 4);
  ctx.fill();
  ctx.stroke();

  // Trigger pad
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.roundRect(10, -18, 28, 6, 2);
  ctx.fill();
  ctx.stroke();

  // Spring coil in center
  ctx.fillStyle = '#adb5bd';
  ctx.beginPath();
  ctx.arc(0, -16, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Metal snap bar (swings 180 deg from left to right as snapProgress goes 0 -> 1)
  const barAngle = -Math.PI + snapProgress * Math.PI;
  const barLen = 44;
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(Math.cos(barAngle) * barLen, -16 + Math.sin(barAngle) * barLen);
  ctx.stroke();

  ctx.strokeStyle = '#ced4da';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(Math.cos(barAngle) * barLen, -16 + Math.sin(barAngle) * barLen);
  ctx.stroke();

  ctx.restore();
}

export default {
  id: 'giant-mousetrap',
  label: 'giant mousetrap',
  interactDistance: 66,
  harmDuration: 1.35,
  fallAt: 0.42,
  sound: 'snap',

  drawIdle(ctx, danger) {
    drawMousetrap(ctx, danger.x, danger.y, danger.rotation, 0);
    ctx.save();
    ctx.translate(danger.x, danger.y);
    ctx.rotate(danger.rotation);
    drawCheese(ctx, 22, -26, 0);
    ctx.restore();
  },

  updateJerry(jerry, progress) {
    if (progress < 0.35) {
      jerry.armReach = 1;
      jerry.armRaise = -0.25;
    } else {
      jerry.armReach = 0;
      jerry.armRaise = 0;
    }
  },

  drawHarmFront(ctx, danger, jerry, progress) {
    // Snap bar whips shut quickly between 0.30 and 0.40
    const snap = progress < 0.3 ? 0 : Math.min(1, (progress - 0.3) / 0.1);
    drawMousetrap(ctx, danger.x, danger.y, 0, snap);

    // Cheese launches into the air on snap!
    if (progress < 0.32) {
      drawCheese(ctx, danger.x + 22, danger.y - 26, 0);
    } else {
      const t = Math.min(1, (progress - 0.32) / 0.55);
      const cx = danger.x + 22 + t * 55;
      const cy = danger.y - 26 - Math.sin(t * Math.PI) * 95 + t * 18;
      drawCheese(ctx, cx, Math.min(FLOOR_Y - 10, cy), t * 6);
    }

    // Cartoon impact star on snap
    if (progress >= 0.33 && progress < 0.52) {
      const st = (progress - 0.33) / 0.19;
      ctx.save();
      ctx.translate(danger.x + 20, danger.y - 28);
      ctx.scale(0.6 + st * 0.7, 0.6 + st * 0.7);
      ctx.fillStyle = '#ffbe0b';
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const spikes = 8;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? 28 : 13;
        const a = (i * Math.PI) / spikes;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  },
};
