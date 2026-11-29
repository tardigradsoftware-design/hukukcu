import React from "react";
import type { Theme } from "../themes";
import type { IconName } from "../types";

// Tamamen kodla çizilen, kendi içinde sürekli hareket eden SVG çizimler.
// t: vuruş başından beri geçen saniye. viewBox 400x400.

type P = { t: number; th: Theme };

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
// Çizgi çizme animasyonu için strokeDashoffset
const dash = (len: number, p: number) => ({ strokeDasharray: len, strokeDashoffset: len * (1 - ease(p)) });

const Phone: React.FC<P> = ({ t, th }) => {
  const rows = [0, 1, 2, 3];
  const tapX = 200 + 40 * Math.sin(t * 1.3);
  const tapY = 250 + rows.length * 5;
  const tapPhase = (t * 1.2) % 1;
  return (
    <g>
      <rect x={110} y={30} width={180} height={340} rx={30} fill={th.ink} />
      <rect x={122} y={52} width={156} height={300} rx={18} fill="#fff" />
      <rect x={175} y={38} width={50} height={8} rx={4} fill="#ffffff55" />
      <rect x={122} y={52} width={156} height={50} rx={18} fill={th.accent} />
      <text x={200} y={85} textAnchor="middle" fontSize={20} fontWeight={800} fill="#fff" fontFamily={th.bodyFont}>
        e-Devlet
      </text>
      {/* arama çubuğu + yazılan noktalar */}
      <rect x={134} y={114} width={132} height={26} rx={13} fill={th.soft} />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={150 + i * 12} cy={127} r={3.5} fill={th.muted} opacity={clamp01(t * 3 - i * 0.4)} />
      ))}
      <rect x={150 + 5 * 12} y={118} width={2} height={18} fill={th.accent} opacity={Math.sin(t * 12) > 0 ? 1 : 0} />
      {rows.map((i) => {
        const p = ease(t * 2 - 0.4 - i * 0.25);
        const shimmer = ((t * 1.5 + i * 0.2) % 1.4) * 156;
        return (
          <g key={i} opacity={p} transform={`translate(${(1 - p) * 40} 0)`}>
            <rect x={134} y={154 + i * 46} width={132} height={36} rx={9} fill={th.soft} />
            <circle cx={152} cy={172 + i * 46} r={9} fill={i === 1 ? th.accent2 : th.accent} />
            <rect x={168} y={164 + i * 46} width={70} height={7} rx={3} fill={th.ink} opacity={0.7} />
            <rect x={168} y={176 + i * 46} width={44} height={6} rx={3} fill={th.muted} opacity={0.5} />
            <rect x={122 + shimmer - 30} y={154 + i * 46} width={24} height={36} fill="#fff" opacity={0.35} />
          </g>
        );
      })}
      {/* dokunma dalgası */}
      <circle cx={tapX} cy={tapY} r={6 + tapPhase * 26} fill="none" stroke={th.accent} strokeWidth={3} opacity={1 - tapPhase} />
      <circle cx={tapX} cy={tapY} r={7} fill={th.accent} opacity={0.6} />
    </g>
  );
};

const Coins: React.FC<P> = ({ t, th }) => {
  const stack = Math.min(6, Math.floor(t * 4) + 1);
  const spin = Math.cos(t * 4);
  return (
    <g>
      {Array.from({ length: stack }).map((_, i) => {
        const p = ease(t * 4 - i);
        const y = 320 - i * 22 - (1 - p) * 120;
        return (
          <g key={i} opacity={p}>
            <ellipse cx={130} cy={y + 8} rx={56} ry={16} fill={th.accent2} />
            <ellipse cx={130} cy={y} rx={56} ry={16} fill={th.accent2} stroke={th.ink} strokeOpacity={0.15} strokeWidth={3} />
          </g>
        );
      })}
      {/* dönen büyük TL parası */}
      <g transform={`translate(265 175) scale(${Math.abs(spin) * 0.95 + 0.05} 1)`}>
        <circle r={86} fill={th.accent2} />
        <circle r={70} fill="none" stroke={th.ink} strokeOpacity={0.2} strokeWidth={5} />
        {spin > 0 && (
          <text y={34} textAnchor="middle" fontSize={96} fontWeight={900} fill={th.ink} fontFamily={th.bodyFont}>
            ₺
          </text>
        )}
      </g>
      {/* düşen parıltılar */}
      {[0, 1, 2, 3, 4].map((i) => {
        const ph = (t * 0.9 + i * 0.21) % 1;
        return (
          <text
            key={i}
            x={60 + i * 70}
            y={20 + ph * 360}
            fontSize={28}
            fontWeight={900}
            fill={th.accent}
            opacity={Math.sin(ph * Math.PI)}
            fontFamily={th.bodyFont}
          >
            ₺
          </text>
        );
      })}
    </g>
  );
};

