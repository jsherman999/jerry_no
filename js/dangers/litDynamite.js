import { getJerryHeadPos } from '../jerry.js';

function drawDynamite(ctx, x, y, angle, fuseLength, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3.5;

  // 3 red dynamite sticks
  const offsets = [-11, 0, 11];
  for (const ox of offsets) {
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.roundRect(ox - 6, -44, 12, 44, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Black tape bands
  ctx.fillStyle = '#2b2d42';
  ctx.fillRect(-18, -32, 36, 7);
  ctx.fillRect(-18, -14, 36, 7);

  // Burning fuse
  const fuseTipX = 6 + fuseLength * 18;
  const fuseTipY = -44 - fuseLength * 24;
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.quadraticCurveTo(4, -56, fuseTipX, fuseTipY);
  ctx.stroke();

  // Animated bright spark at fuse tip
  const sparkSize = 7 + Math.sin(time * 40) * 3;
  ctx.fillStyle = '#ffbe0b';
  ctx.strokeStyle = '#fb5607';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? sparkSize * 1.5 : sparkSize * 0.55;
    const a = time * 12 + (i * Math.PI) / 4;
    const px = fuseTipX + Math.cos(a) * r;
    const py = fuseTipY + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export default {
  id: 'lit-dynamite',
  label: 'lit dynamite',
  interactDistance: 56,
  harmDuration: 1.5,
  fallAt: 0.48,
  sound: 'boom',

  drawIdle(ctx, danger, time) {
    drawDynamite(ctx, danger.x, danger.y, danger.rotation, 1, time);
  },

  updateJerry(jerry, progress) {
    if (progress < 0.36) {
      jerry.armReach = 0.85;
      jerry.armRaise = 0.2;
      jerry.tint = null;
    } else {
      jerry.armReach = 0;
      jerry.armRaise = 0;
      jerry.tint = 'rgba(30, 30, 30, 0.25)';
    }
  },

  drawHarmFront(ctx, danger, jerry, progress, time) {
    const head = getJerryHeadPos(jerry);
    const holdX = jerry.x + jerry.facing * 32;
    const holdY = jerry.y - 68;

    if (progress < 0.36) {
      // Jerry picks up the dynamite as the fuse burns down to 0
      const t = Math.min(1, progress / 0.18);
      const dx = danger.x + (holdX - danger.x) * t;
      const dy = danger.y + (holdY - danger.y) * t;
      const fuse = Math.max(0.05, 1 - progress / 0.36);
      drawDynamite(ctx, dx, dy, jerry.facing * 0.2, fuse, time);
    } else if (progress < 0.62) {
      // Big cartoon spiky explosion flash
      const bt = (progress - 0.36) / 0.26;
      const radius = 30 + Math.sin(bt * Math.PI) * 78;
      ctx.save();
      ctx.translate(holdX, holdY - 12);
      ctx.fillStyle = bt < 0.4 ? '#ffbe0b' : '#fb5607';
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 4;
      ctx.beginPath();
      const spikes = 12;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? radius : radius * 0.52;
        const a = (i * Math.PI) / spikes + bt * 0.4;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Drifting cartoon smoke clouds after explosion
    if (progress >= 0.45) {
      const st = (progress - 0.45) / 0.55;
      ctx.save();
      ctx.fillStyle = `rgba(120, 125, 130, ${0.75 * (1 - st)})`;
      ctx.strokeStyle = `rgba(34, 34, 34, ${0.6 * (1 - st)})`;
      ctx.lineWidth = 3;
      const puffs = [
        { ox: -22, oy: -10, r: 22 },
        { ox: 14, oy: -28, r: 28 },
        { ox: 34, oy: -6, r: 20 },
      ];
      for (const p of puffs) {
        ctx.beginPath();
        ctx.arc(
          head.x + p.ox,
          head.y + p.oy - st * 48,
          p.r * (0.8 + st * 0.5),
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  },
};
