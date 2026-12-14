import { DANGERS } from './dangers/index.js';
import { GOODS } from './goods/index.js';
import { FLOOR_Y, createJerry, drawJerry } from './jerry.js';
import {
  unlockAudio,
  playWhoosh,
  playJump,
  playYesBoost,
  playGoodPop,
  playDropThud,
  playHarmSound,
  playKeelOver,
} from './sound.js';

const CANVAS_W = 800;
const CANVAS_H = 500;
const MIN_X = 115;
const MAX_X = 685;
const JERRY_JUMP_VEL = -710;
const JERRY_GRAVITY = 1550;
const JUMP_CLEAR_HEIGHT = 54;

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const noJerryBtn = document.getElementById('no-jerry-btn');
const jumpJerryBtn = document.getElementById('jump-jerry-btn');
const jerryYesBtn = document.getElementById('jerry-yes-btn');

function setupCanvasResolution() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = CANVAS_W * dpr;
  canvas.height = CANVAS_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
setupCanvasResolution();

const jerry = createJerry(240);

// Game phase: 'PLAYING' | 'HARMING' | 'DEAD'
let gamePhase = 'PLAYING';
let phaseTimer = 0;

let score = 0;
let runTime = 0;
let spawnTimer = 0.65;
let jerryPauseTimer = 0;
let nextUid = 1;
let spawnCount = 0;
let goodSpawnCount = 0;
let lastBadId = null;
let lastGoodId = null;
let dangerBag = [];
let goodBag = [];
let kindBag = [];

// Active items in the room (both good and bad)
// { uid, kind: 'bad'|'good', def, x, y, vx, vy, rotation, vRot, bounced, status: 'DROPPING'|'LANDED'|'FLUNG', approved }
let items = [];
let targetItemId = null;

// Active harming item when gamePhase === 'HARMING' | 'DEAD'
let harmingItem = null;
let harmSoundPlayed = false;
let keelSoundPlayed = false;

// Universal pop-away + floating points effects for collected good things
// { x, y, age, duration, points, scored }
let popEffects = [];

function getDifficulty() {
  return Math.min(1, runTime / 65);
}

function getMaxSimultaneousItems() {
  if (runTime < 10) return 1;
  if (runTime < 22) return 2;
  if (runTime < 38) return 3;
  if (runTime < 55) return 4;
  return 5;
}

function getGravity() {
  return 1850 + getDifficulty() * 1350;
}

function getSpawnInterval() {
  const d = getDifficulty();
  return Math.max(0.55, 1.3 - d * 0.72);
}