const Clock: React.FC<P> = ({ t, th }) => {
  const arc = clamp01(t / 2.4);
  const R = 140;
  const ang = arc * Math.PI * 2 - Math.PI / 2;
  const large = arc > 0.5 ? 1 : 0;
  const shake = arc > 0.8 ? Math.sin(t * 50) * 3 : 0;
  return (
    <g transform={`translate(${200 + shake} 210)`}>
      <circle r={R + 18} fill={th.soft} />
      <circle r={R} fill="#fff" stroke={th.ink} strokeWidth={10} />
      {arc > 0.001 && (
        <path
          d={`M 0 ${-R + 22} A ${R - 22} ${R - 22} 0 ${large} 1 ${(R - 22) * Math.cos(ang)} ${(R - 22) * Math.sin(ang)} L 0 0 Z`}
          fill="#E11D48"
          opacity={0.18}
        />
      )}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const pulse = Math.floor(t * 4) % 12 === i ? 1.6 : 1;
        return (
          <rect
            key={i}
            x={-4}
            y={-R + 12}
            width={8}
            height={18 * pulse}
            rx={4}
            fill={th.ink}
            transform={`rotate(${(a * 180) / Math.PI})`}
          />
        );
      })}
      <rect x={-5} y={-80} width={10} height={86} rx={5} fill={th.ink} transform={`rotate(${t * 60})`} />
      <rect x={-3} y={-110} width={6} height={118} rx={3} fill={th.accent} transform={`rotate(${t * 360})`} />
      <circle r={12} fill={th.accent} />
      <rect x={-22} y={-R - 48} width={44} height={26} rx={8} fill={th.ink} />
    </g>
  );
};

const Bank: React.FC<P> = ({ t, th }) => {
  const cols = [0, 1, 2, 3];
  const wave = (x: number) => Math.sin(t * 6 + x * 0.12) * 6;
  return (
    <g>
      {/* bayrak */}
      <line x1={200} y1={40} x2={200} y2={110} stroke={th.ink} strokeWidth={5} />
      <path
        d={`M 200 42 Q 225 ${42 + wave(1)} 250 ${46 + wave(2)} L 250 ${76 + wave(2)} Q 225 ${72 + wave(1)} 200 72 Z`}
        fill="#E11D48"
      />
      <path d="M 80 160 L 200 100 L 320 160 Z" fill={th.ink} transform={`translate(0 ${(1 - ease(t * 2.5)) * -60})`} />
      <rect x={80} y={160} width={240} height={18} fill={th.ink} />
      {cols.map((i) => {
        const p = ease(t * 3 - i * 0.25);
        return <rect key={i} x={100 + i * 56} y={190 + (1 - p) * 140} width={30} height={130 * p} rx={4} fill={th.accent} />;
      })}
      <rect x={70} y={322} width={260} height={22} rx={4} fill={th.ink} />
      <rect x={50} y={348} width={300} height={18} rx={4} fill={th.ink} opacity={0.85} />
      <circle cx={200} cy={140} r={12} fill={th.accent2} opacity={0.6 + 0.4 * Math.sin(t * 5)} />
    </g>
  );
};

