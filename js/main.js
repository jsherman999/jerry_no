import { DANGERS } from './dangers/index.js';
import { FLOOR_Y, createJerry, drawJerry } from './jerry.js';
import {
  unlockAudio,
  playWhoosh,
  playDropThud,
  playHarmSound,
  playKeelOver,
} from './sound.js';

const CANVAS_W = 800;
const CANVAS_H = 500;
const MIN_X = 125;
const MAX_X = 675;

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const noJerryBtn = document.getElementById('no-jerry-btn');

// HiDPI crisp scaling
function setupCanvasResolution() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = CANVAS_W * dpr;
  canvas.height = CANVAS_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
setupCanvasResolution();

const jerry = createJerry(230);

// Game state: 'WAITING' | 'DROPPING' | 'WALKING' | 'SAVED' | 'HARMING' | 'DEAD'
let state = 'WAITING';
let stateTimer = 0;
let waitDuration = 0.85;
let lastDangerId = null;
let spawnCount = 0;

let activeDanger = null;
let harmSoundPlayed = false;
let keelSoundPlayed = false;

function pickNextDangerDef() {
  if (DANGERS.length === 0) return null;
  if (DANGERS.length === 1) return DANGERS[0];

  // Start the first two rounds with the signature dangers when present
  if (spawnCount === 0) {
    const first = DANGERS.find((d) => d.id === 'radioactive-helmet');
    if (first) return first;
  } else if (spawnCount === 1) {
    const second = DANGERS.find((d) => d.id === 'boulder-stick');
    if (second) return second;
  }

  const pool = DANGERS.filter((d) => d.id !== lastDangerId);
  return pool[Math.floor(Math.random() * pool.length)];
}

function pickSpawnX() {
  // Choose a spot with enough walking distance from Jerry's current position
  for (let attempt = 0; attempt < 25; attempt++) {
    const candidate = MIN_X + Math.random() * (MAX_X - MIN_X);
    if (Math.abs(candidate - jerry.x) >= 210) {
      return candidate;
    }
  }
  return jerry.x < CANVAS_W / 2 ? MAX_X - 40 : MIN_X + 40;
}

function spawnDanger() {
  const def = pickNextDangerDef();
  if (!def) return;

  lastDangerId = def.id;
  spawnCount += 1;

  const targetX = pickSpawnX();
  activeDanger = {
    def,
    x: targetX,
    y: -70,
    vy: 0,
    vx: 0,
    rotation: 0,
    vRot: 0,
    bounced: false,
  };

  jerry.facing = targetX >= jerry.x ? 1 : -1;
  state = 'DROPPING';
  stateTimer = 0;
}

function triggerNoJerry() {
  unlockAudio();

  // Visual press feedback when triggered via keyboard
  noJerryBtn.classList.add('pressed');
  setTimeout(() => noJerryBtn.classList.remove('pressed'), 110);

  if (state === 'DROPPING' || state === 'WALKING') {
    // Jerry stops right where he is; danger flies out of frame!
    jerry.isWalking = false;
    jerry.armReach = 0;
    jerry.armRaise = 0;

    if (activeDanger) {
      const flingDir = activeDanger.x >= jerry.x ? 1 : -1;
      activeDanger.vx = flingDir * 980;
      activeDanger.vy = -680;
      activeDanger.vRot = flingDir * 14;
    }

    playWhoosh();
    state = 'SAVED';
    stateTimer = 0;
  } else if (state === 'DEAD' && stateTimer > 0.45) {
    // Allow tapping the button to get Jerry right back up for the next round
    resetAfterDead();
  }
}

function resetAfterDead() {
  jerry.deadProgress = 0;
  jerry.armReach = 0;
  jerry.armRaise = 0;
  jerry.tint = null;
  jerry.shakeX = 0;
  jerry.isWalking = false;
  activeDanger = null;
  state = 'WAITING';
  stateTimer = 0;
  waitDuration = 0.9;
}

noJerryBtn.addEventListener('click', triggerNoJerry);
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'Enter') {
    e.preventDefault();
    triggerNoJerry();
  }
});

