function drawXenomorph(ctx, x, y, angle, facing, jawExtend, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(facing, 1);

  ctx.strokeStyle = '#111';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Curved spiked tail behind
  const tailWag = Math.sin(time * 5) * 6;
  ctx.beginPath();
  ctx.moveTo(-10, -40);
  ctx.quadraticCurveTo(-48, -24 + tailWag, -38, -74 + tailWag);
  ctx.stroke();

  // Tail spike tip
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.moveTo(-38, -74 + tailWag);
  ctx.lineTo(-46, -84 + tailWag);
  ctx.lineTo(-30, -82 + tailWag);
  ctx.closePath();
  ctx.fill();

  // Legs
  ctx.beginPath();
  ctx.moveTo(-6, -42);
  ctx.lineTo(-14, -4);
  ctx.moveTo(8, -42);
  ctx.lineTo(14, -4);
  ctx.stroke();

  // Glossy black alien torso + dorsal tubes
  ctx.fillStyle = '#1f2421';
  ctx.beginPath();
  ctx.roundRect(-16, -92, 32, 52, 12);
  ctx.fill();
  ctx.stroke();

  // Dorsal tubes on back
  ctx.beginPath();
  ctx.moveTo(-14, -84);
  ctx.lineTo(-28, -98);
  ctx.moveTo(-14, -72);
  ctx.lineTo(-26, -82);
  ctx.stroke();

  // Clawed arms
  ctx.beginPath();
  ctx.moveTo(10, -78);
  ctx.lineTo(28, -62);
  ctx.lineTo(34, -52);
  ctx.stroke();

  // Iconic elongated domed Xenomorph head
  ctx.fillStyle = '#1b1f23';
  ctx.beginPath();
  ctx.ellipse(-6, -108, 34, 16, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glossy dome highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-10, -112, 18, Math.PI * 1.1, Math.PI * 1.8);
  ctx.stroke();

  // Silver teeth grin
  ctx.fillStyle = '#e5e7eb';
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(14, -106, 14, 10, 2);
  ctx.fill();
  ctx.stroke();

  // Extending inner jaw during harm animation!
  if (jawExtend > 0.05) {
    const ext = jawExtend * 42;
    ctx.fillStyle = '#374151';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(22, -105, ext, 8, 3);
    ctx.fill();
    ctx.stroke();

    // Little silver inner chomper head
    ctx.fillStyle = '#d1d5db';
    ctx.beginPath();
    ctx.arc(22 + ext, -101, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Dripping green cartoon acid droplet
  const dropT = (time * 1.5) % 1;
  ctx.fillStyle = '#80ed99';
  ctx.beginPath();
  ctx.arc(24, -92 + dropT * 28, 3.5 * (1 - dropT * 0.4), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export default {
  id: 'the-alien',
  label: 'The Alien',
  interactDistance: 78,
  harmDuration: 1.55,
  fallAt: 0.5,
  sound: 'snap',

  drawIdle(ctx, danger, time) {
    drawXenomorph(ctx, danger.x, danger.y, danger.rotation, -1, 0, time);
  },

  updateJerry(jerry, progress) {
    jerry.armReach = progress < 0.3 ? 0.85 : 0;
  },

  drawHarmFront(ctx, danger, jerry, progress, time) {
    const facing = Math.sign(jerry.x - danger.x) || -1;
    let jaw = 0;
    if (progress >= 0.22 && progress < 0.52) {
      jaw = Math.sin(((progress - 0.22) / 0.3) * Math.PI);
    }
    drawXenomorph(ctx, danger.x, danger.y, 0, facing, jaw, time);

    // Acid-green cartoon chomp flash at impact
    if (progress >= 0.34 && progress < 0.52) {
      ctx.save();
      ctx.translate(jerry.x - facing * 12, jerry.y - 102);
      ctx.fillStyle = '#80ed99';
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const r = i % 2 === 0 ? 24 : 11;
        const a = (i * Math.PI) / 6;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  },
};
