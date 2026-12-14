import { FLOOR_Y } from '../jerry.js';

const custerImg = new Image();
custerImg.src = 'assets/george-custer.png';

function drawCuster(ctx, x, y, angle, saberSwing = 0, facing = -1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Cavalry boots & legs
  ctx.beginPath();
  ctx.moveTo(-8, -36);
  ctx.lineTo(-10, -4);
  ctx.moveTo(8, -36);
  ctx.lineTo(10, -4);
  ctx.stroke();

  // Dark navy Union cavalry jacket
  ctx.fillStyle = '#1d3557';
  ctx.beginPath();
  ctx.roundRect(-20, -82, 40, 48, 10);
  ctx.fill();
  ctx.stroke();

  // Signature crimson neckerchief + brass buttons
  ctx.fillStyle = '#9b2226';
  ctx.beginPath();
  ctx.moveTo(-7, -82);
  ctx.lineTo(7, -82);
  ctx.lineTo(3, -58);
  ctx.lineTo(-3, -58);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffd166';
  for (const by of [-72, -62, -52]) {
    ctx.beginPath();
    ctx.arc(-9, by, 2.3, 0, Math.PI * 2);
    ctx.arc(9, by, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Arms + raised cavalry saber
  const handX = facing * (24 + saberSwing * 14);
  const handY = -56 - saberSwing * 28;
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-facing * 16, -72);
  ctx.lineTo(-facing * 26, -50);
  ctx.moveTo(facing * 16, -72);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  // Cavalry saber blade
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(facing * (-0.8 + saberSwing * 1.1));
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -44);
  ctx.stroke();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.strokeRect(-2.5, -44, 5, 44);
  // Gold hilt guard
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(7, 0);
  ctx.stroke();
  ctx.restore();

  // Portrait head using attached photo
  const headY = -108;
  const r = 27;
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, headY, r, 0, Math.PI * 2);
  ctx.fillStyle = '#9ca3af';
  ctx.fill();
  ctx.clip();
  if (custerImg.complete && custerImg.naturalWidth > 0) {
    ctx.drawImage(custerImg, -r, headY - r, r * 2, r * 2);
  }
  ctx.restore();

  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, headY, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export default {
  id: 'george-custer',
  label: 'General George Custer',
  interactDistance: 78,
  harmDuration: 1.6,
  fallAt: 0.52,
  sound: 'crash',

  drawIdle(ctx, danger) {
    drawCuster(ctx, danger.x, danger.y, danger.rotation, 0, -1);
  },

  updateJerry(jerry, progress) {
    jerry.armReach = progress < 0.3 ? 0.7 : 0;
  },

  drawHarmFront(ctx, danger, jerry, progress) {
    const facing = Math.sign(jerry.x - danger.x) || -1;
    const swing = progress < 0.35 ? progress / 0.35 : Math.max(0, 1 - (progress - 0.35) * 2);
    drawCuster(ctx, danger.x, danger.y, 0, swing, facing);

    // Reckless cartoon cannonball & dust cloud charge hits Jerry
    if (progress >= 0.24) {
      const t = Math.min(1, (progress - 0.24) / 0.28);
      const bx = danger.x + facing * (20 + t * Math.abs(jerry.x - danger.x));
      const by = FLOOR_Y - 76 - Math.sin(t * Math.PI) * 32;

      if (progress < 0.65) {
        ctx.save();
        ctx.fillStyle = '#1f2937';
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(bx, by, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      if (progress >= 0.48 && progress < 0.9) {
        const dt = (progress - 0.48) / 0.42;
        ctx.save();
        ctx.fillStyle = `rgba(214, 197, 169, ${0.85 * (1 - dt)})`;
        ctx.strokeStyle = `rgba(34, 34, 34, ${0.6 * (1 - dt)})`;
        ctx.lineWidth = 3;
        for (const ox of [-26, 0, 26]) {
          ctx.beginPath();
          ctx.arc(jerry.x + ox, FLOOR_Y - 36 - dt * 24, 18 + dt * 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  },
};