function update(dt, time) {
  stateTimer += dt;

  if (state === 'WAITING') {
    jerry.isWalking = false;
    if (stateTimer >= waitDuration) {
      spawnDanger();
    }
    return;
  }

  if (state === 'DROPPING' && activeDanger) {
    activeDanger.vy += 2100 * dt;
    activeDanger.y += activeDanger.vy * dt;

    if (activeDanger.y >= FLOOR_Y) {
      activeDanger.y = FLOOR_Y;
      if (!activeDanger.bounced) {
        activeDanger.bounced = true;
        activeDanger.vy = -210;
        playDropThud();
      } else {
        activeDanger.vy = 0;
        state = 'WALKING';
        stateTimer = 0;
      }
    }
    return;
  }

  if (state === 'WALKING' && activeDanger) {
    const dx = activeDanger.x - jerry.x;
    const dist = Math.abs(dx);
    const stopDist = activeDanger.def.interactDistance ?? 58;

    jerry.facing = dx >= 0 ? 1 : -1;

    if (dist > stopDist) {
      jerry.isWalking = true;
      const step = Math.min(dist - stopDist, jerry.speed * dt);
      jerry.x += jerry.facing * step;
      jerry.walkPhase += dt * 11;
    } else {
      // Jerry reached the danger and starts interacting!
      jerry.isWalking = false;
      state = 'HARMING';
      stateTimer = 0;
      harmSoundPlayed = false;
      keelSoundPlayed = false;

      // Tip away from the danger if there is room inside the room
      const awayDir = -jerry.facing;
      const wouldGoOffLeft = jerry.x < 175 && awayDir === -1;
      const wouldGoOffRight = jerry.x > CANVAS_W - 175 && awayDir === 1;
      jerry.fallDir = wouldGoOffLeft ? 1 : wouldGoOffRight ? -1 : awayDir;
    }
    return;
  }

  if (state === 'SAVED' && activeDanger) {
    activeDanger.x += activeDanger.vx * dt;
    activeDanger.y += activeDanger.vy * dt;
    activeDanger.vy += 850 * dt;
    activeDanger.rotation += activeDanger.vRot * dt;

    const offScreen =
      activeDanger.x < -180 ||
      activeDanger.x > CANVAS_W + 180 ||
      activeDanger.y < -220 ||
      activeDanger.y > CANVAS_H + 180;

    if (offScreen || stateTimer > 0.75) {
      activeDanger = null;
      state = 'WAITING';
      stateTimer = 0;
      waitDuration = 0.85 + Math.random() * 0.45;
    }
    return;
  }

  if (state === 'HARMING' && activeDanger) {
    const def = activeDanger.def;
    const duration = def.harmDuration ?? 1.5;
    const progress = Math.min(1, stateTimer / duration);

    if (def.updateJerry) {
      def.updateJerry(jerry, progress, time);
    }

    const soundAt = Math.max(0.2, (def.fallAt ?? 0.5) - 0.14);
    if (!harmSoundPlayed && progress >= soundAt) {
      harmSoundPlayed = true;
      if (def.sound) playHarmSound(def.sound);
    }

    const fallAt = def.fallAt ?? 0.5;
    if (progress >= fallAt) {
      if (!keelSoundPlayed) {
        keelSoundPlayed = true;
        playKeelOver();
      }
      const fallT = Math.min(1, (progress - fallAt) / 0.16);
      // Crisp cartoon tip-over to completely horizontal
      jerry.deadProgress = 1 - Math.pow(1 - fallT, 2);
    }

    if (progress >= 1) {
      jerry.deadProgress = 1;
      jerry.shakeX = 0;
      state = 'DEAD';
      stateTimer = 0;
    }
    return;
  }

  if (state === 'DEAD') {
    jerry.deadProgress = 1;
    if (stateTimer >= 2.2) {
      resetAfterDead();
    }
  }
}

