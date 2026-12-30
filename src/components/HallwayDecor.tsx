import { CSSProperties } from 'react';

/** Flat, hand-drawn props for the hallway. All decorative. */

const at = (x: number, z: number, width: number) =>
  ({ '--x': `${x}cqw`, '--z': z, width: `${width}cqw` }) as CSSProperties;

interface PropPosition {
  /** Distance right of the middle of the hall, in hundredths of its width. */
  x: number;
  /** Distance down the hall: 0 at the front, 1 at the far wall. */
  z: number;
  width: number;
}

const BRASS = '#c9a04e';
const BRASS_DARK = '#8a6526';

/** A lit globe of solid white glass, hanging from a brass cap. */
function Globe({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 20})`}>
      <circle r="34" fill="#ffe9a8" opacity="0.16" />
      <circle r="27" fill="#ffe9a8" opacity="0.24" />
      <circle r="20" fill="#fffdf5" />
      {/* A soft shaded edge, so it reads as a ball and shows on the pale ceiling. */}
      <path d="M13.8-14.5A20 20 0 1 1-14.5 13.8 24 24 0 0 0 13.8-14.5z" fill="#f6dfa6" />
      <path d="M-5.5-23h11v5.4h-11z" fill={BRASS} />
      <path d="M1.5-23h4v5.4h-4z" fill={BRASS_DARK} />
    </g>
  );
}

/** A single globe on a cord from the ceiling. */
export function GlobePendant({ x, z, width }: PropPosition) {
  return (
    <svg className="hall-prop hall-lamp" style={at(x, z, width)} viewBox="0 0 80 104" aria-hidden="true">
      <path d="M40 0v38" stroke={BRASS_DARK} strokeWidth="2.6" />
      <Globe x={40} y={63} r={23} />
    </svg>
  );
}

/**
 * A globe on a brass arm, fixed to a corridor wall and facing the viewer.
 * `gap` counts the spaces around the doors: 0 is just before the first one.
 */
export function WallGlobe({ side, gap }: { side: 'left' | 'right'; gap: number }) {
  return (
    <svg className={`hall-prop wall-globe wall-globe-${side}`} data-gap={gap} style={{ '--gap': gap } as CSSProperties} viewBox="0 0 90 100" aria-hidden="true">
      <rect x="82" y="10" width="8" height="38" rx="3" fill={BRASS_DARK} />
      <path d="M84 28H58a16 16 0 0 0-16 16" fill="none" stroke={BRASS} strokeWidth="4.5" />
      <Globe x={42} y={68} r={20} />
    </svg>
  );
}

const FRONT_BULBS = [
  { x: 190, y: 62, r: 21 },
  { x: 275, y: 122, r: 24 },
  { x: 360, y: 84, r: 21 },
];

/**
 * Single globes above the title, on the wall that faces the viewer. Their cords
 * run far past the top, where the hallway cuts them off at the ceiling.
 */
export function WallLights() {
  return (
    <svg className="front-lights" viewBox="0 0 400 165" aria-hidden="true">
      {FRONT_BULBS.map(({ x, y, r }) => (
        <g key={x}>
          <path d={`M${x} ${y - r}V-2000`} stroke={BRASS} strokeWidth="2" />
          <Globe x={x} y={y} r={r} />
        </g>
      ))}
    </svg>
  );
}

export function LeafyPlant({ x, z, width }: PropPosition) {
  return (
    <svg className="hall-prop hall-floor-prop" style={at(x, z, width)} viewBox="0 0 160 240" aria-hidden="true">
      <path d="M80 160C66 110 40 74 8 62c4 44 28 82 72 98z" fill="#2f6b3c" />
      <path d="M80 160c14-50 40-86 72-98-4 44-28 82-72 98z" fill="#1f4d33" />
      <path d="M80 164C58 110 58 50 82 4c24 48 22 106-2 160z" fill="#4c8f45" />
      <path d="M82 4c24 48 22 106-2 160 4-52 6-104 2-160z" fill="#2a6238" />
      <path d="M78 166C54 138 28 124 2 128c16 30 44 44 76 38z" fill="#5fa04b" />
      <path d="M82 166c24-28 50-42 76-38-16 30-44 44-76 38z" fill="#2f6b3c" />
      <path d="M34 160h92l-13 76H47z" fill="#c4552a" />
      <path d="M94 160h32l-13 76H90z" fill="#7d2e1a" />
      <path d="M28 150h104v18H28z" fill="#f2a02c" />
    </svg>
  );
}

export function RoundTree({ x, z, width }: PropPosition) {
  return (
    <svg className="hall-prop hall-floor-prop" style={at(x, z, width)} viewBox="0 0 150 280" aria-hidden="true">
      <path d="M72 100h8v120h-8z" fill="#4a2a1a" />
      <path d="M75 6l26 12 26 4 8 26 13 22-12 24-4 26-27 6-24 14-24-13-28-5-5-27L4 73l12-24 7-26 27-5z" fill="#2c5f3a" />
      <path d="M66 14l22 14 18 2 4 22 9 16-10 16-6 20-22 3-20 8-17-13-20-6 1-22-9-16 12-16 6-18 20-2z" fill="#4b8a44" />
      <path d="M58 26l16 8 12 14-8 14-18 4-18-6-2-16z" fill="#83b257" />
      <path d="M32 206h86l-14 70H46z" fill="#b0343d" />
      <path d="M88 206h30l-14 70H84z" fill="#651a2b" />
      <path d="M26 198h98v14H26z" fill="#d9555a" />
    </svg>
  );
}

export function WallPicture() {
  return (
    <svg className="wall-print" viewBox="0 0 200 150" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 0h200v150H0z" fill="#c4552a" />
      <path d="M12 12h176v126H12z" fill="#fff3d6" />
      <path d="M24 24h152v102H24z" fill="#8fd0cf" />
      <circle cx="132" cy="56" r="17" fill="#f2a02c" />
      <path d="M24 126V96l42-34 40 36 30-20 40 32v16z" fill="#2c5f3a" />
      <path d="M66 62l40 36-22 28H54z" fill="#4b8a44" />
    </svg>
  );
}

const STEPS = 9;

/** The flight of stairs, seen straight on: each step is higher and narrower. */
export function Staircase() {
  return (
    <svg className="hall-stairs-art" viewBox="0 0 300 330" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 0h300v330H0z" fill="#4d2358" />
      <path d="M90 0h120v150H90z" fill="#ffd27a" />
      <path d="M90 0h54l-30 150H90z" fill="#ffe8b0" />
      <path d="M147 0h6v150h-6zM90 66h120v6H90z" fill="#4d2358" />
      <path d="M0 0h62v330H0z" fill="#6b3377" />
      {Array.from({ length: STEPS }, (_, i) => {
        const step = STEPS - 1 - i;
        const inset = 12 + step * 9;
        const y = 330 - (step + 1) * 22;
        return (
          <g key={step}>
            <path d={`M${inset} ${y}h${300 - inset * 2}v22H${inset}z`} fill={step % 2 ? '#a8541f' : '#b9622a'} />
            <path d={`M${inset} ${y}h${300 - inset * 2}v7H${inset}z`} fill="#ffd993" />
          </g>
        );
      })}
      <path d="M8 238L88 58M292 238L212 58" stroke="#27808c" strokeWidth="9" />
      <path d="M8 330v-94M34 290v-112M60 240v-120M86 190V62M292 330v-94M266 290v-112M240 240v-120M214 190V62" stroke="#1d5a66" strokeWidth="5" />
    </svg>
  );
}

/** Closes off the last hallway, where there are no more stairs. */
export function EndWindow() {
  return (
    <svg className="hall-end-window" viewBox="0 0 240 260" aria-hidden="true">
      <path d="M20 260V110a100 100 0 0 1 200 0v150z" fill="#7d2e1a" />
      <path d="M36 246V110a84 84 0 0 1 168 0v136z" fill="#ffd993" />
      <path d="M36 246V110a84 84 0 0 1 60-80l40 216z" fill="#ffecbd" />
      <path d="M36 246v-46l52-34 46 30 34-22 36 26v46z" fill="#4b8a44" />
      <path d="M116 26h8v220h-8zM36 128h168v8H36z" fill="#7d2e1a" />
      <path d="M6 246h228v14H6z" fill="#c4552a" />
    </svg>
  );
}
