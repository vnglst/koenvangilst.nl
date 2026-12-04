import type { ReactNode } from 'react';

type Point = { x: number; y: number };

const cell = 40;
const pad = 4;
const blockStart = 17;
const blockEnd = 32;

// Maps a distance d along a Hilbert curve of size n×n (n a power of two) to a grid position.
function hilbertPoint(n: number, d: number): Point {
  let x = 0;
  let y = 0;
  let t = d;
  for (let s = 1; s < n; s *= 2) {
    const rx = 1 & (t / 2);
    const ry = 1 & (t ^ rx);
    if (ry === 0) {
      if (rx === 1) {
        x = s - 1 - x;
        y = s - 1 - y;
      }
      [x, y] = [y, x];
    }
    x += s * rx;
    y += s * ry;
    t = Math.floor(t / 4);
  }
  return { x, y };
}

function snakePoint(width: number, d: number): Point {
  const y = Math.floor(d / width);
  const column = d % width;
  return { x: y % 2 === 0 ? column : width - 1 - column, y };
}

const center = (p: Point) => ({ x: pad + p.x * cell + cell / 2, y: pad + p.y * cell + cell / 2 });

function Cells({ points, frameWidth }: { points: Point[]; frameWidth?: number }) {
  const path = points
    .map(center)
    .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x} ${c.y}`)
    .join(' ');
  return (
    <>
      {points.map((p, i) => {
        const value = i + 1;
        const inBlock = value >= blockStart && value <= blockEnd;
        const outside = frameWidth !== undefined && p.x >= frameWidth;
        return (
          <g key={value} opacity={outside ? 0.35 : 1}>
            <rect
              x={pad + p.x * cell}
              y={pad + p.y * cell}
              width={cell}
              height={cell}
              fill={inBlock ? 'color-mix(in srgb, var(--accent) 22%, transparent)' : 'transparent'}
              stroke="var(--line)"
            />
            <text
              x={pad + p.x * cell + 4}
              y={pad + p.y * cell + 12}
              textAnchor="start"
              fontSize={10}
              fill={inBlock ? 'var(--ink)' : 'var(--muted)'}
            >
              {value}
            </text>
          </g>
        );
      })}
      <path d={path} fill="none" stroke="var(--accent)" strokeWidth={1.5} strokeLinejoin="round" opacity={0.8} />
      <circle {...{ cx: center(points[0]).x, cy: center(points[0]).y }} r={3} fill="var(--accent)" />
    </>
  );
}

function Figure({
  width,
  height,
  label,
  caption,
  children
}: {
  width: number;
  height: number;
  label: string;
  caption: string;
  children: ReactNode;
}) {
  const w = width * cell + pad * 2;
  const h = height * cell + pad * 2;
  return (
    <figure className="content-figure">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width="100%"
        style={{ maxWidth: w, display: 'block', margin: '0 auto' }}
        role="img"
        aria-label={label}
      >
        {children}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

const count = 64;
const side = 8;

export function LineLayout() {
  const visible = 18;
  const points = Array.from({ length: visible }, (_, d) => ({ x: d, y: 0 }));
  return (
    <Figure
      width={visible}
      height={1}
      label="Numbers 1 to 18 on a single horizontal line. Only 1 to 8 fit inside the screen."
      caption="Numbers on a single line. The screen is eight cells wide, so most of the line falls off the edge."
    >
      <Cells points={points} frameWidth={side} />
      <rect
        x={pad}
        y={pad}
        width={side * cell}
        height={cell}
        fill="none"
        stroke="var(--ink)"
        strokeWidth={2}
      />
    </Figure>
  );
}

export function SnakeLayout() {
  const points = Array.from({ length: count }, (_, d) => snakePoint(side, d));
  return (
    <Figure
      width={side}
      height={side}
      label="Numbers 1 to 64 wrapped in a snake pattern on an 8 by 8 grid. Numbers 17 to 32 form two long rows."
      caption="The same line wrapped at the edge of the screen. 1 sits right above 16, and the run 17-32 is stretched across two full rows."
    >
      <Cells points={points} />
    </Figure>
  );
}

export function HilbertLayout() {
  const points = Array.from({ length: count }, (_, d) => hilbertPoint(side, d));
  return (
    <Figure
      width={side}
      height={side}
      label="Numbers 1 to 64 along a Hilbert curve on an 8 by 8 grid. Numbers 17 to 32 form one compact square."
      caption="The same numbers along a Hilbert curve. Neighbouring numbers stay neighbours, and the run 17-32 fills one square."
    >
      <Cells points={points} />
    </Figure>
  );
}

export function HilbertOrders() {
  const size = 96;
  const gap = 24;
  const orders = [1, 2, 3, 4];
  const total = orders.length * size + (orders.length - 1) * gap;
  return (
    <figure className="content-figure">
      <svg
        viewBox={`-4 -4 ${total + 8} ${size + 8}`}
        width="100%"
        style={{ maxWidth: total + 8, display: 'block', margin: '0 auto' }}
        role="img"
        aria-label="Hilbert curves of order 1 to 4. Each one replaces every corner of the previous curve with a smaller copy."
      >
        {orders.map((order, i) => {
          const n = 2 ** order;
          const step = size / n;
          const d = Array.from({ length: n * n }, (_, k) => hilbertPoint(n, k))
            .map((p, k) => `${k === 0 ? 'M' : 'L'}${i * (size + gap) + (p.x + 0.5) * step} ${(p.y + 0.5) * step}`)
            .join(' ');
          return (
            <g key={order}>
              <rect x={i * (size + gap)} y={0} width={size} height={size} fill="none" stroke="var(--line)" />
              <path d={d} fill="none" stroke="var(--accent)" strokeWidth={1.5} strokeLinejoin="round" />
            </g>
          );
        })}
      </svg>
      <figcaption>
        The Hilbert curve at four levels of detail. Each level splits every square into four smaller squares that follow
        the same pattern.
      </figcaption>
    </figure>
  );
}
