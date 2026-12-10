import { getJerryHeadPos } from '../jerry.js';

function drawEmperor(ctx, x, y, angle, casting = false, facing = -1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Flowing black Sith robe body
  ctx.fillStyle = '#1b1b22';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-18, -88);
  ctx.lineTo(18, -88);
  ctx.lineTo(28, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Deep pointed hood
  ctx.fillStyle = '#14141a';
  ctx.beginPath();
  ctx.arc(0, -104, 25, Math.PI * 0.85, Math.PI * 0.15, false);
  ctx.lineTo(22, -84);
  ctx.lineTo(-22, -84);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shadowed face cavity inside hood
  ctx.fillStyle = '#070709';
  ctx.beginPath();
  ctx.ellipse(facing * 3, -102, 14, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glowing yellow Sith eyes
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.arc(facing * 3 - 5, -105, 3, 0, Math.PI * 2);
  ctx.arc(facing * 3 + 5, -105, 3, 0, Math.PI * 2);
  ctx.fill();

  // Outstretched pale hands
  const reach = casting ? 34 : 18;
  const lift = casting ? -76 : -58;
  ctx.strokeStyle = '#1b1b22';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(facing * 12, -74);
  ctx.lineTo(facing * reach, lift);
  ctx.stroke();

  ctx.fillStyle = '#d8d2c5';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(facing * reach, lift, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawLightningBolt(ctx, x1, y1, x2, y2, time, seed) {
  ctx.save();
  const segments = 6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const jitter = Math.sin(time * 45 + i * 3.1 + seed) * 14;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t + jitter;
    ctx.lineTo(px, py);
  }
  ctx.lineTo(x2, y2);

  // Outer blue glow
  ctx.strokeStyle = 'rgba(72, 149, 239, 0.75)';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Bright electric white-cyan core
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

export default {
  id: 'emperor-star-wars',
  label: 'The Emperor',
  interactDistance: 84,
  harmDuration: 1.75,
  fallAt: 0.62,
  sound: 'zap',

  drawIdle(ctx, danger) {
    drawEmperor(ctx, danger.x, danger.y, danger.rotation, false, -1);
  },

  updateJerry(jerry, progress, time) {
    if (progress < 0.22) {
      jerry.armReach = 0.6;
      jerry.shakeX = 0;
      jerry.tint = null;
    } else if (progress < 0.62) {
      jerry.armReach = 0.2;
      jerry.armRaise = 0.5;
      jerry.shakeX = Math.sin(time * 65) * 5;
      jerry.tint = 'rgba(72, 149, 239, 0.35)';
    } else {
      jerry.armReach = 0;
      jerry.armRaise = 0;
      jerry.shakeX = 0;
      jerry.tint = 'rgba(72, 149, 239, 0.2)';
    }
  },

  drawHarmFront(ctx, danger, jerry, progress, time) {
    const facing = Math.sign(jerry.x - danger.x) || -1;
    const casting = progress >= 0.18 && progress < 0.72;
    drawEmperor(ctx, danger.x, danger.y, 0, casting, facing);

    if (casting) {
      const head = getJerryHeadPos(jerry);
      const handX = danger.x + facing * 34;
      const handY = danger.y - 76;
      drawLightningBolt(ctx, handX, handY, head.x, head.y, time, 1);
      drawLightningBolt(ctx, handX, handY + 6, jerry.x, jerry.y - 72, time, 4);
    }
  },
};
