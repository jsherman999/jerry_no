import { FLOOR_Y } from '../jerry.js';

function drawBoulder(ctx, x, y, radius, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Chunky cartoon polygon boulder
  ctx.fillStyle = '#8d99ae';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-radius * 0.95, radius * 0.25);
  ctx.lineTo(-radius * 0.85, -radius * 0.55);
  ctx.lineTo(-radius * 0.2, -radius * 0.96);
  ctx.lineTo(radius * 0.55, -radius * 0.82);
  ctx.lineTo(radius * 0.98, -radius * 0.15);
  ctx.lineTo(radius * 0.82, radius * 0.65);
  ctx.lineTo(radius * 0.1, radius * 0.92);
  ctx.lineTo(-radius * 0.72, radius * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shading patch
  ctx.fillStyle = '#6c757d';
  ctx.beginPath();
  ctx.arc(radius * 0.25, radius * 0.2, radius * 0.34, 0, Math.PI * 2);
  ctx.fill();

  // Cartoon rock cracks
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-radius * 0.35, -radius * 0.4);
  ctx.lineTo(-radius * 0.1, -radius * 0.1);
  ctx.lineTo(-radius * 0.25, radius * 0.2);
  ctx.moveTo(radius * 0.2, -radius * 0.5);
  ctx.lineTo(radius * 0.45, -radius * 0.25);
  ctx.stroke();

  ctx.restore();
}

function drawStick(ctx, x1, y1, x2, y2) {
  ctx.save();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.strokeStyle = '#a47148';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

export default {
  id: 'boulder-stick',
  label: 'boulder on a stick',
  interactDistance: 68,
  harmDuration: 1.55,
  fallAt: 0.44,
  sound: 'crash',

  drawIdle(ctx, danger) {
    ctx.save();
    ctx.translate(danger.x, danger.y);
    ctx.rotate(danger.rotation);

    // Propping stick holding the boulder up
    drawStick(ctx, -18, 0, -6, -98);
    // Huge boulder perched precariously on the stick
    drawBoulder(ctx, 8, -142, 54, -0.12);

    ctx.restore();
  },

  updateJerry(jerry, progress) {
    if (progress < 0.26) {
      // Jerry reaches out to yank the stick
      jerry.armReach = 1;
      jerry.armRaise = 0.1;
    } else {
      jerry.armReach = 0;
      jerry.armRaise = 0;
    }
  },

  drawHarmFront(ctx, danger, jerry, progress) {
    const dirToJerry = Math.sign(jerry.x - danger.x) || -1;

    // 1. Stick gets yanked out and flies away
    if (progress < 0.22) {
      const pull = progress / 0.22;
      const offsetX = dirToJerry * pull * 34;
      drawStick(ctx, danger.x - 18 + offsetX, danger.y, danger.x - 6 + offsetX, danger.y - 98);
    } else if (progress < 0.6) {
      const t = (progress - 0.22) / 0.38;
      const sx = danger.x + dirToJerry * (40 + t * 140);
      const sy = danger.y - 50 - Math.sin(t * Math.PI) * 70 + t * 40;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(t * 7 * dirToJerry);
      drawStick(ctx, 0, 42, 0, -42);
      ctx.restore();
    }

    // 2. Boulder hangs for a split-second, then slams down onto the floor
    const startY = danger.y - 142;
    const landY = FLOOR_Y - 46;
    const targetX = danger.x + dirToJerry * 22;

    let bx = danger.x + 8;
    let by = startY;
    let bAngle = -0.12;

    if (progress >= 0.26 && progress < 0.45) {
      const t = (progress - 0.26) / 0.19;
      const easeIn = t * t;
      bx = danger.x + 8 + (targetX - (danger.x + 8)) * easeIn;
      by = startY + (landY - startY) * easeIn;
      bAngle = -0.12 + t * 0.45 * dirToJerry;

      // Speed lines behind falling boulder
      ctx.save();
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(bx + i * 26, by - 64);
        ctx.lineTo(bx + i * 26, by - 98);
        ctx.stroke();
      }
      ctx.restore();
    } else if (progress >= 0.45) {
      // Slight cartoon bounce after impact
      const t = Math.min(1, (progress - 0.45) / 0.2);
      const bounce = Math.sin(t * Math.PI) * 10 * (1 - t);
      bx = targetX;
      by = landY - bounce;
      bAngle = 0.33 * dirToJerry;

      // Cartoon dust puffs on impact
      if (progress < 0.85) {
        const dt = (progress - 0.45) / 0.4;
        ctx.save();
        ctx.fillStyle = `rgba(210, 205, 195, ${1 - dt})`;
        ctx.strokeStyle = `rgba(34, 34, 34, ${(1 - dt) * 0.7})`;
        ctx.lineWidth = 3;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(bx + side * (48 + dt * 36), FLOOR_Y - 12 - dt * 16, 16 + dt * 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    drawBoulder(ctx, bx, by, 54, bAngle);
  },
};