function getJerryBaseSpeed() {
  return 135 + getDifficulty() * 65;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function refillBag(pool, lastId) {
  const bag = shuffleArray(pool);
  // Avoid immediate back-to-back repeat across bag boundary
  if (bag.length > 1 && bag[bag.length - 1].id === lastId) {
    [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
  }
  return bag;
}

function pickDangerDef() {
  if (DANGERS.length === 0) return null;
  if (DANGERS.length === 1) return DANGERS[0];
  if (dangerBag.length === 0) {
    dangerBag = refillBag(DANGERS, lastBadId);
  }
  const chosen = dangerBag.pop();
  lastBadId = chosen.id;
  return chosen;
}

function pickGoodDef() {
  if (GOODS.length === 0) return null;
  if (GOODS.length === 1) return GOODS[0];

  // Always make the blue MultiPail bucket the 1st good thing of every run
  if (goodSpawnCount === 0) {
    const bucket = GOODS.find((g) => g.id === 'blue-multipail');
    if (bucket) {
      goodBag = refillBag(
        GOODS.filter((g) => g.id !== 'blue-multipail'),
        'blue-multipail'
      );
      goodSpawnCount += 1;
      lastGoodId = bucket.id;
      return bucket;
    }
  }

  if (goodBag.length === 0) {
    goodBag = refillBag(GOODS, lastGoodId);
  }
  const chosen = goodBag.pop();
  goodSpawnCount += 1;
  lastGoodId = chosen.id;
  return chosen;
}

function pickSpawnKind() {
  // Start with 1 bad thing, then 1 good thing (always blue MultiPail)
  if (spawnCount === 0) return 'bad';
  if (spawnCount === 1) return 'good';

  // Equal 50/50 shuffle bag for good vs. bad drops
  if (kindBag.length === 0) {
    kindBag = shuffleArray(['bad', 'good', 'bad', 'good']);
  }
  return kindBag.pop();
}

function pickSpawnX(singleItemMode) {
  const active = items.filter((it) => it.status !== 'FLUNG');
  const minJerryDist = singleItemMode ? 200 : 105;
  const minItemGap = 80;

  for (let attempt = 0; attempt < 35; attempt++) {
    const candidate = MIN_X + Math.random() * (MAX_X - MIN_X);
    if (Math.abs(candidate - jerry.x) < minJerryDist) continue;
    const tooCloseToOther = active.some((it) => Math.abs(it.x - candidate) < minItemGap);
    if (tooCloseToOther) continue;
    return candidate;
  }

  return jerry.x < CANVAS_W / 2 ? MAX_X - 35 : MIN_X + 35;
}

function spawnItem() {
  const kind = pickSpawnKind();
  const def = kind === 'bad' ? pickDangerDef() : pickGoodDef();
  if (!def) return;

  const singleItemMode = getMaxSimultaneousItems() === 1;
  const x = pickSpawnX(singleItemMode);
  spawnCount += 1;

  items.push({
    uid: nextUid++,
    kind,
    def,
    x,
    y: -65,
    vx: 0,
    vy: 0,
    rotation: 0,
    vRot: 0,
    bounced: false,
    status: 'DROPPING',
    approved: false,
  });
}

function getTargetItem() {
  if (targetItemId == null) return null;
  const found = items.find((it) => it.uid === targetItemId && it.status === 'LANDED');
  if (!found) {
    targetItemId = null;
    return null;
  }
  return found;
}

function pickJerryTarget() {
  const landed = items.filter((it) => it.status === 'LANDED');
  if (landed.length === 0) {
    targetItemId = null;
    return null;
  }

  const approved = landed.find((it) => it.approved);
  if (approved) {
    targetItemId = approved.uid;
    return approved;
  }

  const chosen = landed[Math.floor(Math.random() * landed.length)];
  targetItemId = chosen.uid;
  return chosen;
}

function getActionableItem() {
  const current = getTargetItem();
  if (current) return current;

  const landed = items.filter((it) => it.status === 'LANDED');
  if (landed.length > 0) {
    landed.sort((a, b) => Math.abs(a.x - jerry.x) - Math.abs(b.x - jerry.x));
    return landed[0];
  }

  const dropping = items.filter((it) => it.status === 'DROPPING');
  if (dropping.length > 0) {
    dropping.sort((a, b) => b.y - a.y);
    return dropping[0];
  }

  return null;
}

function flashButton(btn) {
  btn.classList.add('pressed');
  setTimeout(() => btn.classList.remove('pressed'), 110);
}

function triggerNoJerry() {
  unlockAudio();
  flashButton(noJerryBtn);

  if (gamePhase === 'DEAD' && phaseTimer > 0.45) {
    resetAfterDead();
    return;
  }
  if (gamePhase !== 'PLAYING') return;

  const target = getActionableItem();
  // Jerry stops right where the user hit NO JERRY
  jerry.isWalking = false;
  jerry.armReach = 0;
  jerry.armRaise = 0;

  if (!target) return;

  const flingDir = target.x >= jerry.x ? 1 : -1;
  target.status = 'FLUNG';
  target.approved = false;
  target.vx = flingDir * 980;
  target.vy = -680;
  target.vRot = flingDir * 14;

  if (target.uid === targetItemId) {
    targetItemId = null;
  }

  jerryPauseTimer = 0.35;
  playWhoosh();
}

function triggerJumpJerry() {
  unlockAudio();
  flashButton(jumpJerryBtn);

  if (gamePhase === 'DEAD' && phaseTimer > 0.45) {
    resetAfterDead();
    return;
  }
  if (gamePhase !== 'PLAYING') return;

  if (!jerry.isJumping) {
    jerry.isJumping = true;
    jerry.vy = JERRY_JUMP_VEL;
    jerryPauseTimer = 0;
    playJump();
  }
}

function triggerJerryYes() {
  unlockAudio();
  flashButton(jerryYesBtn);

  if (gamePhase === 'DEAD' && phaseTimer > 0.45) {
    resetAfterDead();
    return;
  }
  if (gamePhase !== 'PLAYING') return;

  const target = getActionableItem();
  if (!target) return;

  target.approved = true;
  if (target.status === 'LANDED') {
    targetItemId = target.uid;
  }
  jerryPauseTimer = 0;
  playYesBoost();
}

function collectGoodItem(item) {
  const scored = item.approved;
  const pts = scored ? (item.def.points ?? 100) : 0;
  if (scored) {
    score += pts;
  }

  popEffects.push({
    x: item.x,
    y: item.y - 34,
    age: 0,
    duration: 0.85,
    points: pts,
    scored,
  });

  playGoodPop(scored);
  items = items.filter((it) => it.uid !== item.uid);
  if (targetItemId === item.uid) {
    targetItemId = null;
  }
  jerry.isWalking = false;
  jerryPauseTimer = 0.18;
}

function startHarming(item) {
  harmingItem = item;
  items = items.filter((it) => it.uid !== item.uid);
  targetItemId = null;

  jerry.y = FLOOR_Y;
  jerry.vy = 0;
  jerry.isJumping = false;
  jerry.isWalking = false;
  jerry.facing = item.x >= jerry.x ? 1 : -1;

  gamePhase = 'HARMING';
  phaseTimer = 0;
  harmSoundPlayed = false;
  keelSoundPlayed = false;

  const awayDir = -jerry.facing;
  const wouldGoOffLeft = jerry.x < 175 && awayDir === -1;
  const wouldGoOffRight = jerry.x > CANVAS_W - 175 && awayDir === 1;
  jerry.fallDir = wouldGoOffLeft ? 1 : wouldGoOffRight ? -1 : awayDir;
}

function resetAfterDead() {
  jerry.y = FLOOR_Y;
  jerry.vy = 0;
  jerry.isJumping = false;
  jerry.deadProgress = 0;
  jerry.armReach = 0;
  jerry.armRaise = 0;
  jerry.tint = null;
  jerry.shakeX = 0;
  jerry.isWalking = false;

  harmingItem = null;
  items = [];
  popEffects = [];
  targetItemId = null;

  score = 0;
  runTime = 0;
  spawnCount = 0;
  goodSpawnCount = 0;
  dangerBag = [];
  goodBag = [];
  kindBag = [];
  spawnTimer = 0.65;
  jerryPauseTimer = 0;
  gamePhase = 'PLAYING';
  phaseTimer = 0;
}

noJerryBtn.addEventListener('click', triggerNoJerry);
jumpJerryBtn.addEventListener('click', triggerJumpJerry);
jerryYesBtn.addEventListener('click', triggerJerryYes);

window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyN' || e.code === 'KeyA') {
    e.preventDefault();
    triggerNoJerry();
  } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    e.preventDefault();
    triggerJumpJerry();
  } else if (e.code === 'ArrowRight' || e.code === 'KeyY' || e.code === 'KeyD') {
    e.preventDefault();
    triggerJerryYes();
  }
});