function drawRoom(ctx) {
  // Wall
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, CANVAS_W, FLOOR_Y);

  // Subtle cartoon wallpaper vertical stripes
  ctx.fillStyle = '#f6f2e7';
  for (let x = 20; x < CANVAS_W; x += 64) {
    ctx.fillRect(x, 0, 22, FLOOR_Y);
  }

  // Simple cartoon window on the back wall (purely decorative, no text)
  ctx.save();
  const wx = 330;
  const wy = 92;
  const ww = 140;
  const wh = 120;
  ctx.fillStyle = '#cde8ff';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(wx, wy, ww, wh, 8);
  ctx.fill();
  ctx.stroke();

  // Simple cartoon cloud inside window
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(wx + 48, wy + 52, 16, 0, Math.PI * 2);
  ctx.arc(wx + 66, wy + 46, 20, 0, Math.PI * 2);
  ctx.arc(wx + 86, wy + 53, 15, 0, Math.PI * 2);
  ctx.fill();

  // Window crossbars
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2);
  ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();

  // Windowsill
  ctx.fillStyle = '#f4ebd9';
  ctx.beginPath();
  ctx.roundRect(wx - 10, wy + wh - 2, ww + 20, 12, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Baseboard trim
  ctx.fillStyle = '#efe6d5';
  ctx.fillRect(0, FLOOR_Y - 18, CANVAS_W, 18);
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y - 18);
  ctx.lineTo(CANVAS_W, FLOOR_Y - 18);
  ctx.stroke();

  // Wooden floor
  ctx.fillStyle = '#e6ccb2';
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);

  // Floor horizon line
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(CANVAS_W, FLOOR_Y);
  ctx.stroke();

  // Simple cartoon floorboard lines
  ctx.strokeStyle = 'rgba(34, 34, 34, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y + 30);
  ctx.lineTo(CANVAS_W, FLOOR_Y + 30);
  ctx.moveTo(0, FLOOR_Y + 62);
  ctx.lineTo(CANVAS_W, FLOOR_Y + 62);
  ctx.stroke();
}

function drawDangerLabel(ctx, label, x) {
  ctx.save();
  ctx.font = '700 22px "Comic Sans MS", "Chalkboard SE", "Trebuchet MS", sans-serif';
  const metrics = ctx.measureText(label);
  const padX = 18;
  const boxW = metrics.width + padX * 2;
  const boxH = 40;

  // Keep label cleanly inside the canvas bounds near top of room
  const cx = Math.max(boxW / 2 + 18, Math.min(CANVAS_W - boxW / 2 - 18, x));
  const cy = 44;

  // Cartoon tag pill
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH, 12);
  ctx.fill();
  ctx.stroke();

  // Label text
  ctx.fillStyle = '#222';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy + 1);
  ctx.restore();
}

function drawFlingLines(ctx, danger) {
  ctx.save();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const dir = Math.sign(danger.vx) || 1;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(danger.x - dir * 42, danger.y - 20 + i * 16);
    ctx.lineTo(danger.x - dir * 88, danger.y + 8 + i * 16);
    ctx.stroke();
  }
  ctx.restore();
}

function render(time) {
  drawRoom(ctx);

  // Danger background layer (if harming and danger defines drawHarmBack)
  if (activeDanger && (state === 'HARMING' || state === 'DEAD')) {
    const def = activeDanger.def;
    const progress =
      state === 'DEAD' ? 1 : Math.min(1, stateTimer / (def.harmDuration ?? 1.5));
    if (def.drawHarmBack) {
      def.drawHarmBack(ctx, activeDanger, jerry, progress, time);
    }
  }

  // Draw Jerry
  drawJerry(ctx, jerry, time);

  // Draw active danger
  if (activeDanger) {
    const def = activeDanger.def;

    if (state === 'DROPPING' || state === 'WALKING') {
      def.drawIdle(ctx, activeDanger, time);
      drawDangerLabel(ctx, def.label, activeDanger.x);
    } else if (state === 'SAVED') {
      drawFlingLines(ctx, activeDanger);
      def.drawIdle(ctx, activeDanger, time);
    } else if (state === 'HARMING' || state === 'DEAD') {
      const progress =
        state === 'DEAD' ? 1 : Math.min(1, stateTimer / (def.harmDuration ?? 1.5));
      if (def.drawHarmFront) {
        def.drawHarmFront(ctx, activeDanger, jerry, progress, time);
      } else {
        def.drawIdle(ctx, activeDanger, time);
      }
      drawDangerLabel(ctx, def.label, activeDanger.x);
    }
  }
}

let lastTimestamp = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  const time = now / 1000;

  update(dt, time);
  render(time);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
