import React from "react";

// Profesyonel piktogram kütüphanesi. Hepsi 200x200 viewBox, aynı çizgi
// kalınlığı ve renk sistemi. t: ifade başından beri geçen saniye.
// Giriş: çizgiler çizilir + dolgu belirir. Sonra sürekli ince hareket.

export const C = {
  navy: "#0E1A2B",
  blue: "#2F6BFF",
  gold: "#F5B300",
  red: "#E5484D",
  green: "#12B76A",
  light: "#EAF0FF",
  paper: "#FFFFFF",
  gray: "#C9D2E3",
};

const cl = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const W = 7;

type P = { t: number };

// çizilen çizgi
const S: React.FC<{ d: string; t: number; delay?: number; dur?: number; c?: string; w?: number; fill?: string }> = ({ d, t, delay = 0, dur = 0.55, c = C.navy, w = W, fill = "none" }) => (
  <path d={d} fill={fill} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease((t - delay) / dur)} />
);
// beliren dolgu
const F: React.FC<{ t: number; delay?: number; children: React.ReactNode; origin?: string }> = ({ t, delay = 0.25, children, origin = "100px 100px" }) => {
  const p = ease((t - delay) / 0.4);
  return <g style={{ opacity: p, transform: `scale(${0.85 + 0.15 * p})`, transformOrigin: origin }}>{children}</g>;
};

