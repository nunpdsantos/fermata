import type { ReactNode } from 'react';
import { useAppStore } from '../../state/store';
import { fingertips, KNUCKLES } from './fingertips';
import type { Picture } from './hands';
import './hands.css';

/**
 * The drawings of "Hands": plain shapes in the course's own ink, and in green
 * what the words beside them are about. They say nothing the words do not, so
 * whoever hears the screen misses nothing.
 */

/** A hand seen from above, open: the outline first, then the inside over it. */
export function HandShape({ left }: { left: boolean }) {
  const tips = fingertips(false);
  const layer = (outline: boolean) => (
    <g
      stroke={outline ? 'var(--ft-dim)' : 'var(--ft-skin)'}
      fill={outline ? 'var(--ft-dim)' : 'var(--ft-skin)'}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {tips.map(([x, y], i) => (
        <line
          key={i}
          x1={KNUCKLES[i][0]}
          y1={KNUCKLES[i][1]}
          x2={x}
          y2={y}
          strokeWidth={(i === 4 ? 24 : 28) - (outline ? 0 : 3)}
        />
      ))}
      <path d="M72 128 L148 134 L142 186 L86 186 Z" strokeWidth={26 - (outline ? 0 : 3)} />
    </g>
  );
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <g transform={left ? 'translate(200 0) scale(-1 1)' : undefined}>
        {layer(true)}
        {layer(false)}
      </g>
    </svg>
  );
}

/** A limb, or anything else that is one thick line. */
const Limb = ({ d, wide = 9 }: { d: string; wide?: number }) => (
  <path
    d={d}
    fill="none"
    stroke="var(--ft-dim)"
    strokeWidth={wide}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);
const Hint = ({ d }: { d: string }) => (
  <path
    d={d}
    fill="none"
    stroke="var(--ft-green)"
    strokeWidth={2.5}
    strokeDasharray="6 5"
    strokeLinecap="round"
  />
);
const Thing = ({ children }: { children: ReactNode }) => (
  <g fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
    {children}
  </g>
);
const Dot = ({ x, y, text, faint }: { x: number; y: number; text: string; faint?: boolean }) => (
  <>
    <circle
      cx={x}
      cy={y}
      r={12}
      fill={faint ? 'var(--bg)' : 'var(--ft-green)'}
      stroke="var(--ft-green)"
      strokeWidth={2}
      strokeDasharray={faint ? '4 3' : undefined}
    />
    <text
      x={x}
      y={y + 5}
      textAnchor="middle"
      fontSize={16}
      fontWeight={700}
      fill={faint ? 'var(--ft-green)' : 'var(--bg)'}
    >
      {text}
    </text>
  </>
);

