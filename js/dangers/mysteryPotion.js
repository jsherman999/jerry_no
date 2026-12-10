import { FLOOR_Y, getJerryHeadPos } from '../jerry.js';

function drawFlask(ctx, x, y, angle, fillLevel, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Glass bulb
  ctx.fillStyle = '#e8f4f8';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -20, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bubbling green liquid clipped to bulb
  if (fillLevel > 0.02) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -20, 19.5, 0, Math.PI * 2);
    ctx.clip();
    const topY = -20 + 20 - fillLevel * 34;
    ctx.fillStyle = '#38b000';
    ctx.fillRect(-24, topY, 48, 48);

    // Lighter foam highlight
    ctx.fillStyle = '#70e000';
    ctx.beginPath();
    ctx.arc(-6, topY + 6, 4, 0, Math.PI * 2);
    ctx.arc(7, topY + 10, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Flask neck
  ctx.fillStyle = '#e8f4f8';
  ctx.beginPath();
  ctx.roundRect(-8, -54, 16, 18, 3);
  ctx.fill();
  ctx.stroke();

  // Rim
  ctx.beginPath();
  ctx.roundRect(-11, -58, 22, 6, 3);
  ctx.fill();
  ctx.stroke();

  // Rising cartoon fumes/bubbles when full
  if (fillLevel > 0.2) {
    ctx.fillStyle = '#70e000';
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const bt = (time * 1.4 + i * 0.35) % 1;
      const bx = Math.sin(time * 4 + i * 2) * 8;
      const by = -62 - bt * 28;
      ctx.beginPath();
      ctx.arc(bx, by, 4.5 * (1 - bt * 0.4), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

export default {
  id: 'mystery-potion',
  label: 'mystery potion',
  interactDistance: 56,
  harmDuration: 1.8,
  fallAt: 0.64,
  sound: 'gulp',

  drawIdle(ctx, danger, time) {
    drawFlask(ctx, danger.x, danger.y, danger.rotation, 0.78, time);
  },

  updateJerry(jerry, progress, time) {
    if (progress < 0.38) {
      jerry.armReach = 0.75;
      jerry.armRaise = 0.55;
      jerry.shakeX = 0;
      jerry.tint = null;
    } else if (progress < 0.64) {
      jerry.armReach = 0.2;
      jerry.armRaise = 0.1;
      jerry.shakeX = Math.sin(time * 42) * 3.5;
      jerry.tint = 'rgba(56, 176, 0, 0.28)';
    } else {
      jerry.armReach = 0;
      jerry.armRaise = 0;
      jerry.shakeX = 0;
      jerry.tint = 'rgba(56, 176, 0, 0.24)';
    }
  },

  drawHarmFront(ctx, danger, jerry, progress, time) {
    const head = getJerryHeadPos(jerry);

    if (progress < 0.42) {
      // Jerry lifts and chugs the potion
      const t = Math.min(1, progress / 0.2);
      const sip = Math.max(0, (progress - 0.18) / 0.24);
      const fx = danger.x + (head.x + jerry.facing * 26 - danger.x) * t;
      const fy = danger.y + (head.y + 18 - danger.y) * t;
      const tilt = -jerry.facing * sip * 1.9;
      const fill = Math.max(0, 0.78 * (1 - sip));
      drawFlask(ctx, fx, fy, tilt, fill, time);
    } else {
      // Empty flask drops to the floor
      const dropT = Math.min(1, (progress - 0.42) / 0.18);
      const fx = head.x + jerry.facing * 28;
      const fy = head.y + 18 + (FLOOR_Y - (head.y + 18)) * (dropT * dropT);
      drawFlask(ctx, fx, Math.min(FLOOR_Y, fy), -jerry.facing * 1.4, 0, time);

      // Green cartoon bubbles floating up from Jerry's head
      ctx.save();
      ctx.fillStyle = '#70e000';
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 5; i++) {
        const bt = (progress * 2.2 + i * 0.2) % 1;
        const bx = head.x + Math.sin(time * 5 + i * 1.7) * 20;
        const by = head.y - 25 - bt * 55;
        ctx.beginPath();
        ctx.arc(bx, by, 6 * (1 - bt * 0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  },
};