const Scale: React.FC<P> = ({ t, th }) => {
  const tilt = Math.sin(t * 2.2) * 12;
  const rad = (tilt * Math.PI) / 180;
  const lx = 200 - 120 * Math.cos(rad);
  const ly = 120 - 120 * Math.sin(rad);
  const rx = 200 + 120 * Math.cos(rad);
  const ry = 120 + 120 * Math.sin(rad);
  const pan = (x: number, y: number) => (
    <g>
      <line x1={x} y1={y} x2={x - 45} y2={y + 90} stroke={th.ink} strokeWidth={3} />
      <line x1={x} y1={y} x2={x + 45} y2={y + 90} stroke={th.ink} strokeWidth={3} />
      <path d={`M ${x - 55} ${y + 90} Q ${x} ${y + 135} ${x + 55} ${y + 90} Z`} fill={th.accent} />
    </g>
  );
  return (
    <g>
      <rect x={192} y={110} width={16} height={230} rx={6} fill={th.ink} />
      <rect x={130} y={336} width={140} height={22} rx={8} fill={th.ink} />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={th.ink} strokeWidth={12} strokeLinecap="round" />
      <circle cx={200} cy={120} r={18} fill={th.accent2} />
      {pan(lx, ly)}
      {pan(rx, ry)}
    </g>
  );
};

const Shield: React.FC<P> = ({ t, th }) => {
  const glow = 0.5 + 0.5 * Math.sin(t * 4);
  return (
    <g>
      <path
        d="M 200 40 L 320 90 L 310 220 Q 290 320 200 365 Q 110 320 90 220 L 80 90 Z"
        fill={th.accent}
        opacity={0.15 + 0.15 * glow}
        transform={`translate(200 200) scale(${1.08 + 0.04 * glow}) translate(-200 -200)`}
      />
      <path d="M 200 40 L 320 90 L 310 220 Q 290 320 200 365 Q 110 320 90 220 L 80 90 Z" fill={th.accent} />
      <path d="M 200 62 L 300 103 L 292 218 Q 275 300 200 340 Z" fill="#ffffff" opacity={0.18} />
      <path
        d="M 140 205 L 185 250 L 265 160"
        fill="none"
        stroke="#fff"
        strokeWidth={26}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={dash(220, t * 1.6 - 0.2)}
      />
      <rect x={-60 + ((t * 160) % 520)} y={30} width={30} height={350} fill="#fff" opacity={0.18} transform="skewX(-20)" />
    </g>
  );
};

const Card: React.FC<P> = ({ t, th }) => {
  const rot = Math.sin(t * 1.6) * 14;
  const shine = ((t * 0.8) % 1.3) * 420 - 60;
  return (
    <g transform={`rotate(${rot - 8} 200 200)`}>
      <rect x={60} y={110} width={290} height={180} rx={22} fill={th.ink} />
      <rect x={60} y={150} width={290} height={34} fill={th.accent} opacity={0.9} />
      <rect x={90} y={200} width={46} height={36} rx={7} fill={th.accent2} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={160 + i * 44} y={250} width={34} height={10} rx={5} fill="#fff" opacity={clamp01(t * 3 - i * 0.3)} />
      ))}
      <circle cx={300} cy={220} r={20} fill="#E11D48" opacity={0.85} />
      <circle cx={322} cy={220} r={20} fill={th.accent2} opacity={0.85} />
      <rect x={shine} y={100} width={40} height={200} fill="#fff" opacity={0.15} transform="skewX(-25)" />
    </g>
  );
};

const House: React.FC<P> = ({ t, th }) => {
  const light = Math.sin(t * 3) > 0;
  return (
    <g>
      <path d="M 70 190 L 200 80 L 330 190" fill="none" stroke={th.ink} strokeWidth={18} strokeLinejoin="round" strokeLinecap="round" style={dash(370, t * 2)} />
      <rect x={100} y={180} width={200} height={170} rx={8} fill={th.soft} stroke={th.ink} strokeWidth={10} style={dash(760, t * 1.6 - 0.2)} />
      <rect x={180} y={260} width={44} height={90} rx={6} fill={th.accent} opacity={ease(t * 2 - 0.8)} />
      <rect x={124} y={210} width={40} height={40} rx={5} fill={light ? th.accent2 : "#fff"} stroke={th.ink} strokeWidth={5} />
      <rect x={240} y={210} width={40} height={40} rx={5} fill={!light ? th.accent2 : "#fff"} stroke={th.ink} strokeWidth={5} />
      <rect x={270} y={100} width={26} height={60} fill={th.ink} />
      {[0, 1, 2].map((i) => {
        const ph = (t * 0.7 + i / 3) % 1;
        return <circle key={i} cx={283 + Math.sin(ph * 6) * 8} cy={92 - ph * 70} r={8 + ph * 10} fill={th.muted} opacity={0.4 * (1 - ph)} />;
      })}
    </g>
  );
};

