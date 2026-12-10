import { getJerryHeadPos } from '../jerry.js';

function drawHelmetShape(ctx, x, y, angle, scale, glowAlpha, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Radioactive green outer glow
  const pulse = 0.7 + 0.3 * Math.sin(time * 9);
  ctx.save();
  ctx.fillStyle = `rgba(118, 255, 3, ${glowAlpha * pulse})`;
  ctx.beginPath();
  ctx.arc(0, -10, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Helmet dome
  ctx.fillStyle = '#aeea00';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 30, Math.PI, 0, false);
  ctx.lineTo(34, 6);
  ctx.lineTo(-34, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rim band
  ctx.fillStyle = '#ffd600';
  ctx.beginPath();
  ctx.roundRect(-34, -2, 68, 10, 4);
  ctx.fill();
  ctx.stroke();

  // Radiation trefoil symbol on front
  ctx.save();
  ctx.translate(0, -14);
  ctx.fillStyle = '#222';
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 10, a - 0.36, a + 0.36);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#aeea00';
  ctx.beginPath();
  ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Wavy radiation lines around helmet
  ctx.strokeStyle = '#64dd17';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) {
    const a = -Math.PI * 0.85 + (i * Math.PI * 0.7) / 3;
    const r1 = 36 + Math.sin(time * 8 + i) * 3;
    const r2 = r1 + 9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1 - 4);
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2 - 4);
    ctx.stroke();
  }

  ctx.restore();
}

export default {
  id: 'radioactive-helmet',
  label: 'radioactive helmet',
  interactDistance: 58,
  harmDuration: 1.85,
  fallAt: 0.62,
  sound: 'zap',

  drawIdle(ctx, danger, time) {
    drawHelmetShape(ctx, danger.x, danger.y - 8, danger.rotation, 1, 0.25, time);
  },

  updateJerry(jerry, progress, time) {
    if (progress < 0.32) {
      // Reaching down and lifting helmet onto head
      const t = progress / 0.32;
      jerry.armReach = 1 - t * 0.4;
      jerry.armRaise = t;
      jerry.shakeX = 0;
      jerry.tint = null;
    } else if (progress < 0.62) {
      // Wearing helmet, vibrating with green glow
      jerry.armReach = 0.2;
      jerry.armRaise = 0.3;
      jerry.shakeX = Math.sin(time * 55) * 4;
      jerry.tint = 'rgba(118, 255, 3, 0.26)';
    } else {
      // Keeling over horizontal
      jerry.armReach = 0;
      jerry.armRaise = 0;
      jerry.shakeX = 0;
      jerry.tint = 'rgba(118, 255, 3, 0.22)';
    }
  },

  drawHarmFront(ctx, danger, jerry, progress, time) {
    const head = getJerryHeadPos(jerry);

    if (progress < 0.32) {
      // Smoothly lift helmet from floor onto Jerry's head
      const t = progress / 0.32;
      const ease = 1 - Math.pow(1 - t, 3);
      const hx = danger.x + (head.x - danger.x) * ease;
      const hy = danger.y - 8 + (head.y - 18 - (danger.y - 8)) * ease - Math.sin(t * Math.PI) * 35;
      drawHelmetShape(ctx, hx, hy, 0, 1, 0.3, time);
    } else {
      // Helmet sits right on Jerry's head even as he goes horizontal
      const offsetDist = 18;
      const hx = head.x + Math.sin(head.angle) * offsetDist;
      const hy = head.y - Math.cos(head.angle) * offsetDist;
      const glow = progress < 0.62 ? 0.55 : 0.3;
      drawHelmetShape(ctx, hx, hy, head.angle, 1.06, glow, time);

      // Extra cartoon zap sparks while upright
      if (progress < 0.62) {
        ctx.save();
        ctx.strokeStyle = '#76ff03';
        ctx.lineWidth = 3;
        for (let i = 0; i < 6; i++) {
          const a = time * 6 + (i * Math.PI) / 3;
          const sx = head.x + Math.cos(a) * 42;
          const sy = head.y + Math.sin(a) * 42;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + Math.cos(a) * 14, sy + Math.sin(a) * 14);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  },
};