const Note: React.FC<{ x: number; y: number; t: number; d?: number }> = ({ x, y, t, d = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <F t={t} delay={d + 0.15} origin="0 0">
      <rect x={-60} y={-34} width={120} height={68} rx={10} fill={C.light} />
    </F>
    <S t={t} delay={d} d="M -50 -34 H 50 Q 60 -34 60 -24 V 24 Q 60 34 50 34 H -50 Q -60 34 -60 24 V -24 Q -60 -34 -50 -34 Z" />
    <S t={t} delay={d + 0.2} d="M 0 -16 A 16 16 0 1 1 -0.1 -16" c={C.green} />
    <S t={t} delay={d + 0.3} d="M -42 -18 v 0 M 42 18 v 0" w={10} />
  </g>
);

const Money: React.FC<P> = ({ t }) => (
  <g>
    <g transform={`translate(${Math.sin(t * 2) * 4} ${-8 + Math.sin(t * 2) * 2}) rotate(-8 100 100)`}><Note x={108} y={82} t={t} d={0.1} /></g>
    <g transform={`translate(0 ${Math.sin(t * 2 + 1) * 3})`}><Note x={96} y={118} t={t} /></g>
  </g>
);

const Coins: React.FC<P> = ({ t }) => (
  <g>
    {[0, 1, 2, 3].map((i) => {
      const p = ease((t - i * 0.12) / 0.4);
      const y = 150 - i * 18 - (1 - p) * 60;
      return (
        <g key={i} opacity={p}>
          <ellipse cx={80} cy={y + 6} rx={40} ry={12} fill={C.gold} stroke={C.navy} strokeWidth={W} />
          <ellipse cx={80} cy={y} rx={40} ry={12} fill={C.gold} stroke={C.navy} strokeWidth={W} />
        </g>
      );
    })}
    <g transform={`translate(145 80) scale(${Math.max(0.08, Math.abs(Math.cos(t * 2.4)))} 1)`}>
      <F t={t} delay={0.4} origin="0 0"><circle r={34} fill={C.gold} stroke={C.navy} strokeWidth={W} /><text y={13} textAnchor="middle" fontSize={38} fontWeight={900} fontFamily="Inter" fill={C.navy}>₺</text></F>
    </g>
  </g>
);

const Refund: React.FC<P> = ({ t }) => (
  <g>
    <Note x={100} y={100} t={t} />
    <g transform={`rotate(${-t * 90} 100 100)`}>
      <S t={t} delay={0.3} d="M 100 26 A 74 74 0 1 1 30 78" c={C.blue} w={8} />
      <S t={t} delay={0.7} dur={0.2} d="M 18 66 L 30 80 L 46 70" c={C.blue} w={8} />
    </g>
  </g>
);

const Doc: React.FC<P> = ({ t }) => {
  const sweep = ((t * 0.7) % 1) * 5;
  return (
    <g transform={`rotate(${Math.sin(t * 1.3) * 2} 100 100)`}>
      <F t={t} delay={0.1}><path d="M 52 22 H 124 L 152 50 V 178 H 52 Z" fill={C.paper} /></F>
      <S t={t} d="M 52 22 H 124 L 152 50 V 178 H 52 Z" />
      <S t={t} delay={0.3} d="M 124 22 V 50 H 152" />
      {[0, 1, 2, 3, 4].map((i) => (
        <S key={i} t={t} delay={0.35 + i * 0.08} d={`M 70 ${78 + i * 20} H ${i % 2 ? 116 : 134}`} c={Math.floor(sweep) === i ? C.blue : C.gray} />
      ))}
    </g>
  );
};

const Sign: React.FC<P> = ({ t }) => {
  const p = ease((t - 0.5) / 1.2);
  const px = 66 + p * 70;
  const py = 150 + Math.sin(p * 18) * 7;
  return (
    <g>
      <Doc t={t} />
      <S t={t} delay={0.5} dur={1.2} d="M 66 150 C 76 132, 84 166, 94 148 S 112 132, 116 152 S 130 160, 136 146" c={C.blue} w={5} />
      <g transform={`translate(${px} ${py - 40}) rotate(30)`} opacity={ease(t / 0.3)}>
        <rect x={-6} y={-40} width={12} height={46} rx={3} fill={C.navy} />
        <path d="M -6 6 L 0 18 L 6 6 Z" fill={C.gold} />
      </g>
    </g>
  );
};

const Gavel: React.FC<P> = ({ t }) => {
  const hit = Math.pow(Math.max(0, Math.sin(t * 3.2)), 6);
  const a = -35 + hit * 35;
  return (
    <g>
      <F t={t} delay={0.1}><rect x={40} y={150} width={90} height={20} rx={6} fill={C.navy} /></F>
      <g transform={`rotate(${a} 140 150)`}>
        <S t={t} d="M 140 150 L 82 92" w={10} />
        <F t={t} delay={0.2} origin="82px 92px"><rect x={52} y={62} width={60} height={30} rx={8} fill={C.blue} stroke={C.navy} strokeWidth={W} transform="rotate(45 82 77)" /></F>
      </g>
      {hit > 0.6 && [0, 1, 2].map((i) => <path key={i} d={`M ${60 + i * 25} 138 l ${(i - 1) * 8} -16`} stroke={C.gold} strokeWidth={6} strokeLinecap="round" />)}
    </g>
  );
};

const Scale: React.FC<P> = ({ t }) => {
  const a = Math.sin(t * 1.8) * 10 * ease(t / 0.6);
  const r = (a * Math.PI) / 180;
  const L = { x: 100 - 62 * Math.cos(r), y: 62 - 62 * Math.sin(r) };
  const R = { x: 100 + 62 * Math.cos(r), y: 62 + 62 * Math.sin(r) };
  const pan = (p: { x: number; y: number }) => (
    <g>
      <path d={`M ${p.x} ${p.y} L ${p.x - 22} ${p.y + 44} M ${p.x} ${p.y} L ${p.x + 22} ${p.y + 44}`} stroke={C.navy} strokeWidth={4} />
      <path d={`M ${p.x - 28} ${p.y + 44} Q ${p.x} ${p.y + 66} ${p.x + 28} ${p.y + 44} Z`} fill={C.blue} stroke={C.navy} strokeWidth={W} strokeLinejoin="round" />
    </g>
  );
  return (
    <g>
      <S t={t} d="M 100 56 V 170 M 66 172 H 134" />
      <line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke={C.navy} strokeWidth={W} strokeLinecap="round" opacity={ease((t - 0.2) / 0.3)} />
      <F t={t} delay={0.3}>{pan(L)}{pan(R)}<circle cx={100} cy={60} r={9} fill={C.gold} /></F>
    </g>
  );
};

const Gov: React.FC<P> = ({ t }) => (
  <g>
    <S t={t} d="M 30 70 L 100 32 L 170 70 Z" fill={C.light} />
    {[0, 1, 2, 3].map((i) => {
      const p = ease((t - 0.2 - i * 0.08) / 0.35);
      return <rect key={i} x={46 + i * 30} y={82 + (1 - p) * 60} width={16} height={68 * p} rx={3} fill={C.blue} />;
    })}
    <S t={t} delay={0.1} d="M 30 80 H 170 M 24 162 H 176 M 34 174 H 166" />
    <circle cx={100} cy={56} r={6} fill={C.gold} opacity={0.5 + 0.5 * Math.sin(t * 4)} />
  </g>
);

const Bank: React.FC<P> = ({ t }) => (
  <g>
    <F t={t} delay={0.05}><rect x={40} y={40} width={120} height={120} rx={16} fill={C.light} /></F>
    <S t={t} d="M 56 40 H 144 Q 160 40 160 56 V 144 Q 160 160 144 160 H 56 Q 40 160 40 144 V 56 Q 40 40 56 40 Z" />
    <g transform={`rotate(${t * 70} 100 100)`}>
      <S t={t} delay={0.25} d="M 100 70 A 30 30 0 1 1 99.9 70" c={C.blue} />
      <S t={t} delay={0.45} d="M 100 76 V 124 M 76 100 H 124" c={C.blue} w={6} />
    </g>
    <S t={t} delay={0.3} d="M 150 80 V 120" c={C.gold} w={10} />
  </g>
);

const Card: React.FC<P> = ({ t }) => {
  const sh = ((t * 0.8) % 1.4) * 200 - 40;
  return (
    <g transform={`rotate(${-6 + Math.sin(t * 1.5) * 4} 100 100)`}>
      <F t={t} delay={0.1}><rect x={28} y={56} width={144} height={92} rx={14} fill={C.blue} /></F>
      <S t={t} d="M 42 56 H 158 Q 172 56 172 70 V 134 Q 172 148 158 148 H 42 Q 28 148 28 134 V 70 Q 28 56 42 56 Z" />
      <F t={t} delay={0.35}><rect x={44} y={80} width={28} height={22} rx={4} fill={C.gold} /></F>
      <S t={t} delay={0.45} d="M 44 124 H 70 M 82 124 H 108 M 120 124 H 146" c="#fff" w={6} />
      <clipPath id="cardclip"><rect x={28} y={56} width={144} height={92} rx={14} /></clipPath>
      <rect x={sh} y={40} width={24} height={130} fill="#fff" opacity={0.25} transform="skewX(-20)" clipPath="url(#cardclip)" />
    </g>
  );
};

const Phone: React.FC<P> = ({ t }) => (
  <g>
    <F t={t} delay={0.05}><rect x={62} y={22} width={76} height={156} rx={16} fill={C.paper} /></F>
    <S t={t} d="M 78 22 H 122 Q 138 22 138 38 V 162 Q 138 178 122 178 H 78 Q 62 178 62 162 V 38 Q 62 22 78 22 Z" />
    <F t={t} delay={0.3}><rect x={70} y={36} width={60} height={20} rx={5} fill={C.blue} /></F>
    {[0, 1, 2].map((i) => {
      const p = ease((t - 0.45 - i * 0.12) / 0.3);
      return (
        <g key={i} opacity={p} transform={`translate(${(1 - p) * 20} 0)`}>
          <rect x={70} y={66 + i * 28} width={60} height={20} rx={5} fill={C.light} />
          <circle cx={79} cy={76 + i * 28} r={5} fill={i === 1 ? C.green : C.blue} />
          <rect x={88} y={73 + i * 28} width={34} height={6} rx={3} fill={C.gray} />
        </g>
      );
    })}
    <circle cx={100} cy={156 - ((t * 0.8) % 1) * 8} r={6} fill={C.blue} opacity={0.6} />
  </g>
);

const Person: React.FC<P & { x?: number; s?: number; col?: string }> = ({ t, x = 100, s = 1, col = C.blue }) => (
  <g transform={`translate(${x} 100) scale(${s}) translate(-100 -100)`}>
    <F t={t} delay={0.15}><circle cx={100} cy={70} r={26} fill={col} /></F>
    <S t={t} d="M 100 44 A 26 26 0 1 1 99.9 44" />
    <F t={t} delay={0.3}><path d="M 52 166 Q 52 112 100 112 Q 148 112 148 166 Z" fill={C.light} /></F>
    <S t={t} delay={0.2} d="M 52 166 Q 52 112 100 112 Q 148 112 148 166" />
  </g>
);

const You: React.FC<P> = ({ t }) => {
  const ring = (t * 0.9) % 1;
  return (
    <g>
      <circle cx={100} cy={100} r={60 + ring * 30} fill="none" stroke={C.blue} strokeWidth={3} opacity={(1 - ring) * 0.6} />
      <Person t={t} />
    </g>
  );
};

const Question: React.FC<P> = ({ t }) => (
  <g>
    <Person t={t} x={84} s={0.85} />
    <g transform={`translate(0 ${Math.sin(t * 3) * 5})`}>
      <F t={t} delay={0.45} origin="150px 50px"><circle cx={150} cy={50} r={28} fill={C.gold} stroke={C.navy} strokeWidth={W} /><text x={150} y={63} textAnchor="middle" fontSize={38} fontWeight={900} fontFamily="Inter" fill={C.navy}>?</text></F>
    </g>
  </g>
);

const Clock: React.FC<P> = ({ t }) => (
  <g>
    <F t={t} delay={0.05}><circle cx={100} cy={104} r={66} fill={C.paper} /></F>
    <S t={t} d="M 100 38 A 66 66 0 1 1 99.9 38" />
    <S t={t} delay={0.2} d="M 86 26 H 114 M 100 26 V 38" />
    <g transform={`rotate(${t * 45} 100 104)`}><path d="M 100 104 V 66" stroke={C.navy} strokeWidth={W} strokeLinecap="round" /></g>
    <g transform={`rotate(${t * 300} 100 104)`}><path d="M 100 104 V 54" stroke={C.red} strokeWidth={4} strokeLinecap="round" /></g>
    <circle cx={100} cy={104} r={7} fill={C.navy} />
  </g>
);

const Hourglass: React.FC<P> = ({ t }) => {
  const sand = cl((t - 0.3) / 2.5);
  return (
    <g transform={`rotate(${Math.sin(t * 1.2) * 4} 100 100)`}>
      <S t={t} d="M 60 30 H 140 M 60 170 H 140 M 68 30 C 68 80, 100 92, 100 100 C 100 108, 68 120, 68 170 M 132 30 C 132 80, 100 92, 100 100 C 100 108, 132 120, 132 170" />
      <path d={`M ${78 + sand * 18} ${40 + sand * 40} Q 100 ${58 + sand * 30} ${122 - sand * 18} ${40 + sand * 40} L 104 92 L 96 92 Z`} fill={C.gold} opacity={0.95 - sand * 0.6} />
      <path d={`M 74 166 Q 100 ${166 - sand * 40} 126 166 Z`} fill={C.gold} />
      <line x1={100} y1={98} x2={100} y2={166 - sand * 30} stroke={C.gold} strokeWidth={3} strokeDasharray="4 6" strokeDashoffset={-t * 40} />
    </g>
  );
};

const Calendar: React.FC<P> = ({ t }) => {
  const flip = (t * 1.4) % 1;
  const day = 1 + (Math.floor(t * 1.4) % 30);
  return (
    <g>
      <F t={t} delay={0.05}><rect x={40} y={44} width={120} height={120} rx={14} fill={C.paper} /></F>
      <S t={t} d="M 54 44 H 146 Q 160 44 160 58 V 150 Q 160 164 146 164 H 54 Q 40 164 40 150 V 58 Q 40 44 54 44 Z" />
      <F t={t} delay={0.2}><path d="M 40 58 Q 40 44 54 44 H 146 Q 160 44 160 58 V 76 H 40 Z" fill={C.red} /></F>
      <S t={t} delay={0.3} d="M 70 30 V 54 M 130 30 V 54" />
      <text x={100} y={142} textAnchor="middle" fontSize={56} fontWeight={900} fontFamily="Inter" fill={C.navy} opacity={ease((t - 0.3) / 0.3)}>{day}</text>
      <path d={`M 44 ${80 + flip * 80} H 156`} stroke={C.gray} strokeWidth={2} opacity={1 - flip} />
    </g>
  );
};

const Shield: React.FC<P> = ({ t }) => {
  const g = 0.5 + 0.5 * Math.sin(t * 3);
  return (
    <g>
      <path d="M 100 22 L 160 46 V 100 Q 160 150 100 178 Q 40 150 40 100 V 46 Z" fill={C.blue} opacity={0.12 + 0.1 * g} transform={`translate(100 100) scale(${1.1 + 0.04 * g}) translate(-100 -100)`} />
      <F t={t} delay={0.1}><path d="M 100 22 L 160 46 V 100 Q 160 150 100 178 Q 40 150 40 100 V 46 Z" fill={C.blue} /></F>
      <S t={t} d="M 100 22 L 160 46 V 100 Q 160 150 100 178 Q 40 150 40 100 V 46 Z" />
      <S t={t} delay={0.45} d="M 72 100 L 92 120 L 130 80" c="#fff" w={12} />
    </g>
  );
};

const Lock: React.FC<P> = ({ t }) => {
  const close = ease((t - 0.5) / 0.3);
  const r = (t * 40) % 30;
  return (
    <g>
      <g transform={`translate(0 ${(1 - close) * -18})`}><S t={t} d="M 70 96 V 70 A 30 30 0 0 1 130 70 V 96" w={10} /></g>
      <F t={t} delay={0.1}><rect x={52} y={92} width={96} height={80} rx={14} fill={C.gold} stroke={C.navy} strokeWidth={W} /></F>
      <F t={t} delay={0.35}><circle cx={100} cy={126} r={9} fill={C.navy} /><rect x={96} y={128} width={8} height={22} rx={4} fill={C.navy} /></F>
      {close > 0.95 && <circle cx={100} cy={130} r={60 + r} fill="none" stroke={C.gold} strokeWidth={3} opacity={1 - r / 30} />}
    </g>
  );
};

const Warning: React.FC<P> = ({ t }) => {
  const pulse = 1 + 0.05 * Math.sin(t * 6);
  return (
    <g transform={`translate(100 108) scale(${pulse}) translate(-100 -108)`}>
      <F t={t} delay={0.1}><path d="M 100 30 L 172 160 H 28 Z" fill={C.red} /></F>
      <S t={t} d="M 100 30 L 172 160 H 28 Z" c={C.red} w={14} />
      <S t={t} delay={0.4} d="M 100 76 V 118" c="#fff" w={14} />
      <circle cx={100} cy={140} r={8} fill="#fff" opacity={ease((t - 0.5) / 0.2)} />
    </g>
  );
};

const Ban: React.FC<P> = ({ t }) => (
  <g>
    <F t={t} delay={0.1}><Note x={100} y={100} t={10} /></F>
    <S t={t} delay={0.25} d="M 100 30 A 70 70 0 1 1 99.9 30" c={C.red} w={14} />
    <S t={t} delay={0.55} d="M 50 50 L 150 150" c={C.red} w={14} />
  </g>
);

const Check: React.FC<P> = ({ t }) => (
  <g transform={`rotate(${Math.sin(t * 2) * 3} 100 100)`}>
    <F t={t} delay={0.1}><circle cx={100} cy={100} r={68} fill={C.green} /></F>
    <S t={t} d="M 100 32 A 68 68 0 1 1 99.9 32" c={C.green} />
    <S t={t} delay={0.4} d="M 66 102 L 90 126 L 136 78" c="#fff" w={14} />
  </g>
);

const Cross: React.FC<P> = ({ t }) => (
  <g transform={`rotate(${Math.sin(t * 8) * 3 * Math.max(0, 1 - t)} 100 100)`}>
    <F t={t} delay={0.1}><circle cx={100} cy={100} r={68} fill={C.red} /></F>
    <S t={t} delay={0.35} d="M 72 72 L 128 128 M 128 72 L 72 128" c="#fff" w={14} />
  </g>
);

const Health: React.FC<P> = ({ t }) => {
  const beat = Math.pow(Math.max(0, Math.sin(t * 6)), 10);
  const off = (t * 160) % 200;
  return (
    <g>
      <g transform={`translate(100 80) scale(${1 + beat * 0.08}) translate(-100 -80)`}>
        <F t={t} delay={0.05}><path d="M 82 30 H 118 V 62 H 150 V 98 H 118 V 130 H 82 V 98 H 50 V 62 H 82 Z" fill={C.red} /></F>
      </g>
      <clipPath id="hc"><rect x={20} y={130} width={160} height={50} /></clipPath>
      <g clipPath="url(#hc)">
        {[off - 200, off].map((o, i) => (
          <path key={i} d="M 0 160 H 60 L 72 140 L 84 176 L 96 132 L 108 160 H 200" fill="none" stroke={C.blue} strokeWidth={5} strokeLinejoin="round" transform={`translate(${o} 0)`} />
        ))}
      </g>
    </g>
  );
};

const Hospital: React.FC<P> = ({ t }) => {
  const r = (t * 30) % 20;
  return (
    <g>
      <F t={t} delay={0.1}><rect x={44} y={56} width={112} height={112} rx={8} fill={C.light} /></F>
      <S t={t} d="M 44 168 V 56 H 156 V 168 M 30 168 H 170" />
      <F t={t} delay={0.3}><path d="M 92 70 H 108 V 84 H 122 V 100 H 108 V 114 H 92 V 100 H 78 V 84 H 92 Z" fill={C.red} /></F>
      <F t={t} delay={0.5}><rect x={86} y={136} width={28} height={32} fill={C.blue} /></F>
      <circle cx={100} cy={92} r={30 + r} fill="none" stroke={C.red} strokeWidth={2} opacity={1 - r / 20} />
    </g>
  );
};

const House: React.FC<P> = ({ t }) => {
  const lit = Math.sin(t * 2.5) > 0;
  return (
    <g>
      <F t={t} delay={0.25}><rect x={52} y={92} width={96} height={76} fill={C.light} /></F>
      <S t={t} d="M 34 100 L 100 42 L 166 100 M 52 88 V 168 H 148 V 88" />
      <F t={t} delay={0.45}><rect x={88} y={124} width={24} height={44} rx={4} fill={C.blue} /></F>
      <F t={t} delay={0.5}><rect x={62} y={106} width={18} height={18} rx={3} fill={lit ? C.gold : C.paper} stroke={C.navy} strokeWidth={4} /><rect x={120} y={106} width={18} height={18} rx={3} fill={!lit ? C.gold : C.paper} stroke={C.navy} strokeWidth={4} /></F>
    </g>
  );
};

const Key: React.FC<P> = ({ t }) => (
  <g transform={`rotate(${-30 + Math.sin(t * 2) * 15} 100 100)`}>
    <F t={t} delay={0.1}><circle cx={64} cy={100} r={30} fill={C.gold} /></F>
    <S t={t} d="M 64 70 A 30 30 0 1 1 63.9 70" />
    <circle cx={64} cy={100} r={9} fill={C.paper} stroke={C.navy} strokeWidth={4} opacity={ease((t - 0.3) / 0.2)} />
    <S t={t} delay={0.3} d="M 94 100 H 168 M 150 100 V 122 M 132 100 V 116" w={9} />
  </g>
);

const Car: React.FC<P> = ({ t }) => {
  const x = Math.sin(t * 1.5) * 6;
  const dash = (t * 120) % 40;
  const body = "M 30 130 V 112 Q 30 104 38 102 L 60 98 L 78 72 Q 82 66 90 66 H 126 Q 134 66 138 72 L 154 98 L 166 102 Q 172 104 172 112 V 130 Z";
  return (
    <g>
      <line x1={10} y1={168} x2={190} y2={168} stroke={C.gray} strokeWidth={5} strokeDasharray="22 18" strokeDashoffset={dash} />
      <g transform={`translate(${x} ${Math.abs(Math.sin(t * 10)) * -2})`}>
        <F t={t} delay={0.1}><path d={body} fill={C.blue} /></F>
        <S t={t} d={body} />
        <F t={t} delay={0.3}><path d="M 70 98 L 84 78 H 106 V 98 Z M 114 98 V 78 H 130 L 142 98 Z" fill={C.light} /></F>
        {[62, 140].map((cx) => (
          <g key={cx} transform={`rotate(${t * 400} ${cx} 134)`}>
            <circle cx={cx} cy={134} r={16} fill={C.navy} />
            <path d={`M ${cx - 10} 134 H ${cx + 10}`} stroke={C.gray} strokeWidth={4} />
          </g>
        ))}
      </g>
    </g>
  );
};

const Work: React.FC<P> = ({ t }) => (
  <g transform={`translate(0 ${Math.sin(t * 2) * 3})`}>
    <S t={t} d="M 80 64 V 52 Q 80 44 88 44 H 112 Q 120 44 120 52 V 64" />
    <F t={t} delay={0.1}><rect x={36} y={64} width={128} height={96} rx={14} fill={C.blue} /></F>
    <S t={t} d="M 50 64 H 150 Q 164 64 164 78 V 146 Q 164 160 150 160 H 50 Q 36 160 36 146 V 78 Q 36 64 50 64 Z" />
    <S t={t} delay={0.35} d="M 36 104 H 164" c="#fff" w={5} />
    <F t={t} delay={0.45}><rect x={90} y={96} width={20} height={18} rx={4} fill={C.gold} /></F>
  </g>
);

const Percent: React.FC<P> = ({ t }) => (
  <g>
    <S t={t} d="M 140 50 L 60 150" w={12} c={C.blue} />
    <S t={t} delay={0.2} d="M 70 46 A 18 18 0 1 1 69.9 46" w={10} />
    <S t={t} delay={0.3} d="M 130 118 A 18 18 0 1 1 129.9 118" w={10} />
    <g transform={`translate(0 ${-((t * 30) % 20)})`} opacity={ease((t - 0.5) / 0.3)}>
      <path d="M 166 80 V 40 M 150 56 L 166 40 L 182 56" stroke={C.green} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  </g>
);

const Receipt: React.FC<P> = ({ t }) => {
  const out = ease(t / 0.9);
  return (
    <g>
      <rect x={44} y={20} width={112} height={16} rx={8} fill={C.navy} />
      <clipPath id="rc"><rect x={40} y={30} width={120} height={160} /></clipPath>
      <g clipPath="url(#rc)">
        <g transform={`translate(0 ${(1 - out) * -130})`}>
          <path d="M 56 28 H 144 V 170 L 133 162 L 122 170 L 111 162 L 100 170 L 89 162 L 78 170 L 67 162 L 56 170 Z" fill={C.paper} stroke={C.navy} strokeWidth={W} strokeLinejoin="round" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={70} y={48 + i * 20} width={i === 3 ? 60 : 44} height={7} rx={3} fill={i === 3 ? C.red : C.gray} />)}
          <rect x={70} y={136} width={60} height={10} rx={4} fill={C.navy} />
        </g>
      </g>
    </g>
  );
};

