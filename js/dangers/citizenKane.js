import { FLOOR_Y } from '../jerry.js';

function drawKane(ctx, x, y, angle, holdingGlobe = true) {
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

  // Plush mogul overcoat
  ctx.fillStyle = '#343a40';
  ctx.beginPath();
  ctx.roundRect(-22, -84, 44, 52, 10);
  ctx.fill();
  ctx.stroke();

  // White cravat / scarf
  ctx.fillStyle = '#f8f9fa';
  ctx.beginPath();
  ctx.roundRect(-7, -84, 14, 22, 4);
  ctx.fill();
  ctx.stroke();

  // Arms
  ctx.beginPath();
  ctx.moveTo(-20, -72);
  ctx.lineTo(-30, -52);
  ctx.moveTo(20, -72);
  ctx.lineTo(30, -52);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#f2cfb6';
  ctx.beginPath();
  ctx.ellipse(0, -104, 20, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Classic mustache
  ctx.fillStyle = '#495057';
  ctx.beginPath();
  ctx.ellipse(-5, -96, 6, 3, -0.2, 0, Math.PI * 2);
  ctx.ellipse(5, -96, 6, 3, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(-6, -106, 2.5, 0, Math.PI * 2);
  ctx.arc(6, -106, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Tall top hat
  ctx.fillStyle = '#212529';
  ctx.beginPath();
  ctx.roundRect(-24, -126, 48, 7, 3);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-16, -152, 32, 28, 4);
  ctx.fill();
  ctx.stroke();

  // Snow globe in hand
  if (holdingGlobe) {
    ctx.fillStyle = '#caf0f8';
    ctx.beginPath();
    ctx.arc(-32, -58, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-35, -60, 2, 0, Math.PI * 2);
    ctx.arc(-29, -56, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawSled(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3.5;
  // Wooden red sled deck
  ctx.fillStyle = '#bc4749';
  ctx.beginPath();
  ctx.roundRect(-34, -10, 68, 16, 8);
  ctx.fill();
  ctx.stroke();

  // Metal runners
  ctx.strokeStyle = '#495057';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-30, 10);
  ctx.lineTo(30, 10);
  ctx.stroke();

  ctx.restore();
}

export default {
  id: 'citizen-kane',
  label: 'Citizen Kane',
  interactDistance: 74,
  harmDuration: 1.6,
  fallAt: 0.52,
  sound: 'crash',

  drawIdle(ctx, danger) {
    drawKane(ctx, danger.x, danger.y, danger.rotation, true);
  },

  updateJerry(jerry, progress) {
    jerry.armReach = progress < 0.35 ? 0.7 : 0;
  },

  drawHarmFront(ctx, danger, jerry, progress) {
    const dirToJerry = Math.sign(jerry.x - danger.x) || -1;
    drawKane(ctx, danger.x, danger.y, 0, progress < 0.22);

    // Snow globe drops and shatters with cartoon snow
    if (progress >= 0.22 && progress < 0.65) {
      const gt = Math.min(1, (progress - 0.22) / 0.22);
      const gy = danger.y - 58 + (FLOOR_Y - 10 - (danger.y - 58)) * (gt * gt);
      ctx.save();
      ctx.fillStyle = '#caf0f8';
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 2.5;
      if (gt < 1) {
        ctx.beginPath();
        ctx.arc(danger.x - 32, gy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // Snow puffs
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.arc(danger.x - 32 + i * 10, FLOOR_Y - 6, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // Iconic red wooden sled flies in and bonks Jerry
    if (progress >= 0.26) {
      const st = Math.min(1, (progress - 0.26) / 0.26);
      const startX = danger.x - dirToJerry * 90;
      const sx = startX + (jerry.x - startX) * st;
      const sy = FLOOR_Y - 78 + (progress >= 0.52 ? (progress - 0.52) * 140 : 0);
      drawSled(ctx, sx, Math.min(FLOOR_Y - 12, sy), st * 0.4 * dirToJerry);
    }
  },
};