function update(dt, time) {
  phaseTimer += dt;

  for (const fx of popEffects) {
    fx.age += dt;
  }
  popEffects = popEffects.filter((fx) => fx.age < fx.duration);

  if (gamePhase === 'PLAYING') {
    runTime += dt;

    // 1. Update Jerry's jump physics
    if (jerry.isJumping) {
      jerry.vy += JERRY_GRAVITY * dt;
      jerry.y += jerry.vy * dt;
      if (jerry.y >= FLOOR_Y) {
        jerry.y = FLOOR_Y;
        jerry.vy = 0;
        jerry.isJumping = false;
      }
    }
    const jumpHeight = FLOOR_Y - jerry.y;

    // 2. Update all items (dropping & flung)
    const gravity = getGravity();
    for (const item of items) {
      if (item.status === 'DROPPING') {
        item.vy += gravity * dt;
        item.y += item.vy * dt;
        if (item.y >= FLOOR_Y) {
          item.y = FLOOR_Y;
          if (!item.bounced) {
            item.bounced = true;
            item.vy = -190;
            playDropThud();
          } else {
            item.vy = 0;
            item.status = 'LANDED';
          }
        }
      } else if (item.status === 'FLUNG') {
        item.x += item.vx * dt;
        item.y += item.vy * dt;
        item.vy += 850 * dt;
        item.rotation += item.vRot * dt;
      }
    }

    items = items.filter((item) => {
      if (item.status !== 'FLUNG') return true;
      return (
        item.x > -200 &&
        item.x < CANVAS_W + 200 &&
        item.y > -240 &&
        item.y < CANVAS_H + 200
      );
    });

    // 3. Spawn new items as room allows
    const activeCount = items.filter((it) => it.status !== 'FLUNG').length;
    const maxItems = getMaxSimultaneousItems();
    if (activeCount < maxItems) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnItem();
        spawnTimer = getSpawnInterval() * (0.85 + Math.random() * 0.3);
      }
    }

    // 4. Move Jerry toward his target item
    if (jerryPauseTimer > 0 && !jerry.isJumping) {
      jerryPauseTimer -= dt;
      jerry.isWalking = false;
      return;
    }

    let target = getTargetItem();
    if (!target) {
      target = pickJerryTarget();
    }

    if (target) {
      const dx = target.x - jerry.x;
      const dist = Math.abs(dx);
      const stopDist = target.def.interactDistance ?? (target.kind === 'good' ? 50 : 58);

      jerry.facing = dx >= 0 ? 1 : -1;

      if (dist > stopDist) {
        jerry.isWalking = true;
        const speedMult = target.approved ? 2.4 : 1;
        const moveSpeed = getJerryBaseSpeed() * speedMult;
        const step = Math.min(dist - stopDist, moveSpeed * dt);
        jerry.x += jerry.facing * step;
        jerry.walkPhase += dt * (target.approved ? 18 : 11);
      } else if (target.kind === 'good') {
        collectGoodItem(target);
        return;
      } else if (jumpHeight < JUMP_CLEAR_HEIGHT) {
        startHarming(target);
        return;
      }
    } else {
      jerry.isWalking = false;
    }

    // 5. Hazard collision: running into ANY landed bad thing kills Jerry unless he jumps over it!
    if (jumpHeight < JUMP_CLEAR_HEIGHT) {
      for (const item of items) {
        if (item.kind !== 'bad' || item.status !== 'LANDED') continue;
        if (item.uid === targetItemId) continue;
        if (Math.abs(item.x - jerry.x) <= 34) {
          startHarming(item);
          return;
        }
      }
    }

    return;
  }

  if (gamePhase === 'HARMING' && harmingItem) {
    const def = harmingItem.def;
    const duration = def.harmDuration ?? 1.5;
    const progress = Math.min(1, phaseTimer / duration);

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
      jerry.deadProgress = 1 - Math.pow(1 - fallT, 2);
    }

    if (progress >= 1) {
      jerry.deadProgress = 1;
      jerry.shakeX = 0;
      gamePhase = 'DEAD';
      phaseTimer = 0;
    }
    return;
  }

  if (gamePhase === 'DEAD') {
    jerry.deadProgress = 1;
    if (phaseTimer >= 2.2) {
      resetAfterDead();
    }
  }
}