const Bolt: React.FC<P> = ({ t }) => {
  const f = Math.sin(t * 9) > 0.6 ? 1 : 0.85;
  return (
    <g>
      <circle cx={100} cy={100} r={70} fill={C.gold} opacity={0.15 * f} />
      <F t={t} delay={0.1}><path d="M 112 24 L 56 112 H 96 L 84 176 L 146 84 H 104 Z" fill={C.gold} opacity={f} /></F>
      <S t={t} d="M 112 24 L 56 112 H 96 L 84 176 L 146 84 H 104 Z" />
    </g>
  );
};

const Box: React.FC<P> = ({ t }) => {
  const open = ease((t - 0.6) / 0.5);
  return (
    <g transform={`translate(0 ${Math.sin(t * 2.4) * 3})`}>
      <F t={t} delay={0.1}><path d="M 40 80 L 100 60 L 160 80 V 150 L 100 172 L 40 150 Z" fill="#E9C99A" /></F>
      <S t={t} d="M 40 80 L 100 60 L 160 80 V 150 L 100 172 L 40 150 Z M 40 80 L 100 100 L 160 80 M 100 100 V 172" />
      <path d={`M 40 80 L 100 100 L ${70 - open * 50} ${72 - open * 40} Z`} fill="#D9B27A" stroke={C.navy} strokeWidth={5} strokeLinejoin="round" opacity={open} />
      <path d={`M 160 80 L 100 100 L ${130 + open * 50} ${72 - open * 40} Z`} fill="#D9B27A" stroke={C.navy} strokeWidth={5} strokeLinejoin="round" opacity={open} />
    </g>
  );
};