const Warning: React.FC<P> = ({ t, th }) => {
  const shake = Math.sin(t * 30) * 4 * (0.5 + 0.5 * Math.sin(t * 3));
  const flash = 0.6 + 0.4 * Math.abs(Math.sin(t * 5));
  return (
    <g transform={`rotate(${shake} 200 220)`}>
      <path d="M 200 50 L 360 330 L 40 330 Z" fill="#E11D48" opacity={flash * 0.25} transform="translate(200 210) scale(1.12) translate(-200 -210)" />
      <path d="M 200 60 L 350 320 L 50 320 Z" fill="#E11D48" stroke="#E11D48" strokeWidth={24} strokeLinejoin="round" />
      <rect x={188} y={140} width={24} height={110} rx={12} fill="#fff" />
      <circle cx={200} cy={282} r={15} fill="#fff" />
    </g>
  );
};

const Hospital: React.FC<P> = ({ t, th }) => {
  const beat = Math.pow(Math.max(0, Math.sin(t * 7)), 8);
  const off = (t * 220) % 400;
  const line = "M 0 300 L 120 300 L 140 260 L 160 340 L 180 230 L 200 300 L 400 300";
  return (
    <g>
      <g transform={`translate(200 160) scale(${1 + beat * 0.1}) translate(-200 -160)`}>
        <rect x={150} y={60} width={100} height={200} rx={18} fill="#E11D48" />
        <rect x={100} y={110} width={200} height={100} rx={18} fill="#E11D48" />
      </g>
      <g clipPath="url(#hclip)">
        <path d={line} fill="none" stroke={th.accent} strokeWidth={8} strokeLinejoin="round" transform={`translate(${off - 400} 0)`} />
        <path d={line} fill="none" stroke={th.accent} strokeWidth={8} strokeLinejoin="round" transform={`translate(${off} 0)`} />
      </g>
      <defs>
        <clipPath id="hclip">
          <rect x={20} y={220} width={360} height={140} />
        </clipPath>
      </defs>
    </g>
  );
};

const Doc: React.FC<P> = ({ t, th }) => {
  const stamp = ease(t * 2.5 - 1.2);
  return (
    <g>
      <g transform={`rotate(${Math.sin(t * 1.5) * 3} 200 200)`}>
        <rect x={95} y={40} width={210} height={290} rx={16} fill="#fff" stroke={th.ink} strokeWidth={8} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={125} y={80 + i * 34} width={(i % 3 === 2 ? 90 : 150) * ease(t * 3 - i * 0.25)} height={12} rx={6} fill={i === 0 ? th.accent : th.muted} opacity={i === 0 ? 1 : 0.45} />
        ))}
      </g>
      <g transform={`translate(285 300) scale(${2 - stamp}) rotate(-12)`} opacity={stamp}>
        <circle r={56} fill={th.accent} />
        <path d="M -24 0 L -6 18 L 26 -16" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
};

const Comment: React.FC<P> = ({ t, th }) => (
  <g>
    <path d="M 70 80 H 330 A 30 30 0 0 1 360 110 V 250 A 30 30 0 0 1 330 280 H 170 L 110 330 V 280 H 70 A 30 30 0 0 1 40 250 V 110 A 30 30 0 0 1 70 80 Z" fill={th.accent} />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={150 + i * 50} cy={180} r={16} fill="#fff" transform={`translate(0 ${Math.sin(t * 8 - i) * 10})`} />
    ))}
  </g>
);

export const ICONS: Record<IconName, React.FC<P>> = {
  phone: Phone,
  coins: Coins,
  clock: Clock,
  bank: Bank,
  scale: Scale,
  shield: Shield,
  card: Card,
  house: House,
  warning: Warning,
  hospital: Hospital,
  comment: Comment,
  doc: Doc,
};
