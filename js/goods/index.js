/**
 * GOOD THINGS REGISTRY (for agents & contributors)
 *
 * All good things share the same universal pop-away + floating points animation
 * when Jerry gets them. To add a new good thing, simply append an object to
 * `GOODS` below with:
 *   - `id`: unique slug string
 *   - `label`: short basic label shown when it drops in
 *   - `points`: points awarded when collected after pressing "JERRY YES"
 *   - `interactDistance` (optional, default 52): px distance where Jerry grabs it
 *   - `draw(ctx, item, time)`: draws the cartoon icon anchored at `(item.x, item.y)`
 *     (bottom-center on the floor), applying `item.rotation`.
 */

function withTransform(ctx, item, fn) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation || 0);
  fn();
  ctx.restore();
}

export const GOODS = [
  {
    id: 'pile-of-money',
    label: 'pile of money',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;
        // 3 stacked green bill bundles
        const layers = [
          { y: -16, x: 0 },
          { y: -28, x: -3 },
          { y: -40, x: 2 },
        ];
        for (const l of layers) {
          ctx.fillStyle = '#52b788';
          ctx.beginPath();
          ctx.roundRect(l.x - 32, l.y, 64, 16, 4);
          ctx.fill();
          ctx.stroke();

          // Gold paper band
          ctx.fillStyle = '#ffd166';
          ctx.fillRect(l.x - 8, l.y, 16, 16);
          ctx.strokeRect(l.x - 8, l.y, 16, 16);
        }

        // Dollar sign on top
        ctx.fillStyle = '#1b4332';
        ctx.font = '900 16px "Comic Sans MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', 2, -32);
      });
    },
  },

  {
    id: 'bluesky-like',
    label: 'bluesky like',
    points: 100,
    draw(ctx, item, time) {
      withTransform(ctx, item, () => {
        const pulse = 1 + Math.sin(time * 5) * 0.05;
        ctx.scale(pulse, pulse);
        ctx.translate(0, -30);

        // Soft Bluesky blue halo behind the pink like heart
        ctx.fillStyle = 'rgba(17, 133, 254, 0.18)';
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.fill();

        // Bold cartoon heart (Bluesky like symbol)
        ctx.fillStyle = '#ec4899';
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 22);
        ctx.bezierCurveTo(-34, 2, -30, -26, -12, -26);
        ctx.bezierCurveTo(-3, -26, 0, -17, 0, -14);
        ctx.bezierCurveTo(0, -17, 3, -26, 12, -26);
        ctx.bezierCurveTo(30, -26, 34, 2, 0, 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Shine highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.ellipse(-12, -12, 5, 3, -0.6, 0, Math.PI * 2);
        ctx.fill();
      });
    },
  },

  {
    id: 'rsi',
    label: 'RSI',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.fillStyle = '#fff3b0';
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-34, -52, 68, 50, 12);
        ctx.fill();
        ctx.stroke();

        // Subtle green upward zigzag behind text
        ctx.strokeStyle = '#2a9d4f';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-24, -12);
        ctx.lineTo(-10, -24);
        ctx.lineTo(4, -16);
        ctx.lineTo(22, -40);
        ctx.stroke();

        ctx.fillStyle = '#222';
        ctx.font = '900 22px "Comic Sans MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('RSI', 0, -26);
      });
    },
  },

  {
    id: 'world-peace',
    label: 'world peace',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.translate(0, -30);

        // Cartoon Earth globe
        ctx.fillStyle = '#4ea8de';
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 28, 0, Math.PI * 2);
        ctx.fill();

        // Green continents clipped inside globe
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = '#52b788';
        ctx.beginPath();
        ctx.ellipse(-12, -8, 12, 9, 0.3, 0, Math.PI * 2);
        ctx.ellipse(13, 6, 11, 13, -0.2, 0, Math.PI * 2);
        ctx.ellipse(-8, 16, 10, 7, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Globe outline
        ctx.beginPath();
        ctx.arc(0, 0, 28, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp white peace symbol overlay
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.moveTo(0, -15);
        ctx.lineTo(0, 15);
        ctx.moveTo(0, 0);
        ctx.lineTo(-10.5, 10.5);
        ctx.moveTo(0, 0);
        ctx.lineTo(10.5, 10.5);
        ctx.stroke();
      });
    },
  },

  {
    id: 'large-diamond',
    label: 'large diamond',
    points: 100,
    draw(ctx, item, time) {
      withTransform(ctx, item, () => {
        ctx.translate(0, -28);

        // Faceted cartoon diamond
        ctx.fillStyle = '#72efdd';
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-20, -22);
        ctx.lineTo(20, -22);
        ctx.lineTo(32, -6);
        ctx.lineTo(0, 26);
        ctx.lineTo(-32, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Facet lines
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-32, -6);
        ctx.lineTo(32, -6);
        ctx.moveTo(-12, -22);
        ctx.lineTo(-10, -6);
        ctx.lineTo(0, 26);
        ctx.moveTo(12, -22);
        ctx.lineTo(10, -6);
        ctx.lineTo(0, 26);
        ctx.stroke();

        // Twinkle sparkle
        const s = 5 + Math.sin(time * 8) * 2.5;
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(24 - s, -26);
        ctx.lineTo(24 + s, -26);
        ctx.moveTo(24, -26 - s);
        ctx.lineTo(24, -26 + s);
        ctx.stroke();
      });
    },
  },

  {
    id: 'hubble-telescope',
    label: 'Hubble Space Telescope',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.translate(0, -34);
        ctx.rotate(-0.35);

        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;

        // Blue solar panel wings
        ctx.fillStyle = '#1d4ed8';
        ctx.beginPath();
        ctx.roundRect(-42, -9, 26, 18, 3);
        ctx.roundRect(16, -9, 26, 18, 3);
        ctx.fill();
        ctx.stroke();

        // Solar grid lines
        ctx.strokeStyle = '#93c5fd';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-29, -9);
        ctx.lineTo(-29, 9);
        ctx.moveTo(29, -9);
        ctx.lineTo(29, 9);
        ctx.stroke();

        // Silver telescope cylinder body
        ctx.fillStyle = '#d1d5db';
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(-15, -24, 30, 48, 6);
        ctx.fill();
        ctx.stroke();

        // Aperture ring at top
        ctx.fillStyle = '#374151';
        ctx.beginPath();
        ctx.ellipse(0, -24, 14, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Gold foil band
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-15, 6, 30, 8);
        ctx.strokeRect(-15, 6, 30, 8);
      });
    },
  },

  {
    id: 'rust-lang',
    label: 'Rust',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.translate(0, -30);

        // Cartoon Rust gear / cogwheel
        ctx.fillStyle = '#e76f51';
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;

        const teeth = 10;
        const outerR = 29;
        const innerR = 22;
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const r = i % 2 === 0 ? outerR : innerR;
          const a = (i * Math.PI) / teeth;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner cream circle
        ctx.fillStyle = '#fffdf7';
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Bold R
        ctx.fillStyle = '#222';
        ctx.font = '900 22px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('R', 0, 1);
      });
    },
  },

  {
    id: 'aoc',
    label: 'AOC',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.translate(0, -30);

        // Bold cartoon campaign badge
        ctx.fillStyle = '#3a86ff';
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 29, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner accent ring
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.stroke();

        // Bold AOC lettering
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 18px "Comic Sans MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('AOC', 0, 1);
      });
    },
  },

  {
    id: 'apple-studio',
    label: 'Apple Studio computer',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;

        // Compact brushed-aluminum Mac Studio cube
        ctx.fillStyle = '#e5e7eb';
        ctx.beginPath();
        ctx.roundRect(-34, -44, 68, 42, 10);
        ctx.fill();
        ctx.stroke();

        // Subtle metallic top highlight
        ctx.fillStyle = '#f9fafb';
        ctx.beginPath();
        ctx.roundRect(-29, -40, 58, 10, 4);
        ctx.fill();

        // Dark front base rim
        ctx.fillStyle = '#374151';
        ctx.fillRect(-28, -4, 56, 4);

        // Front USB-C ports, SD slot, and power LED
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(-20, -18, 6, 3);
        ctx.fillRect(-10, -18, 6, 3);
        ctx.fillRect(2, -18, 14, 3);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(23, -16.5, 2, 0, Math.PI * 2);
        ctx.fill();
      });
    },
  },

  {
    id: 'linus-torvalds',
    label: 'Linus Torvalds',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;

        // Cheerful portrait badge + tiny Tux penguin
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(-6, -30, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Hair
        ctx.fillStyle = '#6c584c';
        ctx.beginPath();
        ctx.arc(-6, -37, 22, Math.PI, 0);
        ctx.fill();

        // Glasses + smile
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-18, -36, 10, 8);
        ctx.strokeRect(-4, -36, 10, 8);
        ctx.beginPath();
        ctx.arc(-6, -21, 7, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();

        // Cute mini Tux penguin on the right
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.ellipse(22, -18, 11, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(22, -15, 6.5, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(19, -25);
        ctx.lineTo(25, -25);
        ctx.lineTo(22, -21);
        ctx.closePath();
        ctx.fill();
      });
    },
  },

  {
    id: 'atmosphere',
    label: 'Atmosphere',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.translate(0, -30);
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;

        // Hip-hop vinyl record
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.arc(-4, 0, 27, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Center record label
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(-4, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Center spindle hole
        ctx.fillStyle = '#fffdf7';
        ctx.beginPath();
        ctx.arc(-4, 0, 3, 0, Math.PI * 2);
        ctx.fill();

        // Classic microphone on right
        ctx.fillStyle = '#9ca3af';
        ctx.beginPath();
        ctx.arc(20, -12, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#374151';
        ctx.beginPath();
        ctx.roundRect(16, -3, 8, 22, 3);
        ctx.fill();
        ctx.stroke();
      });
    },
  },

  {
    id: 'the-replacements',
    label: 'The Replacements',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.translate(0, -30);
        ctx.rotate(-0.45);
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;

        // Punk electric guitar body
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.ellipse(-10, 6, 20, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // White pickguard
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-6, 8, 8, 0, Math.PI * 2);
        ctx.fill();

        // Guitar neck & headstock
        ctx.fillStyle = '#d4a373';
        ctx.beginPath();
        ctx.roundRect(6, 1, 30, 8, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.roundRect(34, -2, 10, 13, 3);
        ctx.fill();
        ctx.stroke();
      });
    },
  },

  {
    id: 'minnesota-vikings',
    label: 'Minnesota Vikings',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.translate(0, -28);
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;

        // Purple Vikings football helmet
        ctx.fillStyle = '#4f2683';
        ctx.beginPath();
        ctx.arc(0, 0, 26, Math.PI * 0.8, Math.PI * 2.15, false);
        ctx.lineTo(18, 22);
        ctx.lineTo(-10, 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Gold facemask
        ctx.strokeStyle = '#ffc62f';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(14, 4);
        ctx.lineTo(28, 8);
        ctx.lineTo(24, 20);
        ctx.lineTo(10, 18);
        ctx.stroke();

        // Iconic white & gold Viking horn on side
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-4, 2);
        ctx.quadraticCurveTo(-24, -4, -18, -24);
        ctx.quadraticCurveTo(-6, -14, 6, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    },
  },

  {
    id: 'minnesota-lynx',
    label: 'Minnesota Lynx',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.translate(0, -28);
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;

        // Lynx ears on top
        ctx.fillStyle = '#0c2340';
        ctx.beginPath();
        ctx.moveTo(-22, -16);
        ctx.lineTo(-26, -34);
        ctx.lineTo(-8, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(22, -16);
        ctx.lineTo(26, -34);
        ctx.lineTo(8, -24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Lynx-colored basketball (navy + teal + lime accent)
        ctx.fillStyle = '#236192';
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Lime basketball seams
        ctx.strokeStyle = '#78be20';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-25, 0);
        ctx.lineTo(25, 0);
        ctx.moveTo(0, -25);
        ctx.lineTo(0, 25);
        ctx.stroke();
      });
    },
  },

  {
    id: 'linus-pauling',
    label: 'Linus Pauling',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.translate(0, -30);
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;

        // Cartoon molecule / chemical bond structure
        ctx.beginPath();
        ctx.moveTo(-18, -14);
        ctx.lineTo(0, 0);
        ctx.lineTo(20, -12);
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 20);
        ctx.stroke();

        const atoms = [
          { x: 0, y: 0, r: 12, c: '#f59e0b' },
          { x: -18, y: -14, r: 9, c: '#38bdf8' },
          { x: 20, y: -12, r: 9, c: '#ef4444' },
          { x: 0, y: 20, r: 9, c: '#10b981' },
        ];
        for (const a of atoms) {
          ctx.fillStyle = a.c;
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      });
    },
  },

  {
    id: 'self-driving-ev',
    label: 'self-driving EV',
    points: 100,
    draw(ctx, item, time) {
      withTransform(ctx, item, () => {
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;

        // Lidar sensor dome on roof with pulse waves
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(0, -48, 7, Math.PI, 0);
        ctx.fill();
        ctx.stroke();

        const waveR = 11 + Math.sin(time * 7) * 3;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -50, waveR, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();

        // Car cabin + sleek EV body
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;
        ctx.fillStyle = '#e0fbfc';
        ctx.beginPath();
        ctx.moveTo(-22, -26);
        ctx.lineTo(-14, -44);
        ctx.lineTo(14, -44);
        ctx.lineTo(24, -26);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#10b981';
        ctx.beginPath();
        ctx.roundRect(-36, -28, 72, 20, 8);
        ctx.fill();
        ctx.stroke();

        // Wheels
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.arc(-20, -8, 9, 0, Math.PI * 2);
        ctx.arc(20, -8, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    },
  },

  {
    id: 'nuclear-energy',
    label: 'nuclear energy',
    points: 100,
    draw(ctx, item, time) {
      withTransform(ctx, item, () => {
        ctx.translate(0, -30);

        // Glowing clean cyan atomic orbital rings
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 3 + time * 0.8);
          ctx.beginPath();
          ctx.ellipse(0, 0, 28, 11, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Bright nucleus
        ctx.fillStyle = '#22d3ee';
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    },
  },

  {
    id: 'solar-energy',
    label: 'solar energy',
    points: 100,
    draw(ctx, item, time) {
      withTransform(ctx, item, () => {
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3;

        // Bright sun peeking top-left
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(-20, -44, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Sun rays
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 6; i++) {
          const a = time * 0.9 + (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(-20 + Math.cos(a) * 16, -44 + Math.sin(a) * 16);
          ctx.lineTo(-20 + Math.cos(a) * 21, -44 + Math.sin(a) * 21);
          ctx.stroke();
        }

        // Tilted blue solar panel
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.moveTo(-14, -6);
        ctx.lineTo(30, -6);
        ctx.lineTo(36, -34);
        ctx.lineTo(-6, -34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Panel grid lines
        ctx.strokeStyle = '#93c5fd';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-10, -20);
        ctx.lineTo(33, -20);
        ctx.moveTo(8, -34);
        ctx.lineTo(4, -6);
        ctx.moveTo(22, -34);
        ctx.lineTo(18, -6);
        ctx.stroke();
      });
    },
  },

  {
    id: 'blue-multipail',
    label: 'blue MultiPail',
    points: 100,
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        // Signature angled pour/roller side extension flaring right
        ctx.fillStyle = '#0066e6';
        ctx.beginPath();
        ctx.moveTo(10, -56);
        ctx.lineTo(34, -58);
        ctx.lineTo(18, -14);
        ctx.lineTo(8, -18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Main tapered bright-blue MultiPail bucket body
        ctx.fillStyle = '#0a7cff';
        ctx.beginPath();
        ctx.moveTo(-24, -54);
        ctx.lineTo(20, -54);
        ctx.lineTo(14, -4);
        ctx.quadraticCurveTo(-2, 1, -18, -4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Molded top rim lip & reinforcing ribs
        ctx.fillStyle = '#1e88ff';
        ctx.beginPath();
        ctx.roundRect(-27, -60, 50, 10, 4);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#222';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-24, -44);
        ctx.lineTo(20, -44);
        ctx.stroke();

        // Subtle white bottom accent stripe & highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.fillRect(-15, -13, 24, 3.5);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        ctx.roundRect(-18, -40, 6, 22, 3);
        ctx.fill();

        // Curved silver wire bail handle on the right side
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(18, -47);
        ctx.quadraticCurveTo(36, -34, 24, -14);
        ctx.stroke();

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(18, -47);
        ctx.quadraticCurveTo(36, -34, 24, -14);
        ctx.stroke();
      });
    },
  },

  {
    id: 'william-sherman',
    label: 'William Tecumseh Sherman',
    points: 100,
    _img: (() => {
      const img = new Image();
      img.src = 'assets/william-sherman.png';
      return img;
    })(),
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        const r = 29;
        const cy = -32;
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#1d3557';
        ctx.fill();
        ctx.clip();
        if (this._img.complete && this._img.naturalWidth > 0) {
          ctx.drawImage(this._img, -r, cy - r, r * 2, r * 2);
        }
        ctx.restore();

        // Gold Union trim ring + bold cartoon outline
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, cy, r + 2, 0, Math.PI * 2);
        ctx.stroke();
      });
    },
  },

  {
    id: 'daphne',
    label: 'Daphne',
    points: 100,
    _img: (() => {
      const img = new Image();
      img.src = 'assets/daphne.png';
      return img;
    })(),
    draw(ctx, item) {
      withTransform(ctx, item, () => {
        const r = 29;
        const cy = -32;
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#6d28d9';
        ctx.fill();
        ctx.clip();
        if (this._img.complete && this._img.naturalWidth > 0) {
          ctx.drawImage(this._img, -r, cy - r, r * 2, r * 2);
        }
        ctx.restore();

        // Purple & lime Daphne accent ring + bold cartoon outline
        ctx.strokeStyle = '#84cc16';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#222';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, cy, r + 2, 0, Math.PI * 2);
        ctx.stroke();
      });
    },
  },
];