const Cart: React.FC<P> = ({ t }) => {
  const x = Math.sin(t * 1.6) * 8;
  return (
    <g transform={`translate(${x} 0)`}>
      <S t={t} d="M 24 50 H 46 L 64 132 H 150 L 166 74 H 54" />
      {[0, 1, 2].map((i) => {
        const p = ease((t - 0.4 - i * 0.15) / 0.35);
        return <rect key={i} x={72 + i * 26} y={78 + (1 - p) * -60} width={20} height={42} rx={4} fill={[C.blue, C.gold, C.green][i]} opacity={p} />;
      })}
      {[76, 140].map((cx) => <circle key={cx} cx={cx} cy={154} r={11} fill={C.navy} />)}
    </g>
  );
};

const Chat: React.FC<P> = ({ t }) => (
  <g>
    <F t={t} delay={0.1}><path d="M 46 40 H 154 Q 172 40 172 58 V 118 Q 172 136 154 136 H 90 L 58 164 V 136 H 46 Q 28 136 28 118 V 58 Q 28 40 46 40 Z" fill={C.blue} /></F>
    {[0, 1, 2].map((i) => <circle key={i} cx={70 + i * 30} cy={88 + Math.sin(t * 8 - i) * 6} r={9} fill="#fff" opacity={ease((t - 0.4) / 0.2)} />)}
  </g>
);

