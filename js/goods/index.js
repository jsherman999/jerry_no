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
];
