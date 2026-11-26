import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

export default function PixelCityBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dark = resolvedTheme === "dark";

    // ==========================================
    // HIGH CONTRAST THEME PALETTE
    // ==========================================

    const C = {
      ink: dark ? "#F0F0E6" : "#292925",
      stone: dark ? "#C4C4B8" : "#5F5F56",
      mid: dark ? "#A5A59B" : "#808076",
      pale: dark ? "#85857B" : "#A5A598",
      shadow: dark ? "#606058" : "#40403A",

      glass: dark ? "#F4D58A" : "#626E73",

      red: dark ? "#FF5145" : "#D93629",
      redDark: dark ? "#C43C30" : "#A52D24",
      orange: dark ? "#FF9255" : "#DF6835",

      yellow: dark ? "#FFD45C" : "#DCA51E",
      gold: dark ? "#D9A53B" : "#A87920",

      blue: dark ? "#8FB6C5" : "#527A8C",
      cream: dark ? "#F1E7CD" : "#BFB59A",

      tyre: dark ? "#777770" : "#252525",
    };

    let width = 0;
    let height = 0;
    let pixel = 2.5;
    let ground = 0;
    let frame = 0;

    const period = 740;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    // ==========================================
    // PIXEL DRAWING UTILITIES
    // ==========================================

    const noise = (x: number, y: number) => {
      const n =
        Math.sin(x * 127.1 + y * 311.7) * 43758.5453;

      return n - Math.floor(n);
    };

    const dot = (
      x: number,
      y: number,
      color: string,
      opacity = 1
    ) => {
      ctx.globalAlpha = opacity;
      ctx.fillStyle = color;

      ctx.fillRect(
        Math.round(x) * pixel,
        Math.round(y) * pixel,
        pixel * 0.88,
        pixel * 0.88
      );

      ctx.globalAlpha = 1;
    };

    const block = (
      x: number,
      y: number,
      w: number,
      h: number,
      color: string,
      opacity = 1
    ) => {
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          dot(x + i, y + j, color, opacity);
        }
      }
    };

    const texture = (
      x: number,
      y: number,
      w: number,
      h: number,
      palette: string[],
      opacity = 1
    ) => {
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const n = noise(i, j);

          dot(
            x + i,
            y + j,
            palette[Math.floor(n * palette.length)],
            opacity
          );
        }
      }
    };

    const line = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      opacity = 1
    ) => {
      const steps = Math.max(
        Math.abs(x2 - x1),
        Math.abs(y2 - y1),
        1
      );

      for (let i = 0; i <= steps; i++) {
        const t = i / steps;

        dot(
          x1 + (x2 - x1) * t,
          y1 + (y2 - y1) * t,
          color,
          opacity
        );
      }
    };

    const arch = (
      x: number,
      y: number,
      w: number,
      h: number
    ) => {
      block(x + 1, y + 2, w - 2, h - 2, C.shadow);
      block(x + 2, y + 1, w - 4, 1, C.shadow);

      line(x, y + 2, x, y + h, C.ink);
      line(x + w - 1, y + 2, x + w - 1, y + h, C.ink);

      dot(x + 1, y + 1, C.ink);
      dot(x + w - 2, y + 1, C.ink);

      block(x + 2, y, w - 4, 1, C.ink);

      line(
        x + Math.floor(w / 2),
        y + 2,
        x + Math.floor(w / 2),
        y + h - 1,
        C.mid
      );

      block(x - 1, y + h, w + 2, 1, C.stone);
    };

    // ==========================================
    // HOWRAH BRIDGE
    // ==========================================

    const howrahBridge = (x: number, y: number) => {
      const w = 156;
      const deck = y - 9;

      const points = [
        [0, -15],
        [18, -27],
        [38, -48],
        [57, -31],
        [78, -22],
        [99, -31],
        [118, -48],
        [138, -27],
        [155, -15],
      ];

      const roof = (i: number) => {
        for (let j = 0; j < points.length - 1; j++) {
          const a = points[j];
          const b = points[j + 1];

          if (i >= a[0] && i <= b[0]) {
            const t = (i - a[0]) / (b[0] - a[0]);

            return Math.round(
              a[1] + (b[1] - a[1]) * t
            );
          }
        }

        return -15;
      };

      // Rear steel framework

      for (let i = 0; i < w - 7; i += 7) {
        const next = Math.min(i + 7, w - 1);

        line(
          x + i,
          y + roof(i) + 3,
          x + next,
          deck - 2,
          C.mid,
          0.65
        );

        line(
          x + i,
          deck - 2,
          x + next,
          y + roof(next) + 3,
          C.mid,
          0.65
        );
      }

      // Main upper steel chords

      for (let i = 0; i < points.length - 1; i++) {
        const a = points[i];
        const b = points[i + 1];

        line(
          x + a[0],
          y + a[1],
          x + b[0],
          y + b[1],
          C.ink
        );

        line(
          x + a[0],
          y + a[1] + 2,
          x + b[0],
          y + b[1] + 2,
          C.stone
        );
      }

      // Detailed cross-bracing

      for (let i = 0; i < w - 6; i += 6) {
        const next = Math.min(i + 6, w - 1);

        line(
          x + i,
          y + roof(i),
          x + i,
          deck,
          C.stone
        );

        line(
          x + i,
          y + roof(i),
          x + next,
          deck,
          C.ink
        );

        line(
          x + i,
          deck,
          x + next,
          y + roof(next),
          C.mid
        );

        dot(x + i, deck - 1, C.ink);
      }

      // Main support towers

      [38, 118].forEach((p) => {
        block(x + p - 2, y - 49, 2, 49, C.ink);
        block(x + p + 2, y - 49, 2, 49, C.stone);

        for (let j = 4; j < 45; j += 5) {
          line(
            x + p - 1,
            y - j,
            x + p + 2,
            y - j - 4,
            C.mid
          );
        }

        block(x + p - 4, y - 50, 9, 2, C.ink);

        texture(
          x + p - 5,
          y - 4,
          11,
          4,
          [C.ink, C.stone, C.mid]
        );
      });

      // Road deck and railings

      block(x, deck, w, 2, C.ink);
      block(x, deck + 3, w, 1, C.stone);

      for (let i = 0; i < w; i += 3) {
        block(x + i, deck - 3, 1, 3, C.stone);
      }

      block(x, deck - 4, w, 1, C.mid);
    };

    // ==========================================
    // COLONIAL KOLKATA BUILDINGS
    // ==========================================

    const building = (
      x: number,
      y: number,
      w: number,
      h: number
    ) => {
      const top = y - h;

      texture(
        x,
        top,
        w,
        h,
        [C.stone, C.mid, C.mid, C.pale],
        0.9
      );

      // Roof parapet

      block(x - 2, top, w + 4, 2, C.ink);
      block(x, top - 3, w, 2, C.stone);

      for (let i = 1; i < w; i += 4) {
        block(x + i, top - 5, 2, 2, C.ink);
      }

      // Vertical stone pilasters

      block(x, top + 2, 2, h - 2, C.ink);
      block(x + w - 2, top + 2, 2, h - 2, C.ink);

      // Arched windows and cornices

      for (let row = top + 5; row < y - 9; row += 11) {
        for (let col = 4; col < w - 7; col += 9) {
          arch(x + col, row, 5, 6);

          if (dark && noise(col, row) > 0.6) {
            block(
              x + col + 1,
              row + 3,
              3,
              3,
              C.glass,
              0.7
            );
          }

          block(x + col - 1, row + 7, 7, 1, C.ink);

          for (let k = 0; k < 7; k += 2) {
            dot(
              x + col - 1 + k,
              row + 6,
              C.stone
            );
          }
        }

        block(x - 1, row + 9, w + 2, 1, C.ink);
        block(x, row + 10, w, 1, C.pale);
      }

      // Ground-floor shop fronts

      for (let i = 3; i < w - 5; i += 8) {
        block(x + i, y - 7, 5, 7, C.shadow);
        block(x + i, y - 9, 6, 1, C.ink);
        block(
          x + i + 1,
          y - 6,
          3,
          3,
          C.glass,
          0.5
        );
      }

      block(x - 1, y - 1, w + 2, 1, C.ink);
    };

    // ==========================================
    // KRISHNACHURA TREES
    // ==========================================

    const tree = (
      x: number,
      y: number,
      size = 1,
      flowering = true
    ) => {
      const trunk = Math.round(16 * size);
      const rx = Math.round(19 * size);
      const ry = Math.round(11 * size);

      block(x, y - trunk, 2, trunk, C.shadow);

      [-1, 1].forEach((direction) => {
        line(
          x,
          y - 7,
          x + direction * rx * 0.65,
          y - trunk - 4,
          C.ink
        );

        line(
          x + direction * 3,
          y - trunk + 4,
          x + direction * rx * 0.85,
          y - trunk - 1,
          C.stone
        );
      });

      const palette = flowering
        ? [
            C.redDark,
            C.red,
            C.red,
            C.orange,
            C.stone,
          ]
        : [
            C.ink,
            C.stone,
            C.mid,
            C.pale,
          ];

      for (let j = -ry; j <= ry; j++) {
        for (let i = -rx; i <= rx; i++) {
          const n = noise(i + 50, j + 20);

          const shape =
            (i * i) / (rx * rx) +
            (j * j) / (ry * ry);

          if (shape < 0.75 + n * 0.4 && n > 0.17) {
            dot(
              x + i,
              y - trunk - 4 + j,
              palette[Math.floor(n * palette.length)],
              0.95
            );
          }
        }
      }

      // Fallen petals

      for (let i = -rx; i <= rx; i++) {
        if (noise(i, 22) > 0.83) {
          dot(
            x + i,
            y - 1,
            flowering ? C.red : C.mid,
            0.65
          );
        }
      }
    };

    // ==========================================
    // ARCHITECTURAL DOMES
    // ==========================================

    const dome = (
      x: number,
      y: number,
      radius: number,
      h: number
    ) => {
      for (let j = 0; j < h; j++) {
        const t = j / Math.max(h - 1, 1);

        const half = Math.floor(
          radius * Math.sqrt(1 - (1 - t) ** 2)
        );

        for (let i = -half; i <= half; i++) {
          const edge = Math.abs(i) === half;
          const rib = i % 4 === 0;

          dot(
            x + i,
            y - h + j,
            edge
              ? C.ink
              : rib
                ? C.stone
                : noise(i, j) > 0.5
                  ? C.pale
                  : C.mid
          );
        }
      }

      block(
        x - radius - 1,
        y,
        radius * 2 + 3,
        2,
        C.ink
      );
    };

    // ==========================================
    // VICTORIA MEMORIAL
    // ==========================================

    const victoria = (x: number, y: number) => {
      const w = 100;
      const center = x + 50;

      // Monument steps

      block(x - 3, y - 1, w + 6, 1, C.ink);
      block(x, y - 3, w, 2, C.stone);
      block(x + 3, y - 5, w - 6, 2, C.mid);

      // Main wings

      texture(
        x + 5,
        y - 23,
        90,
        18,
        [C.pale, C.mid, C.stone]
      );

      block(x + 3, y - 24, 94, 2, C.ink);
      block(x + 5, y - 27, 90, 2, C.stone);

      // Side colonnades

      for (let i = 9; i < 94; i += 7) {
        arch(x + i, y - 19, 4, 10);

        block(x + i - 2, y - 21, 2, 15, C.pale);
        block(x + i - 3, y - 22, 4, 1, C.stone);
        block(x + i - 3, y - 6, 4, 1, C.ink);
      }

      // Central pavilion

      texture(
        center - 18,
        y - 37,
        37,
        32,
        [C.pale, C.mid, C.stone, C.pale]
      );

      block(center - 20, y - 38, 41, 2, C.ink);
      block(center - 17, y - 41, 35, 3, C.stone);

      for (let i = -13; i <= 13; i += 8) {
        arch(center + i, y - 35, 5, 9);
      }

      // Main dome

      dome(center, y - 42, 18, 17);

      block(center - 2, y - 62, 5, 3, C.stone);
      block(center, y - 65, 1, 3, C.ink);

      // Angel silhouette

      dot(center, y - 68, C.ink);

      line(
        center,
        y - 67,
        center - 3,
        y - 65,
        C.ink
      );

      line(
        center,
        y - 67,
        center + 3,
        y - 69,
        C.ink
      );

      // Corner towers

      [x + 12, x + 88].forEach((p) => {
        texture(
          p - 4,
          y - 33,
          9,
          28,
          [C.stone, C.pale, C.mid]
        );

        arch(p - 2, y - 29, 5, 8);
        dome(p, y - 34, 5, 7);

        block(p, y - 44, 1, 3, C.ink);
      });

      // Central entrance

      arch(center - 5, y - 19, 11, 14);

      block(center - 9, y - 21, 2, 16, C.ink);
      block(center + 8, y - 21, 2, 16, C.ink);

      block(center - 12, y - 22, 25, 2, C.stone);
    };

    // ==========================================
    // SHAHEED MINAR
    // ==========================================

    const minar = (x: number, y: number) => {
      block(x - 9, y - 2, 19, 2, C.ink);
      block(x - 7, y - 5, 15, 3, C.stone);
      block(x - 5, y - 9, 11, 4, C.mid);

      for (let j = 10; j < 57; j++) {
        const half = j < 25 ? 3 : 2;

        for (let i = -half; i <= half; i++) {
          dot(
            x + i,
            y - j,
            i === -half
              ? C.ink
              : i === half
                ? C.stone
                : C.pale
          );
        }
      }

      // Observation balconies

      [31, 55].forEach((level) => {
        block(x - 4, y - level, 9, 2, C.ink);

        block(
          x - 5,
          y - level - 2,
          11,
          1,
          C.stone
        );

        for (let i = -4; i <= 4; i += 2) {
          dot(x + i, y - level - 3, C.ink);
        }
      });

      block(x - 2, y - 62, 5, 5, C.stone);
      dome(x, y - 63, 3, 4);
      dot(x, y - 68, C.ink);
    };

    // ==========================================
    // COLLEGE STREET BOOKSTALLS
    // ==========================================

    const bookstall = (x: number, y: number) => {
      const w = 42;

      block(x, y - 20, w, 20, C.shadow);

      // Striped fabric awning

      for (let i = 0; i < w + 4; i++) {
        const color =
          Math.floor(i / 5) % 2 === 0
            ? C.red
            : C.cream;

        block(x - 2 + i, y - 24, 1, 4, color);
        dot(x - 2 + i, y - 20, C.ink);
      }

      const books = [
        C.red,
        C.cream,
        C.blue,
        C.gold,
        C.mid,
        C.orange,
      ];

      // Individual books

      for (let row = 0; row < 3; row++) {
        const shelf = y - 17 + row * 5;

        for (let i = 2; i < w - 2; i++) {
          const n = noise(i, row + 90);
          const h = 2 + Math.floor(n * 2);

          block(
            x + i,
            shelf + 4 - h,
            1,
            h,
            books[Math.floor(n * books.length)]
          );
        }

        block(
          x + 1,
          shelf + 4,
          w - 2,
          1,
          C.ink
        );
      }

      block(x, y - 20, 1, 20, C.ink);
      block(x + w - 1, y - 20, 1, 20, C.ink);
      block(x - 1, y - 1, w + 2, 1, C.stone);
    };

    // ==========================================
    // ROADSIDE CHAI STALL
    // ==========================================

    const chaiStall = (x: number, y: number) => {
      block(x, y - 15, 24, 15, C.stone);
      block(x + 2, y - 13, 20, 9, C.shadow);

      for (let j = 0; j < 5; j++) {
        block(
          x - 3 + j,
          y - 20 + j,
          30 - j * 2,
          1,
          j % 2 ? C.redDark : C.red
        );
      }

      block(x - 2, y - 5, 28, 2, C.ink);

      // Kettle and cups

      block(x + 4, y - 9, 4, 4, C.mid);
      block(x + 5, y - 10, 2, 1, C.ink);
      dot(x + 8, y - 8, C.mid);

      for (let i = 11; i < 22; i += 3) {
        block(x + i, y - 7, 2, 2, C.cream);
      }

      block(x + 1, y - 3, 2, 3, C.ink);
      block(x + 21, y - 3, 2, 3, C.ink);
    };

    // ==========================================
    // VINTAGE STREET LAMPS
    // ==========================================

    const lamp = (x: number, y: number) => {
      block(x, y - 23, 1, 23, C.ink);
      block(x - 1, y - 3, 3, 3, C.stone);

      line(x, y - 22, x - 4, y - 25, C.ink);
      line(x, y - 22, x + 4, y - 25, C.ink);

      [-4, 4].forEach((offset) => {
        block(
          x + offset - 1,
          y - 28,
          3,
          1,
          C.ink
        );

        block(
          x + offset - 1,
          y - 27,
          3,
          3,
          dark ? C.yellow : C.pale
        );

        block(
          x + offset - 1,
          y - 24,
          3,
          1,
          C.ink
        );
      });
    };

    // ==========================================
    // YELLOW AMBASSADOR TAXI
    // ==========================================

    const taxi = (
      x: number,
      y: number,
      time: number
    ) => {
      block(x + 1, y - 6, 29, 4, C.yellow);
      block(x + 3, y - 8, 25, 2, C.yellow);

      // Rounded roof

      block(x + 7, y - 12, 15, 4, C.yellow);
      block(x + 9, y - 14, 11, 2, C.yellow);
      block(x + 11, y - 15, 7, 1, C.gold);

      // Windows

      block(x + 8, y - 12, 6, 4, C.shadow);
      block(x + 16, y - 12, 5, 4, C.shadow);

      block(x + 9, y - 12, 4, 1, C.blue);
      block(x + 17, y - 12, 3, 1, C.blue);

      // Doors and side trim

      block(x + 15, y - 8, 1, 5, C.gold);
      block(x + 4, y - 5, 23, 1, C.gold);
      block(x + 10, y - 7, 2, 1, C.ink);
      block(x + 19, y - 7, 2, 1, C.ink);

      // Bumpers and lights

      block(x, y - 3, 31, 1, C.stone);
      block(x + 28, y - 7, 2, 2, C.cream);
      block(x + 1, y - 7, 2, 2, C.red);

      // Taxi roof sign

      block(x + 13, y - 17, 5, 2, C.cream);
      block(x + 14, y - 16, 3, 1, C.ink);

      // Animated wheels

      [6, 24].forEach((wheel) => {
        block(
          x + wheel - 2,
          y - 4,
          5,
          4,
          C.tyre
        );

        block(
          x + wheel - 1,
          y - 5,
          3,
          1,
          C.tyre
        );

        dot(x + wheel, y - 2, C.mid);

        if (Math.floor(time * 8) % 2 === 0) {
          dot(
            x + wheel - 1,
            y - 2,
            C.stone
          );
        } else {
          dot(
            x + wheel,
            y - 3,
            C.stone
          );
        }
      });
    };

    // ==========================================
    // VINTAGE KOLKATA TRAM
    // ==========================================

    const tram = (x: number, y: number) => {
      const w = 58;

      block(x + 1, y - 20, w - 2, 2, C.ink);
      block(x + 3, y - 21, w - 6, 1, C.stone);

      block(x, y - 18, w, 14, C.cream);
      block(x, y - 8, w, 5, C.blue);
      block(x, y - 9, w, 1, C.gold);

      // Window frames

      for (let i = 3; i < w - 4; i += 7) {
        block(x + i, y - 16, 5, 7, C.shadow);
        block(x + i, y - 16, 5, 1, C.stone);
        block(x + i + 2, y - 15, 1, 6, C.mid);

        if (dark) {
          block(
            x + i + 1,
            y - 14,
            3,
            3,
            C.glass,
            0.6
          );
        }
      }

      // Doors

      [2, 28, 51].forEach((p) => {
        block(x + p, y - 18, 1, 15, C.ink);
      });

      // Lower chassis

      block(x + 2, y - 3, w - 4, 1, C.ink);
      block(x + 7, y - 2, 7, 2, C.tyre);
      block(x + 43, y - 2, 7, 2, C.tyre);

      dot(x + 10, y - 1, C.mid);
      dot(x + 46, y - 1, C.mid);

      // Pantograph

      line(
        x + 25,
        y - 21,
        x + 35,
        y - 28,
        C.ink
      );

      line(
        x + 35,
        y - 28,
        x + 28,
        y - 34,
        C.ink
      );

      line(
        x + 28,
        y - 34,
        x + 20,
        y - 28,
        C.stone
      );

      line(
        x + 20,
        y - 28,
        x + 25,
        y - 21,
        C.stone
      );

      block(x + 24, y - 35, 9, 1, C.ink);
    };

    // ==========================================
    // HOOGHLY FERRY
    // ==========================================

    const ferry = (x: number, y: number) => {
      block(x + 3, y - 2, 35, 2, C.ink);
      block(x + 1, y - 4, 39, 2, C.redDark);
      block(x, y - 6, 41, 2, C.stone);

      block(x + 5, y - 16, 30, 10, C.cream);
      block(x + 3, y - 17, 34, 2, C.ink);

      for (let i = 7; i < 34; i += 5) {
        block(x + i, y - 14, 3, 5, C.shadow);
        dot(x + i, y - 14, C.blue);
      }

      block(x + 12, y - 22, 17, 5, C.stone);
      block(x + 10, y - 23, 21, 1, C.ink);

      block(x + 18, y - 28, 4, 5, C.ink);
      block(x + 18, y - 29, 4, 1, C.red);

      // Deck railing

      for (let i = 2; i < 40; i += 3) {
        block(x + i, y - 8, 1, 2, C.ink);
      }

      block(x + 1, y - 9, 39, 1, C.stone);
    };

    // ==========================================
    // PIXEL CLOUDS
    // ==========================================

    const cloud = (x: number, y: number) => {
      for (let j = 0; j < 6; j++) {
        for (let i = 0; i < 28; i++) {
          const shape =
            ((i - 14) ** 2) / 196 +
            ((j - 3) ** 2) / 9;

          if (shape < 1 && noise(i, j) > 0.25) {
            dot(
              x + i,
              y + j,
              C.mid,
              0.25
            );
          }
        }
      }
    };

    // ==========================================
    // FLYING BIRDS
    // ==========================================

    const bird = (
      x: number,
      y: number,
      time: number
    ) => {
      const wing =
        Math.sin(time * 5) > 0 ? 2 : -1;

      line(
        x - 3,
        y - wing,
        x,
        y,
        C.ink,
        0.7
      );

      line(
        x,
        y,
        x + 3,
        y - wing,
        C.ink,
        0.7
      );
    };

    // ==========================================
    // RESPONSIVE CANVAS
    // ==========================================

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();

      width = Math.round(bounds.width);
      height = Math.round(bounds.height);

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
      );

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      pixel = width < 768 ? 1.8 : 2.5;

      ground =
        Math.floor((height * 0.76) / pixel) * pixel;
    };

    // ==========================================
    // PANORAMIC CITY COMPOSITION
    // ==========================================

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      const columns = Math.ceil(width / pixel);
      const baseline = Math.round(ground / pixel);

      const offset = Math.floor(
        (time * 2.1) % period
      );

      const city = () => {
        for (
          let repeat = -1;
          repeat <= Math.ceil(columns / period) + 1;
          repeat++
        ) {
          const x = repeat * period - offset;

          // Howrah Bridge

          howrahBridge(x + 3, baseline);

          // Old North Kolkata architecture

          building(x + 172, baseline, 39, 37);
          building(x + 214, baseline, 48, 47);
          building(x + 265, baseline, 30, 32);

          tree(x + 308, baseline, 1.15);
          lamp(x + 338, baseline);

          // Chai corner

          chaiStall(x + 351, baseline);
          tree(x + 391, baseline, 0.8);

          // Victoria Memorial

          victoria(x + 411, baseline);

          tree(x + 531, baseline, 1);
          lamp(x + 556, baseline);

          // Shaheed Minar

          minar(x + 581, baseline);

          // College Street

          building(x + 607, baseline, 34, 34);
          bookstall(x + 648, baseline);
          tree(x + 715, baseline, 1.1);

          // Moving ferry

          const ferryPhase =
            (time * 3 + 25) % 110;

          ferry(
            x + 7 + Math.floor(ferryPhase),
            baseline - 1
          );
        }

        // Broken ground-line pixels

        for (let i = 0; i < columns; i++) {
          if (noise(i + offset, 17) > 0.12) {
            dot(
              i,
              baseline,
              C.stone,
              0.65
            );
          }
        }

        // Independently animated taxi

        const taxiX =
          ((time * 9 + 160) %
            (columns + 80)) -
          40;

        // Independently animated tram

        const tramX =
          columns +
          65 -
          ((time * 4.5 + 80) %
            (columns + 130));

        taxi(
          Math.floor(taxiX),
          baseline - 1,
          time
        );

        tram(
          Math.floor(tramX),
          baseline - 1
        );
      };

      // Slow-moving clouds

      for (
        let i = 0;
        i < columns + 100;
        i += 110
      ) {
        const x =
          ((i + time * 0.8) %
            (columns + 60)) -
          30;

        cloud(
          Math.floor(x),
          4 + (i % 7)
        );
      }

      // Flying birds

      for (let i = 0; i < 5; i++) {
        const x =
          ((time * 7 + i * 13 + 70) %
            (columns + 50)) -
          25;

        bird(
          Math.floor(x),
          8 + i * 3,
          time + i
        );
      }

      // ========================================
      // ENHANCED PIXEL REFLECTION
      // ========================================

      ctx.save();

      ctx.beginPath();

      ctx.rect(
        0,
        ground,
        width,
        height - ground
      );

      ctx.clip();

      ctx.translate(0, ground * 2);
      ctx.scale(1, -1);

      city();

      ctx.restore();

      // Fade the reflection into the background

      ctx.save();

      ctx.globalCompositeOperation =
        "destination-out";

      const fade = ctx.createLinearGradient(
        0,
        ground,
        0,
        height
      );

      fade.addColorStop(
        0,
        "rgba(0,0,0,0.48)"
      );

      fade.addColorStop(
        0.4,
        "rgba(0,0,0,0.75)"
      );

      fade.addColorStop(
        1,
        "rgba(0,0,0,1)"
      );

      ctx.fillStyle = fade;

      ctx.fillRect(
        0,
        ground,
        width,
        height - ground
      );

      ctx.restore();

      // Main cityscape

      city();
    };

    // ==========================================
    // ANIMATION LOOP
    // ==========================================

    let start = performance.now();
    let previous = 0;

    const animate = (now: number) => {
      // Approximately 25 FPS

      if (now - previous >= 40) {
        const time = reducedMotion.matches
          ? 0
          : (now - start) / 1000;

        draw(time);

        previous = now;
      }

      frame = requestAnimationFrame(animate);
    };

    // ==========================================
    // INITIALIZATION AND CLEANUP
    // ==========================================

    const restart = () => {
      cancelAnimationFrame(frame);

      resize();

      if (reducedMotion.matches) {
        draw(0);
      } else {
        start = performance.now();
        previous = 0;

        frame = requestAnimationFrame(animate);
      }
    };

    restart();

    window.addEventListener("resize", restart);

    reducedMotion.addEventListener(
      "change",
      restart
    );

    return () => {
      cancelAnimationFrame(frame);

      window.removeEventListener(
        "resize",
        restart
      );

      reducedMotion.removeEventListener(
        "change",
        restart
      );
    };
  }, [resolvedTheme]);

  return (
    <div
      className="pixel-city-background"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} />
    </div>
  );
}