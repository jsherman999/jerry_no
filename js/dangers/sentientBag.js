import { getJerryHeadPos } from '../jerry.js';

function drawSentientBag(ctx, x, y, angle, time, excited = false) {
  ctx.save();
  const bounce = Math.abs(Math.sin(time * (excited ? 14 : 5.5))) * (excited ? -14 : -5);
  const tilt = Math.sin(time * (excited ? 12 : 3.5)) * (excited ? 0.16 : 0.06);
  ctx.translate(x, y + bounce);
  ctx.rotate(angle + tilt);

  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Little cheerful cartoon arms
  const wave = Math.sin(time * (excited ? 18 : 6)) * 8;
  ctx.beginPath();
  ctx.moveTo(-22, -32);
  ctx.quadraticCurveTo(-34, -38 + wave, -32, -48 + wave);
  ctx.moveTo(22, -32);
  ctx.quadraticCurveTo(34, -38 - wave, 32, -48 - wave);
  ctx.stroke();

  // Clear plastic cartoon zip-bag outline
  ctx.fillStyle = 'rgba(235, 245, 255, 0.92)';
  ctx.beginPath();
  ctx.roundRect(-24, -64, 48, 60, 8);
  ctx.fill();
  ctx.stroke();

  // Fluffy white mound inside bottom two-thirds of bag
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-21, -7);
  ctx.lineTo(-21, -28);
  ctx.quadraticCurveTo(-8, -42, 0, -34);
  ctx.quadraticCurveTo(10, -44, 21, -28);
  ctx.lineTo(21, -7);
  ctx.closePath();
  ctx.fill();

  // Zip-lock top seal stripe (blue/red classic zip-top)
  ctx.strokeStyle = '#2563eb';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-21, -54);
  ctx.lineTo(21, -54);
  ctx.stroke();
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-21, -51);
  ctx.lineTo(21, -51);
  ctx.stroke();

  // Iconic Clippy-style expressive arched eyebrows
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(-9, -42, 7, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(9, -42, 7, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  // Big cheerful Clippy-style googly oval eyes
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(-9, -32, 7.5, 9.5, 0, 0, Math.PI * 2);
  ctx.ellipse(9, -32, 7.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pupils glancing eagerly upward/sideways like Clippy
  const lookX = Math.sin(time * 3) * 2;
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(-8 + lookX, -32, 3.6, 0, Math.PI * 2);
  ctx.arc(10 + lookX, -32, 3.6, 0, Math.PI * 2);
  ctx.fill();

  // Eye sparkles
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-9.5 + lookX, -34, 1.4, 0, Math.PI * 2);
  ctx.arc(8.5 + lookX, -34, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Happy helpful smile
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, -19, 8, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  ctx.restore();
}

export default {
  id: 'sentient-bag-of-cocaine',
  label: 'sentient bag of cocaine',
  interactDistance: 62,
  harmDuration: 1.7,
  fallAt: 0.62,
  sound: 'zap',

  drawIdle(ctx, danger, time) {
    drawSentientBag(ctx, danger.x, danger.y, danger.rotation, time, false);
  },

  updateJerry(jerry, progress, time) {
    if (progress < 0.2) {
      jerry.armReach = 0.85;
      jerry.shakeX = 0;
    } else if (progress < 0.62) {
      // Comical cartoon hyper-jitter before tipping over
      jerry.armReach = 0.2;
      jerry.armRaise = 0.7;
      jerry.shakeX = Math.sin(time * 85) * 6;
    } else {
      jerry.armReach = 0;
      jerry.armRaise = 0;
      jerry.shakeX = 0;
    }
  },

  drawHarmFront(ctx, danger, jerry, progress, time) {
    drawSentientBag(ctx, danger.x, danger.y, 0, time, progress < 0.65);

    // Cartoon jitter sparks & dizzy stars around Jerry's head
    if (progress >= 0.2 && progress < 0.82) {
      const head = getJerryHeadPos(jerry);
      ctx.save();
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = time * 10 + (i * Math.PI) / 3;
        const px = head.x + Math.cos(a) * 42;
        const py = head.y - 10 + Math.sin(a) * 20;
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  },
};
