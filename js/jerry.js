// Jerry character state and simple cartoon renderer.
// Jerry's face uses his real avatar photo and NEVER changes expression,
// even when he jumps or goes horizontal.

export const FLOOR_Y = 412;

export function createJerry(startX = 250) {
  const faceImg = new Image();
  faceImg.src = 'assets/jerry-face.png';

  return {
    x: startX,
    y: FLOOR_Y,
    vy: 0,
    isJumping: false,
    facing: 1, // 1 = right, -1 = left
    speed: 135, // px/sec
    walkPhase: 0,
    isWalking: false,
    // 0 = standing upright, 1 = completely horizontal on floor
    deadProgress: 0,
    fallDir: -1, // -1 = tips backward/left, 1 = tips forward/right
    // Optional overrides set by active danger animations
    armReach: 0, // 0..1 forward reach
    armRaise: 0, // 0..1 overhead raise
    tint: null, // optional overlay color (e.g. radioactive green glow)
    shakeX: 0,
    faceImg,
  };
}

/**
 * Compute Jerry's head center in world coordinates (accounting for horizontal fall).
 * Helpful for danger animations that attach items to Jerry's head (like a helmet).
 */
export function getJerryHeadPos(jerry) {
  const angle = jerry.deadProgress * (Math.PI / 2) * jerry.fallDir;
  const localX = 0;
  const localY = -126;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: jerry.x + jerry.shakeX + localX * cos - localY * sin,
    y: jerry.y + localX * sin + localY * cos,
    angle,
  };
}

export function drawJerry(ctx, jerry, time) {
  ctx.save();

  // Pivot around Jerry's feet so he tips cleanly to horizontal
  const pivotX = jerry.x + jerry.shakeX;
  const pivotY = jerry.y;
  const angle = jerry.deadProgress * (Math.PI / 2) * jerry.fallDir;
  const airHeight = Math.max(0, FLOOR_Y - jerry.y);

  // Ground shadow (stays on FLOOR_Y and shrinks smoothly as Jerry jumps higher)
  ctx.save();
  const shadowScale = Math.max(0.35, 1 - airHeight / 260);
  ctx.fillStyle = `rgba(0, 0, 0, ${0.14 * shadowScale})`;
  ctx.beginPath();
  if (jerry.deadProgress > 0.5) {
    ctx.ellipse(pivotX + jerry.fallDir * 68, FLOOR_Y + 4, 72, 10, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(pivotX, FLOOR_Y + 4, 28 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();

  // Slight lift when horizontal so his outline rests cleanly on the floor
  const horizontalOffsetY = jerry.deadProgress * -16;
  ctx.translate(pivotX, pivotY + horizontalOffsetY);
  ctx.rotate(angle);

  // Walking bounce & idle breathing (frozen once dead or airborne)
  const aliveFactor = 1 - jerry.deadProgress;
  const airborne = jerry.isJumping && airHeight > 4;
  const walkBob =
    !airborne && jerry.isWalking ? Math.abs(Math.sin(jerry.walkPhase)) * -5 * aliveFactor : 0;
  const idleBob =
    !airborne && !jerry.isWalking ? Math.sin(time * 2.6) * 1.5 * aliveFactor : 0;
  const bob = walkBob + idleBob;

  const legSwing = airborne
    ? 14 * aliveFactor
    : jerry.isWalking
      ? Math.sin(jerry.walkPhase) * 18 * aliveFactor
      : 0;
  const legLift = airborne ? -14 * aliveFactor : 0;
  const armSwing = airborne
    ? 0
    : jerry.isWalking
      ? -Math.sin(jerry.walkPhase) * 16 * aliveFactor
      : 0;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 5;

  // --- Legs ---
  const hipY = -52 + bob;
  // Back leg
  ctx.beginPath();
  ctx.moveTo(-6 * jerry.facing, hipY);
  ctx.lineTo(-8 * jerry.facing - legSwing, -4 + legLift);
  ctx.stroke();
  drawShoe(ctx, -8 * jerry.facing - legSwing, -4 + legLift, jerry.facing);

  // Front leg
  ctx.beginPath();
  ctx.moveTo(6 * jerry.facing, hipY);
  ctx.lineTo(8 * jerry.facing + legSwing, -4 + legLift * 0.8);
  ctx.stroke();
  drawShoe(ctx, 8 * jerry.facing + legSwing, -4 + legLift * 0.8, jerry.facing);

  // --- Simple Cartoon Torso (t-shirt) ---
  const shoulderY = -92 + bob;
  ctx.fillStyle = '#457b9d';
  ctx.beginPath();
  ctx.roundRect(-18, shoulderY, 36, 44, 12);
  ctx.fill();
  ctx.stroke();

  // Collar detail
  ctx.beginPath();
  ctx.arc(0, shoulderY + 2, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // --- Arms ---
  const jumpArmRaise = airborne ? 0.55 * aliveFactor : 0;
  const reachX = jerry.armReach * 28 * jerry.facing;
  const reachY = jerry.armReach * -8 + Math.max(jerry.armRaise, jumpArmRaise) * -44;

  // Back arm
  ctx.beginPath();
  ctx.moveTo(-14 * jerry.facing, shoulderY + 10);
  ctx.lineTo(
    -20 * jerry.facing - armSwing + reachX * 0.7,
    shoulderY + 34 + reachY
  );
  ctx.stroke();

  // Front arm
  ctx.beginPath();
  ctx.moveTo(14 * jerry.facing, shoulderY + 10);
  ctx.lineTo(
    20 * jerry.facing + armSwing + reachX,
    shoulderY + 34 + reachY
  );
  ctx.stroke();

  // --- Head (Jerry's avatar photo, unchanged expression always!) ---
  const headY = -126 + bob;
  const headRx = 28;
  const headRy = 33;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, headY, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f5d0b5';
  ctx.fill();
  ctx.clip();

  if (jerry.faceImg && jerry.faceImg.complete && jerry.faceImg.naturalWidth > 0) {
    ctx.drawImage(
      jerry.faceImg,
      -headRx - 4,
      headY - headRy - 3,
      (headRx + 4) * 2,
      (headRy + 3) * 2
    );
  } else {
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(-8, headY - 4, 3, 0, Math.PI * 2);
    ctx.arc(8, headY - 4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, headY + 4, 9, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }

  // Optional tint (e.g., green radioactive glow or potion flush)
  if (jerry.tint) {
    ctx.fillStyle = jerry.tint;
    ctx.fillRect(-headRx - 6, headY - headRy - 6, (headRx + 6) * 2, (headRy + 6) * 2);
  }
  ctx.restore();

  // Bold cartoon head outline
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.ellipse(0, headY, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawShoe(ctx, x, y, facing) {
  ctx.save();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.ellipse(x + facing * 5, y, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
