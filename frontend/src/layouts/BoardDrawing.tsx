import { useEffect, useRef } from 'react';

// Orthographic illustration drawn in board coordinates (millimetres).
export function BoardDrawing() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const c = ctx;
    const point = (x: number, y: number, z: number) =>
      [360 + (x - y) * 1.32, 269 + (x + y) * 0.61 - z * 1.42] as const;
    type Point = [number, number, number];
    function path(points: Point[], stroke: string, fill?: string, width = 1) {
      c.beginPath();
      points.forEach(([x, y, z], i) => {
        const [a, b] = point(x, y, z);
        if (i === 0) c.moveTo(a, b);
        else c.lineTo(a, b);
      });
      if (fill) {
        c.closePath();
        c.fillStyle = fill;
        c.fill();
      }
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke();
    }
    function block(
      x: number,
      y: number,
      w: number,
      d: number,
      z: number,
      h: number,
      top: string,
      edge: string,
    ) {
      path(
        [
          [x + w, y, z],
          [x + w, y + d, z],
          [x + w, y + d, z + h],
          [x + w, y, z + h],
        ],
        edge,
        '#0b292b',
      );
      path(
        [
          [x, y + d, z],
          [x + w, y + d, z],
          [x + w, y + d, z + h],
          [x, y + d, z + h],
        ],
        edge,
        '#102f30',
      );
      path(
        [
          [x, y, z + h],
          [x + w, y, z + h],
          [x + w, y + d, z + h],
          [x, y + d, z + h],
        ],
        edge,
        top,
      );
    }
    function ring(x: number, y: number, z: number, r: number, color: string) {
      const [a, b] = point(x, y, z);
      c.beginPath();
      c.ellipse(a, b, r, r * 0.47, 0, 0, 2 * Math.PI);
      c.strokeStyle = color;
      c.lineWidth = 1.6;
      c.stroke();
    }
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, 720, 430);
    const mint = '#8ed7bc',
      gold = '#dfbc79';
    for (const z of [0, 14, 28]) {
      block(-108, -82, 216, 164, z, 3, z === 28 ? '#216355' : '#17433d', mint);
      for (const x of [-98, 98])
        for (const y of [-72, 72]) ring(x, y, z + 3, 5, mint);
      for (let i = 0; i < 30; i++)
        path(
          [
            [-92 + i * 6, 83, z + 2],
            [-92 + i * 6, 83, z + 4],
          ],
          gold,
          undefined,
          2,
        );
    }
    for (let i = 0; i < 12; i++) {
      const a = -40 + i * 6;
      path(
        [
          [a, -14, 32],
          [a, -31, 32],
          [a - 14, -45, 32],
          [a - 14, -66, 32],
        ],
        mint,
      );
      ring(a - 14, -66, 32, 2.4, gold);
      path(
        [
          [a, 20, 32],
          [a, 34 + i * 0.9, 32],
          [a + 14, 48 + i * 0.9, 32],
          [a + 14, 67, 32],
        ],
        '#6ab99a',
      );
      path(
        [
          [23, a, 32],
          [43, a, 32],
          [53, a - 10, 32],
          [69, a - 10, 32],
        ],
        mint,
      );
    }
    for (let i = 0; i < 9; i++) {
      block(-93, -48 + i * 12, 15, 5, 31, 4, '#d9c7a2', '#809d89');
      block(77, -52 + i * 12, 13, 6, 31, 5, '#142e2e', '#9ebfb0');
    }
    block(-33, -29, 66, 58, 31, 4, '#152f30', '#badac7');
    c.setLineDash([3, 5]);
    for (const x of [-32, 32])
      for (const y of [-28, 28])
        path(
          [
            [x, y, 36],
            [x, y, 86],
          ],
          '#8bb5a4',
        );
    c.setLineDash([]);
    for (let i = -25; i < 28; i += 5) {
      for (const sign of [-1, 1]) {
        block(i, sign * 32 - 3, 2, 6, 84, 2, gold, gold);
        block(sign * 36 - 3, i, 6, 2, 84, 2, gold, gold);
      }
    }
    block(-34, -30, 68, 60, 84, 7, '#244d48', '#d8e9cc');
    block(-26, -22, 52, 44, 91, 1, '#193b39', '#659a83');
    c.save();
    const [a, b] = point(-16, 1, 93);
    c.transform(1.32, 0.61, -1.32, 0.61, a, b);
    c.fillStyle = '#deedce';
    c.font = 'bold 12px monospace';
    c.fillText('RBQ', 0, 0);
    c.restore();
    for (const [x, y, z, ex, ey, label] of [
      [30, -28, 91, 520, 115, 'PROCESSOR'],
      [93, 40, 31, 565, 329, 'CONTROL BOARD'],
    ] as const) {
      const [a, b] = point(x, y, z);
      c.strokeStyle = '#86a79b';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(a, b);
      c.lineTo(ex - 14, ey);
      c.lineTo(ex + 76, ey);
      c.stroke();
      c.fillStyle = gold;
      c.fillRect(a - 2, b - 2, 4, 4);
      c.fillStyle = '#c4d9cc';
      c.font = '10px monospace';
      c.fillText(label, ex, ey - 7);
    }
  }, []);
  return (
    <canvas
      ref={ref}
      width={1440}
      height={860}
      className="board-drawing"
      aria-hidden="true"
    />
  );
}