/** From the side: the front half of the seat, feet flat, forearms level with the keys. */
const PianoSit = () => (
  <>
    <Thing>
      <path d="M206 20 H262 V138 M206 20 V84 M176 84 H262 M176 84 V94 H206 V138" />
      <path d="M54 104 H116 M62 104 V138 M108 104 V138" />
      <path d="M20 138 H280" />
    </Thing>
    <circle cx={104} cy={24} r={12} fill="var(--ft-dim)" />
    <Limb d="M103 46 L100 96" wide={16} />
    <Limb d="M103 50 L112 80 L176 79" />
    <Limb d="M101 98 L150 99 L150 132 L164 132" wide={11} />
    <Hint d="M112 68 H196" />
  </>
);
/** From the side: a round hand on the tips of its fingers, as if it held a ball. */
const PianoHand = () => (
  <>
    <Thing>
      <path d="M130 118 H284 V138 H130 Z" />
      <path d="M168 118 V138 M206 118 V138 M244 118 V138" />
    </Thing>
    <Limb d="M18 72 L112 70" wide={26} />
    <Limb d="M112 68 Q150 40 182 58" wide={24} />
    <Limb d="M182 58 Q208 72 208 110" wide={14} />
    <Limb d="M150 60 Q176 84 176 110" wide={14} />
    <Limb d="M128 76 Q142 96 146 110" wide={13} />
    <circle
      cx={160}
      cy={84}
      r={22}
      fill="none"
      stroke="var(--ft-green)"
      strokeWidth={2.5}
      strokeDasharray="6 5"
    />
    <Hint d="M20 52 H112" />
  </>
);
/** From the side: the heel on the floor, the ball of the foot on the pedal, and the way it goes. */
const Pedal = () => (
  <>
    <Thing>
      <path d="M20 138 H284" />
      <path d="M212 138 V34 H268 V138" />
      <path d="M212 112 H176 Q160 112 152 118 Q146 123 152 126 Q160 129 178 122 H212" />
    </Thing>
    <Limb d="M84 14 L92 98" wide={20} />
    <Limb d="M88 126 L94 104 L160 104" wide={16} />
    <Limb d="M94 118 L122 110" wide={18} />
    <circle cx={86} cy={130} r={5} fill="var(--ft-green)" />
    <Hint d="M176 92 V56" />
    <path
      d="M168 64 L176 52 L184 64 M168 84 L176 96 L184 84"
      fill="none"
      stroke="var(--ft-green)"
      strokeWidth={2.5}
      strokeLinecap="round"
    />
  </>
);
/** The keys from above: 1 2 3, and the thumb on its way under them to the next. */
const Thumb = () => (
  <>
    <Thing>
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={45 + i * 42} y={14} width={42} height={92} rx={3} />
      ))}
    </Thing>
    <g fill="currentColor">
      <rect x={75} y={14} width={24} height={52} rx={2} />
      <rect x={117} y={14} width={24} height={52} rx={2} />
      <rect x={201} y={14} width={24} height={52} rx={2} />
    </g>
    <Hint d="M66 102 Q66 138 118 138 Q182 138 188 112" />
    <path
      d="M181 114 L189 103 L196 115"
      fill="none"
      stroke="var(--ft-green)"
      strokeWidth={2.5}
      strokeLinecap="round"
    />
    <Dot x={66} y={88} text="1" faint />
    <Dot x={108} y={88} text="2" />
    <Dot x={150} y={88} text="3" />
    <Dot x={192} y={88} text="1" />
  </>
);
/** From the front: one foot raised, the guitar on that thigh, its head as high as the eyes. */
const GuitarSit = () => (
  <>
    <Thing>
      <path d="M40 142 H260" />
      <path d="M176 142 V126 H214 V142" />
    </Thing>
    <circle cx={140} cy={20} r={12} fill="var(--ft-dim)" />
    <Limb d="M140 42 L140 92" wide={18} />
    <Limb d="M136 98 L102 106 L100 136" wide={11} />
    <Limb d="M144 98 L186 92 L192 120" wide={11} />
    <g transform="translate(142 82) rotate(-32)">
      <path
        d="M-44 0 C-44 -24 -18 -26 -10 -14 C0 -22 20 -18 20 0 C20 18 0 22 -10 14 C-18 26 -44 24 -44 0 Z"
        fill="var(--bg)"
        stroke="currentColor"
        strokeWidth={2}
      />
      <circle cx={-6} cy={0} r={6} fill="none" stroke="currentColor" strokeWidth={2} />
      <path
        d="M20 -4 H86 V4 H20 Z M86 -6 H104 V6 H86 Z"
        fill="var(--bg)"
        stroke="currentColor"
        strokeWidth={2}
      />
    </g>
    <Limb d="M130 48 L104 76 L132 92" />
    <Limb d="M150 48 L188 74 L196 46" />
    <Hint d="M158 20 H246" />
  </>
);
interface Turned {
  /** The nut on the right, or on the left, and which string is on top: as the learner has the neck. */
  x: (n: number) => number;
  y: (n: number) => number;
}
const STRINGS = [0, 1, 2, 3, 4, 5];
/** Over the strings, as one looks down on them: each finger on its own, the thumb ahead of the rest, on the side of the neck. */
const Pluck = ({ x, y }: Turned) => (
  <>
    <circle cx={x(150)} cy={75} r={62} fill="color-mix(in srgb, var(--ft-rule) 45%, transparent)" />
    {STRINGS.map((i) => (
      <line key={i} x1={14} x2={286} y1={y(i)} y2={y(i)} stroke="currentColor" strokeWidth={3.4 - i * 0.45} />
    ))}
    {[
      ['p', 94, 1],
      ['i', 150, 3],
      ['m', 172, 4],
      ['a', 192, 5],
    ].map(([name, at, row]) => (
      <Dot key={name} x={x(at as number)} y={y(row as number)} text={name as string} />
    ))}
  </>
);
/** The tremolo: the thumb on a low string, and the three fingers one after another on the thinnest. */
const Tremolo = ({ x, y }: Turned) => (
  <>
    <circle cx={x(150)} cy={75} r={62} fill="color-mix(in srgb, var(--ft-rule) 45%, transparent)" />
    {STRINGS.map((i) => (
      <line key={i} x1={14} x2={286} y1={y(i)} y2={y(i)} stroke="currentColor" strokeWidth={3.4 - i * 0.45} />
    ))}
    <Dot x={x(94)} y={y(1)} text="p" />
    {['a', 'm', 'i'].map((name, i) => (
      <Dot key={name} x={x(194 - i * 32)} y={y(5)} text={name} />
    ))}
  </>
);
/** Along the strings, the guitar cut across: the forearm on its edge, the wrist straight and off the wood. */
const Arm = () => (
  <>
    <Thing>
      <path d="M92 106 H288 V140 H92 Q84 140 84 132 V114 Q84 106 92 106 Z" />
    </Thing>
    <g fill="currentColor">
      {STRINGS.map((i) => (
        <circle key={i} cx={176 + i * 15} cy={90} r={3.6 - i * 0.3} />
      ))}
    </g>
    <Limb d="M12 124 L152 68" wide={20} />
    <Limb d="M152 68 Q178 50 198 56" wide={20} />
    <Limb d="M196 54 Q232 56 236 84" wide={11} />
    <Limb d="M188 60 Q216 64 220 84" wide={11} />
    <Limb d="M160 66 Q172 74 180 84" wide={12} />
    <Hint d="M134 90 V104" />
    <Hint d="M44 92 L148 50" />
    <circle cx={92} cy={105} r={5} fill="var(--ft-green)" />
  </>
);
/** Where a finger stands, just before the fret that many along. */
const before = (i: number) => 28 + 62 * i - 17;
/** Four frets and the six strings: from the nut, or from the fret `from`, which are then numbered. */
const Neck = ({ x, y, from }: Turned & { from?: number }) => (
  <>
    <Thing>
      <path d={`M${x(28)} ${y(0)} V${y(5)}`} strokeWidth={from ? 2 : 6} />
      {[1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${x(28 + 62 * i)} ${y(0)} V${y(5)}`} />
      ))}
    </Thing>
    {STRINGS.map((i) => (
      <line
        key={i}
        x1={x(from ? 10 : 28)}
        x2={x(290)}
        y1={y(i)}
        y2={y(i)}
        stroke="currentColor"
        strokeWidth={3.4 - i * 0.45}
      />
    ))}
    {from !== undefined &&
      [0, 1, 2, 3].map((i) => (
        <text key={i} x={x(28 + 62 * i + 31)} y={146} textAnchor="middle" fontSize={16} fill="currentColor">
          {from + i}
        </text>
      ))}
  </>
);
/** The first frets, or from the fifth on: a finger just before each, and the thumb behind the neck, across from the second. */
const Fret = ({ x, y, from }: Turned & { from?: number }) => (
  <>
    <Neck x={x} y={y} from={from} />
    <ellipse
      cx={x(134)}
      cy={75}
      rx={22}
      ry={14}
      fill="none"
      stroke="var(--ft-green)"
      strokeWidth={2.5}
      strokeDasharray="6 5"
    />
    {[1, 2, 3, 4].map((i) => (
      <Dot key={i} x={x(before(i))} y={y(4)} text={String(i)} />
    ))}
  </>
);
/** F: the first finger lies over the two thinnest strings, the second and the third each hold one. */
const Barre = ({ x, y }: Turned) => (
  <>
    <Neck x={x} y={y} />
    <rect
      x={x(before(1)) - 12}
      y={Math.min(y(4), y(5)) - 12}
      width={24}
      height={Math.abs(y(5) - y(4)) + 24}
      rx={12}
      fill="var(--ft-green)"
    />
    <text
      x={x(before(1))}
      y={(y(4) + y(5)) / 2 + 5}
      textAnchor="middle"
      fontSize={16}
      fontWeight={700}
      fill="var(--bg)"
    >
      1
    </text>
    <Dot x={x(before(2))} y={y(3)} text="2" />
    <Dot x={x(before(3))} y={y(2)} text="3" />
  </>
);
/** Along the thinnest string: the first finger from fret 3 to fret 5, without leaving it. */
const Move = ({ x, y }: Turned) => {
  const away = y(5) > 75 ? -1 : 1;
  const [a, b, top] = [before(1), before(3), y(5) + away * 34];
  return (
    <>
      <Neck x={x} y={y} from={3} />
      <Hint
        d={`M${x(a + 14)} ${y(5) + away * 14} Q${x((a + b) / 2)} ${top} ${x(b - 16)} ${y(5) + away * 16}`}
      />
      <path
        d={`M${x(b - 28)} ${y(5) + away * 17} L${x(b - 14)} ${y(5) + away * 14} L${x(b - 20)} ${y(5) + away * 28}`}
        fill="none"
        stroke="var(--ft-green)"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <Dot x={x(a)} y={y(5)} text="1" faint />
      <Dot x={x(b)} y={y(5)} text="1" />
    </>
  );
};
/** C to Am: the first finger stays where it is, and the third goes from the fifth string to the third. */
const Stay = ({ x, y }: Turned) => {
  const [a, b] = [
    { x: x(before(3)), y: y(1) },
    { x: x(before(2)), y: y(3) },
  ];
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const far = Math.hypot(dx, dy);
  const [ux, uy] = [dx / far, dy / far];
  const tip = { x: b.x - ux * 17, y: b.y - uy * 17 };
  return (
    <>
      <Neck x={x} y={y} />
      <Hint d={`M${a.x + ux * 17} ${a.y + uy * 17} L${tip.x} ${tip.y}`} />
      <path
        d={`M${tip.x - ux * 9 - uy * 7} ${tip.y - uy * 9 + ux * 7} L${tip.x} ${tip.y} L${tip.x - ux * 9 + uy * 7} ${tip.y - uy * 9 - ux * 7}`}
        fill="none"
        stroke="var(--ft-green)"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <Dot x={a.x} y={a.y} text="3" faint />
      <Dot x={b.x} y={b.y} text="3" />
      <Dot x={x(before(1))} y={y(4)} text="1" />
    </>
  );
};
/** One string from the side, twice: a finger comes down on it like a hammer; a finger pulls it as it leaves. */
const Hammer = () => (
  <>
    <Thing>
      <path d="M14 108 H140 M160 108 H286" />
      <path d="M14 122 H140 V136 H14 Z M160 122 H286 V136 H160 Z" />
      <path d="M104 122 V116 M250 122 V116" strokeWidth={5} />
    </Thing>
    <Limb d="M26 28 Q70 22 82 62" wide={18} />
    <Limb d="M172 40 Q216 34 230 96" wide={18} />
    <Hint d="M82 78 V100" />
    <path
      d="M74 92 L82 103 L90 92"
      fill="none"
      stroke="var(--ft-green)"
      strokeWidth={2.5}
      strokeLinecap="round"
    />
    <Hint d="M246 92 Q266 84 268 58" />
    <path
      d="M259 66 L268 54 L276 67"
      fill="none"
      stroke="var(--ft-green)"
      strokeWidth={2.5}
      strokeLinecap="round"
    />
  </>
);
/** Four bars, two of them in hand, and three times round. */
const Slow = () => (
  <>
    <rect
      x={20}
      y={46}
      width={130}
      height={62}
      rx={6}
      fill="color-mix(in srgb, var(--ft-green) 16%, transparent)"
    />
    <Thing>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M20 ${58 + i * 10} H280`} strokeWidth={1.4} />
      ))}
      {[20, 85, 150, 215, 280].map((at) => (
        <path key={at} d={`M${at} 58 V98`} />
      ))}
    </Thing>
    <Hint d="M142 40 Q142 18 85 18 Q30 18 30 36" />
    <path
      d="M23 29 L30 40 L38 30"
      fill="none"
      stroke="var(--ft-green)"
      strokeWidth={2.5}
      strokeLinecap="round"
    />
    <text x={86} y={134} textAnchor="middle" fontSize={20} fontWeight={700} fill="var(--ft-green)">
      3×
    </text>
  </>
);
export function Drawing({ name }: { name: Picture }) {
  const right = useAppStore((s) => s.neckNutSide === 'right');
  const low = useAppStore((s) => s.neckTopString === 'low');
  const turned: Turned = {
    x: (n) => (right ? 300 - n : n),
    y: (n) => 25 + (low ? n : 5 - n) * 20,
  };
  return (
    <svg className="ft-drawing" viewBox="0 0 300 150" aria-hidden="true">
      {name === 'piano-sit' ? (
        <PianoSit />
      ) : name === 'piano-hand' ? (
        <PianoHand />
      ) : name === 'pedal' ? (
        <Pedal />
      ) : name === 'thumb' ? (
        <Thumb />
      ) : name === 'guitar-sit' ? (
        <GuitarSit />
      ) : name === 'pluck' ? (
        <Pluck {...turned} />
      ) : name === 'tremolo' ? (
        <Tremolo {...turned} />
      ) : name === 'arm' ? (
        <Arm />
      ) : name === 'fret' ? (
        <Fret {...turned} />
      ) : name === 'fifth' ? (
        <Fret {...turned} from={5} />
      ) : name === 'barre' ? (
        <Barre {...turned} />
      ) : name === 'move' ? (
        <Move {...turned} />
      ) : name === 'stay' ? (
        <Stay {...turned} />
      ) : name === 'hammer' ? (
        <Hammer />
      ) : (
        <Slow />
      )}
    </svg>
  );
}