function drawRoom(ctx) {
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, CANVAS_W, FLOOR_Y);

  ctx.fillStyle = '#f6f2e7';
  for (let x = 20; x < CANVAS_W; x += 64) {
    ctx.fillRect(x, 0, 22, FLOOR_Y);
  }

  // Simple cartoon window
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

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(wx + 48, wy + 52, 16, 0, Math.PI * 2);
  ctx.arc(wx + 66, wy + 46, 20, 0, Math.PI * 2);
  ctx.arc(wx + 86, wy + 53, 15, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2);
  ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();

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

  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(CANVAS_W, FLOOR_Y);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(34, 34, 34, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y + 30);
  ctx.lineTo(CANVAS_W, FLOOR_Y + 30);
  ctx.moveTo(0, FLOOR_Y + 62);
  ctx.lineTo(CANVAS_W, FLOOR_Y + 62);
  ctx.stroke();
}

function drawTargetHighlight(ctx, item, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 5.5);

  ctx.save();
  // Subtle warm-gold spotlight pool on the floor under the targeted item
  ctx.fillStyle = `rgba(255, 209, 102, ${0.28 + pulse * 0.18})`;
  ctx.beginPath();
  ctx.ellipse(item.x, FLOOR_Y + 2, 44 + pulse * 5, 11 + pulse * 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle pulsing dashed halo behind the targeted item
  ctx.strokeStyle = `rgba(245, 158, 11, ${0.45 + pulse * 0.35})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.arc(item.x, item.y - 36, 42 + pulse * 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawScoreBadge(ctx) {
  ctx.save();
  const text = String(score);
  ctx.font = '900 26px "Comic Sans MS", "Chalkboard SE", sans-serif';
  const tw = ctx.measureText(text).width;
  const w = Math.max(66, tw + 30);
  const h = 42;
  const x = CANVAS_W - w - 18;
  const y = 16;

  ctx.fillStyle = '#ffd166';
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#222';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

function drawItemLabels(ctx, labeledItems) {
  if (labeledItems.length === 0) return;

  ctx.save();
  ctx.font = '700 16px "Comic Sans MS", "Chalkboard SE", "Trebuchet MS", sans-serif';

  const placed = [];
  const sorted = [...labeledItems].sort((a, b) => a.x - b.x);

  for (const item of sorted) {
    const label = item.def.label;
    const tw = ctx.measureText(label).width;
    const boxW = tw + 20;
    const boxH = 30;
    const cx = Math.max(boxW / 2 + 12, Math.min(CANVAS_W - boxW / 2 - 12, item.x));
    let cy = FLOOR_Y + 38;

    for (const prev of placed) {
      const horizOverlap = Math.abs(cx - prev.cx) < (boxW + prev.boxW) / 2 + 6;
      const vertOverlap = Math.abs(cy - prev.cy) < boxH + 4;
      if (horizOverlap && vertOverlap) {
        cy = prev.cy + boxH + 6;
      }
    }
    cy = Math.min(CANVAS_H - boxH / 2 - 6, cy);
    const isTarget = gamePhase === 'PLAYING' && item.uid === targetItemId;
    placed.push({ cx, cy, boxW, boxH, label, isTarget });
  }

  for (const p of placed) {
    ctx.fillStyle = p.isTarget ? '#fef3c7' : '#ffffff';
    ctx.strokeStyle = p.isTarget ? '#d97706' : '#222';
    ctx.lineWidth = p.isTarget ? 3.5 : 3;
    ctx.beginPath();
    ctx.roundRect(p.cx - p.boxW / 2, p.cy - p.boxH / 2, p.boxW, p.boxH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#222';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.label, p.cx, p.cy + 1);
  }
  ctx.restore();
}

function drawFlingLines(ctx, item) {
  ctx.save();
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const dir = Math.sign(item.vx) || 1;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(item.x - dir * 42, item.y - 20 + i * 16);
    ctx.lineTo(item.x - dir * 88, item.y + 8 + i * 16);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPopEffects(ctx) {
  for (const fx of popEffects) {
    const t = Math.min(1, fx.age / fx.duration);
    const alpha = 1 - t;

    ctx.save();
    ctx.globalAlpha = alpha;

    const burstR = 16 + t * 52;
    const count = fx.scored ? 8 : 5;
    for (let i = 0; i < count; i++) {
      const a = (i * Math.PI * 2) / count + t * 0.6;
      const px = fx.x + Math.cos(a) * burstR;
      const py = fx.y + Math.sin(a) * burstR;
      ctx.fillStyle = fx.scored ? (i % 2 === 0 ? '#ffd166' : '#2a9d4f') : '#ced4da';
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, (fx.scored ? 7 : 5) * (1 - t * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (fx.scored && fx.points > 0) {
      const riseY = fx.y - 16 - t * 56;
      ctx.font = '900 30px "Comic Sans MS", "Chalkboard SE", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#222';
      ctx.strokeText(`+${fx.points}`, fx.x, riseY);
      ctx.fillStyle = '#2ec4b6';
      ctx.fillText(`+${fx.points}`, fx.x, riseY);
    }

    ctx.restore();
  }
}

function drawItem(ctx, item, time) {
  if (item.status === 'FLUNG') {
    drawFlingLines(ctx, item);
  }
  if (item.kind === 'bad') {
    item.def.drawIdle(ctx, item, time);
  } else {
    item.def.draw(ctx, item, time);
  }
}

function render(time) {
  drawRoom(ctx);

  // Highlight the item Jerry is currently going toward
  if (gamePhase === 'PLAYING') {
    const target = getTargetItem();
    if (target) {
      drawTargetHighlight(ctx, target, time);
    }
  }

  // Harm background layer if needed
  if (harmingItem && (gamePhase === 'HARMING' || gamePhase === 'DEAD')) {
    const def = harmingItem.def;
    const progress =
      gamePhase === 'DEAD' ? 1 : Math.min(1, phaseTimer / (def.harmDuration ?? 1.5));
    if (def.drawHarmBack) {
      def.drawHarmBack(ctx, harmingItem, jerry, progress, time);
    }
  }

  // Draw non-harming items behind Jerry so he visibly leaps OVER them when jumping
  for (const item of items) {
    drawItem(ctx, item, time);
  }

  // Draw Jerry
  drawJerry(ctx, jerry, time);

  // Draw active harming item on top of Jerry
  if (harmingItem && (gamePhase === 'HARMING' || gamePhase === 'DEAD')) {
    const def = harmingItem.def;
    const progress =
      gamePhase === 'DEAD' ? 1 : Math.min(1, phaseTimer / (def.harmDuration ?? 1.5));
    if (def.drawHarmFront) {
      def.drawHarmFront(ctx, harmingItem, jerry, progress, time);
    } else {
      def.drawIdle(ctx, harmingItem, time);
    }
  }

  drawPopEffects(ctx);

  const labeled = items.filter((it) => it.status !== 'FLUNG');
  if (harmingItem) labeled.push(harmingItem);
  drawItemLabels(ctx, labeled);

  drawScoreBadge(ctx);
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
