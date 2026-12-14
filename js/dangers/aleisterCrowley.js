import { FLOOR_Y, getJerryHeadPos } from '../jerry.js';

const crowleyImg = new Image();
crowleyImg.src = 'assets/aleister-crowley.png';

function drawCrowley(ctx, x, y, angle, casting = false, facing = -1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Dark occult cloak body
  ctx.fillStyle = '#1f162a';
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(-17, -84);
  ctx.lineTo(17, -84);
  ctx.lineTo(25, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Purple mystic trim sash
  ctx.strokeStyle = '#9d4edd';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-12, -80);
  ctx.lineTo(14, -18);
  ctx.stroke();

  // Arms
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 5;
  const raise = casting ? -34 : 0;
  ctx.beginPath();
  ctx.moveTo(-16, -72);
  ctx.lineTo(-28, -48 + raise);
  ctx.moveTo(16, -72);
  ctx.lineTo(28 + facing * (casting ? 8 : 0), -48 + raise);
  ctx.stroke();

  // Portrait head using attached photo
  const headY = -108;
  const r = 27;
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, headY, r, 0, Math.PI * 2);
  ctx.fillStyle = '#d4a373';
  ctx.fill();
  ctx.clip();
  if (crowleyImg.complete && crowleyImg.naturalWidth > 0) {
    ctx.drawImage(crowleyImg, -r, headY - r, r * 2, r * 2);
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
  id: 'aleister-crowley',
  label: 'Aleister Crowley',
  interactDistance: 80,
  harmDuration: 1.75,
  fallAt: 0.6,
  sound: 'zap',

  drawIdle(ctx, danger) {
    drawCrowley(ctx, danger.x, danger.y, danger.rotation, false, -1);
  },

  updateJerry(jerry, progress, time) {
    if (progress < 0.22) {
      jerry.armReach = 0.65;
      jerry.shakeX = 0;
      jerry.tint = null;
    } else if (progress < 0.6) {
      jerry.armReach = 0.1;
      jerry.armRaise = 0.65;
      jerry.shakeX = Math.sin(time * 52) * 4;
      jerry.tint = 'rgba(157, 78, 221, 0.32)';
    } else {
      jerry.armReach = 0;
      jerry.armRaise = 0;
      jerry.shakeX = 0;
      jerry.tint = 'rgba(157, 78, 221, 0.22)';
    }
  },

  drawHarmFront(ctx, danger, jerry, progress, time) {
    const facing = Math.sign(jerry.x - danger.x) || -1;
    const casting = progress >= 0.16 && progress < 0.72;
    drawCrowley(ctx, danger.x, danger.y, 0, casting, facing);

    // Spinning purple mystic summoning ring & arcane sparks around Jerry
    if (progress >= 0.18 && progress < 0.85) {
      const head = getJerryHeadPos(jerry);
      const pulse = 0.6 + 0.4 * Math.sin(time * 12);

      ctx.save();
      ctx.strokeStyle = `rgba(157, 78, 221, ${0.85 * pulse})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(jerry.x, FLOOR_Y - 2, 50, 13, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Rising mystic purple star particles
      ctx.fillStyle = '#c77dff';
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = time * 4 + (i * Math.PI) / 3;
        const px = head.x + Math.cos(a) * 44;
        const py = head.y + Math.sin(a) * 28 - (progress - 0.18) * 35;
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  },
};