const Mail: React.FC<P> = ({ t }) => {
  const rise = ease((t - 0.5) / 0.6);
  return (
    <g>
      <g transform={`translate(0 ${-rise * 34})`} opacity={rise}><rect x={62} y={60} width={76} height={60} rx={6} fill={C.paper} stroke={C.navy} strokeWidth={5} /><rect x={74} y={74} width={40} height={6} rx={3} fill={C.blue} /><rect x={74} y={88} width={52} height={6} rx={3} fill={C.gray} /></g>
      <F t={t} delay={0.1}><path d="M 36 84 H 164 V 160 H 36 Z" fill={C.light} /></F>
      <S t={t} d="M 36 84 H 164 V 160 H 36 Z M 36 84 L 100 128 L 164 84" />
    </g>
  );
};

const Fraud: React.FC<P> = ({ t }) => {
  const st = ease((t - 0.6) / 0.2);
  return (
    <g>
      <F t={t} delay={0.05}><rect x={30} y={52} width={140} height={96} rx={12} fill={C.paper} /></F>
      <S t={t} d="M 42 52 H 158 Q 170 52 170 64 V 136 Q 170 148 158 148 H 42 Q 30 148 30 136 V 64 Q 30 52 42 52 Z" />
      <F t={t} delay={0.3}><circle cx={68} cy={92} r={16} fill={C.gray} /><rect x={50} y={114} width={36} height={14} rx={7} fill={C.gray} /><rect x={98} y={80} width={54} height={8} rx={4} fill={C.gray} /><rect x={98} y={98} width={40} height={8} rx={4} fill={C.gray} /></F>
      <g opacity={st} transform={`translate(100 100) rotate(-14) scale(${2 - st})`}>
        <rect x={-58} y={-20} width={116} height={40} rx={8} fill="none" stroke={C.red} strokeWidth={6} />
        <text y={12} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill={C.red}>SAHTE</text>
      </g>
    </g>
  );
};

