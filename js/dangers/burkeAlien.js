import { getJerryHeadPos } from '../jerry.js';

function drawFacehugger(ctx, x, y, angle, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';

  // Long tail
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.quadraticCurveTo(10, 22, 22, 16);
  ctx.stroke();

  // Crab-like legs
  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    const side = Math.sign(i);
    const offset = Math.abs(i) * 5;
    ctx.beginPath();
    ctx.moveTo(side * 6, -4 + offset * 0.5);
    ctx.lineTo(side * 20, -10 + offset);
    ctx.lineTo(side * 16, 4 + offset);
    ctx.stroke();
  }

  // Pale tan body
  ctx.fillStyle = '#e6ccb2';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawBurke(ctx, x, y, angle, hasJar = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Legs
  ctx.beginPath();
  ctx.moveTo(-7, -36);
  ctx.lineTo(-9, -4);
  ctx.moveTo(7, -36);
  ctx.lineTo(9, -4);
  ctx.stroke();

  // 1980s corporate tan blazer/vest
  ctx.fillStyle = '#ddb892';
  ctx.beginPath();
  ctx.roundRect(-19, -82, 38, 48, 10);
  ctx.fill();
  ctx.stroke();

  // Collar + teal corporate shirt
  ctx.fillStyle = '#457b9d';
  ctx.beginPath();
  ctx.moveTo(-8, -82);
  ctx.lineTo(8, -82);
  ctx.lineTo(0, -64);
  ctx.closePath();
  ctx.fill();

  // Arms
  ctx.beginPath();
  ctx.moveTo(-17, -72);
  ctx.lineTo(-27, -50);
  ctx.moveTo(17, -72);
  ctx.lineTo(27, -50);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#f2cfb6';
  ctx.beginPath();
  ctx.ellipse(0, -102, 19, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Wavy 80s brown hair
  ctx.fillStyle = '#5c4033';
  ctx.beginPath();
  ctx.arc(0, -114, 19, Math.PI * 0.95, Math.PI * 0.05);
  ctx.fill();
  ctx.stroke();

  // Smug grin + eyes
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(-6, -104, 2.5, 0, Math.PI * 2);
  ctx.arc(6, -104, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(1, -96, 7, 0.1 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  // Glowing specimen jar held out
  if (hasJar) {
    ctx.fillStyle = 'rgba(144, 238, 144, 0.55)';
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-42, -74, 24, 34, 6);
    ctx.fill();
    ctx.stroke();
    drawFacehugger(ctx, -30, -56, 0, 0.45);
  }

  ctx.restore();
}

export default {
  id: 'burke-alien',
  label: 'Burke from Alien',
  interactDistance: 74,
  harmDuration: 1.75,
  fallAt: 0.6,
  sound: 'snap',

  drawIdle(ctx, danger) {
    drawBurke(ctx, danger.x, danger.y, danger.rotation, true);
  },

  updateJerry(jerry, progress, time) {
    if (progress < 0.25) {
      jerry.armReach = 0.8;
      jerry.shakeX = 0;
    } else if (progress < 0.6) {
      jerry.armReach = 0.2;
      jerry.armRaise = 0.6;
      jerry.shakeX = Math.sin(time * 50) * 4;
    } else {
      jerry.armReach = 0;
      jerry.armRaise = 0;
      jerry.shakeX = 0;
    }
  },

  drawHarmFront(ctx, danger, jerry, progress) {
    const dirAway = -Math.sign(jerry.x - danger.x) || 1;
    // Burke sneakily backs away after releasing the specimen!
    const sneakOffset = progress > 0.2 ? Math.min(48, (progress - 0.2) * 80) * dirAway : 0;
    drawBurke(ctx, danger.x + sneakOffset, danger.y, 0, progress < 0.18);

    // Facehugger leaps from Burke's jar onto top of Jerry's head (keeping Jerry's smile visible!)
    if (progress >= 0.16) {
      const head = getJerryHeadPos(jerry);
      const leapT = Math.min(1, (progress - 0.16) / 0.24);
      const startX = danger.x - 24;
      const startY = danger.y - 60;
      const targetX = head.x + Math.sin(head.angle) * 26;
      const targetY = head.y - Math.cos(head.angle) * 26;

      const fx = startX + (targetX - startX) * leapT;
      const fy = startY + (targetY - startY) * leapT - Math.sin(leapT * Math.PI) * 55;
      drawFacehugger(ctx, fx, fy, head.angle, 0.9);
    }
  },
};