const Chart: React.FC<P & { up: boolean }> = ({ t, up }) => {
  const pts = up ? "30,150 70,126 100,134 136,88 170,52" : "30,52 70,80 100,70 136,118 170,150";
  const col = up ? C.green : C.red;
  return (
    <g>
      <S t={t} d="M 24 30 V 170 H 180" c={C.gray} />
      <S t={t} delay={0.2} dur={0.8} d={`M ${pts.replace(/ /g, " L ")}`} c={col} w={9} />
      <g opacity={ease((t - 0.9) / 0.2)} transform={`translate(170 ${up ? 52 : 150}) scale(${1 + 0.1 * Math.sin(t * 6)})`}>
        <circle r={14} fill={col} />
        <path d={up ? "M -6 2 L 0 -6 L 6 2" : "M -6 -2 L 0 6 L 6 -2"} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

const Family: React.FC<P> = ({ t }) => (
  <g>
    <Person t={t} x={64} s={0.72} col={C.blue} />
    <Person t={t - 0.1} x={136} s={0.72} col={C.red} />
    <Person t={t - 0.25} x={100} s={0.5} col={C.gold} />
  </g>
);

const School: React.FC<P> = ({ t }) => (
  <g transform={`rotate(${Math.sin(t * 2) * 4} 100 90)`}>
    <F t={t} delay={0.1}><path d="M 20 84 L 100 50 L 180 84 L 100 118 Z" fill={C.navy} /></F>
    <S t={t} delay={0.2} d="M 52 98 V 136 Q 100 160 148 136 V 98" />
    <g transform={`rotate(${Math.sin(t * 3) * 10} 160 90)`}><S t={t} delay={0.4} d="M 160 90 V 140" c={C.gold} w={5} /><circle cx={160} cy={144} r={7} fill={C.gold} opacity={ease((t - 0.6) / 0.2)} /></g>
  </g>
);

const Ticket: React.FC<P> = ({ t }) => {
  const tear = ease((t - 0.7) / 0.4) * 14;
  return (
    <g transform="rotate(-10 100 100)">
      <F t={t} delay={0.1}>
        <path d="M 30 64 H 124 V 136 H 30 Z" fill={C.blue} />
        <g transform={`translate(${tear} ${tear * 0.5}) rotate(${tear} 130 100)`}><path d="M 130 64 H 170 V 136 H 130 Z" fill={C.gold} /></g>
      </F>
      <S t={t} delay={0.3} d="M 127 68 V 132" c="#fff" w={4} />
      <S t={t} delay={0.4} d="M 46 88 H 104 M 46 108 H 88" c="#fff" w={7} />
    </g>
  );
};

const Stop: React.FC<P> = ({ t }) => {
  const push = Math.max(0, Math.sin(t * 3)) * 6;
  const hand = "M 70 170 V 100 L 56 82 Q 50 70 62 66 L 72 76 V 44 Q 72 34 82 34 Q 92 34 92 44 V 30 Q 92 20 102 20 Q 112 20 112 30 V 40 Q 112 30 122 30 Q 132 30 132 40 V 60 Q 132 50 142 52 Q 150 54 150 64 V 120 Q 150 150 130 170 Z";
  return (
    <g transform={`translate(100 100) scale(${1 + push / 100}) translate(-100 -100)`}>
      <F t={t} delay={0.1}><path d={hand} fill={C.gold} /></F>
      <S t={t} d={hand} />
    </g>
  );
};

const Search: React.FC<P> = ({ t }) => {
  const x = Math.sin(t * 2) * 30;
  const y = Math.cos(t * 1.6) * 18;
  return (
    <g>
      <Doc t={t} />
      <g transform={`translate(${x} ${y})`} opacity={ease((t - 0.4) / 0.3)}>
        <circle cx={90} cy={92} r={30} fill={C.light} fillOpacity={0.7} stroke={C.blue} strokeWidth={9} />
        <path d="M 112 114 L 142 144" stroke={C.blue} strokeWidth={14} strokeLinecap="round" />
      </g>
    </g>
  );
};

const Trash: React.FC<P> = ({ t }) => {
  const lid = Math.max(0, Math.sin(t * 2.5)) * 30;
  const fall = (t * 0.8) % 1;
  return (
    <g>
      <g opacity={1 - fall} transform={`translate(0 ${fall * 70}) rotate(${fall * 40} 100 40)`}><rect x={84} y={20} width={32} height={40} rx={4} fill={C.paper} stroke={C.navy} strokeWidth={4} /></g>
      <F t={t} delay={0.1}><path d="M 56 80 H 144 L 134 172 H 66 Z" fill={C.light} /></F>
      <S t={t} d="M 56 80 H 144 L 134 172 H 66 Z M 82 100 V 152 M 100 100 V 152 M 118 100 V 152" />
      <g transform={`rotate(${-lid} 50 72)`}><S t={t} delay={0.2} d="M 46 72 H 154 M 86 72 V 62 H 114 V 72" /></g>
    </g>
  );
};

const Piggy: React.FC<P> = ({ t }) => {
  const drop = (t * 0.9) % 1;
  const body = "M 40 112 Q 40 66 100 66 Q 150 66 160 100 L 176 104 V 126 L 160 130 Q 150 160 120 162 V 176 H 104 V 164 H 84 V 176 H 68 V 160 Q 40 148 40 112 Z";
  return (
    <g>
      <g opacity={drop < 0.7 ? 1 : 0} transform={`translate(0 ${drop * 60})`}><circle cx={104} cy={26} r={14} fill={C.gold} stroke={C.navy} strokeWidth={5} /></g>
      <F t={t} delay={0.1}><path d={body} fill="#FFB3C1" /></F>
      <S t={t} d={body} />
      <S t={t} delay={0.3} d="M 88 76 H 116" w={6} />
      <circle cx={140} cy={100} r={5} fill={C.navy} opacity={ease((t - 0.4) / 0.2)} />
    </g>
  );
};

export type PictoId =
  | "money" | "coins" | "refund" | "doc" | "sign" | "gavel" | "scale" | "gov" | "bank" | "card" | "phone"
  | "you" | "question" | "clock" | "hourglass" | "calendar" | "shield" | "lock" | "warning" | "ban" | "check"
  | "cross" | "health" | "hospital" | "house" | "key" | "car" | "work" | "percent" | "receipt" | "bolt" | "box"
  | "cart" | "chat" | "mail" | "fraud" | "down" | "up" | "family" | "school" | "ticket" | "stop" | "search"
  | "trash" | "piggy";

export const PICTOS: Record<PictoId, React.FC<P>> = {
  money: Money, coins: Coins, refund: Refund, doc: Doc, sign: Sign, gavel: Gavel, scale: Scale, gov: Gov,
  bank: Bank, card: Card, phone: Phone, you: You, question: Question, clock: Clock, hourglass: Hourglass,
  calendar: Calendar, shield: Shield, lock: Lock, warning: Warning, ban: Ban, check: Check, cross: Cross,
  health: Health, hospital: Hospital, house: House, key: Key, car: Car, work: Work, percent: Percent,
  receipt: Receipt, bolt: Bolt, box: Box, cart: Cart, chat: Chat, mail: Mail, fraud: Fraud,
  down: (p) => <Chart {...p} up={false} />, up: (p) => <Chart {...p} up />, family: Family, school: School,
  ticket: Ticket, stop: Stop, search: Search, trash: Trash, piggy: Piggy,
};
