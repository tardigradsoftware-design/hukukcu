import React from "react";

// Tabler ikonlarını (MIT) profesyonel biçimde canlandırır:
// 1) çizgiler sırayla çizilir, 2) iki tonlu dolgu belirir,
// 3) ikonun anlamına göre davranış: ampul yanar, zil sallanır,
//    kilit kapanır, saat işler, uyarı titrer, para parlar...

export type IconNode = [string, Record<string, string>];
export type IconData = { outline: IconNode[]; filled: IconNode[] | null };

const cl = (x: number) => Math.max(0, Math.min(1, x));
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 3);

export type Behavior = "glow" | "tick" | "flip" | "spin" | "swing" | "alarm" | "beat" | "lock" | "coin" | "rise" | "slide" | "scan" | "read" | "blink" | "float";

export const behaviorOf = (name: string): Behavior => {
  if (/bulb|sun|sparkles|star|flame|bolt|rocket/.test(name)) return "glow";
  if (/hourglass/.test(name)) return "flip";
  if (/clock|stopwatch|calendar-time/.test(name)) return "tick";
  if (/refresh|rotate|settings|loader|arrow-back-up/.test(name)) return "spin";
  if (/bell|alarm/.test(name)) return "swing";
  if (/alert|urgent|^ban$|^x$|circle-x|octagon|-off$|-x$|mask|spy/.test(name)) return "alarm";
  if (/heart/.test(name)) return "beat";
  if (/lock|shield|key/.test(name)) return "lock";
  if (/coin|cash|currency|wallet|money|pig|dollar|businessplan|gift/.test(name)) return "coin";
  if (/building|home|school|hospital|store|factory/.test(name)) return "rise";
  if (/send|arrow|transfer|trending|truck|car|plane|road/.test(name)) return "slide";
  if (/search|zoom/.test(name)) return "scan";
  if (/file|receipt|notes|clipboard|checklist|signature|writing|forms|license|book|certificate|report/.test(name)) return "read";
  if (/eye/.test(name)) return "blink";
  return "float";
};

const Nodes: React.FC<{ nodes: IconNode[]; t: number; draw: boolean; color: string; width: number; fill?: string }> = ({ nodes, t, draw, color, width, fill }) => (
  <>
    {nodes.map(([tag, attrs], i) => {
      const p = draw ? eo((t - i * 0.07) / 0.45) : 1;
      const props: Record<string, unknown> = { ...attrs, key: i };
      if (fill) {
        props.fill = fill;
        props.stroke = "none";
      } else {
        props.fill = "none";
        props.stroke = color;
        props.strokeWidth = width;
        props.strokeLinecap = "round";
        props.strokeLinejoin = "round";
        if (draw) {
          props.pathLength = 1;
          props.strokeDasharray = 1;
          props.strokeDashoffset = 1 - p;
        }
      }
      return React.createElement(tag, props);
    })}
  </>
);

let uid = 0;

export const AnimIcon: React.FC<{
  name: string;
  data?: IconData;
  t: number;
  size: number;
  color?: string;
  accent?: string;
  behavior?: Behavior;
  stroke?: number;
}> = ({ name, data, t, size, color = "#0E1A2B", accent = "#2F6BFF", behavior, stroke = 1.6 }) => {
  const gid = React.useMemo(() => `ai-glow-${uid++}`, []);
  if (!data) return null;
  const b = behavior ?? behaviorOf(name);
  const on = cl((t - 0.55) / 0.3); // çizim bittikten sonra davranış
  const gold = "#F5B300";
  const red = "#E5243B";
  let strokeCol = color;
  let tf = "";
  let fillColor = accent;
  let fillOp = 0.16 * eo((t - 0.4) / 0.4);
  const extra: React.ReactNode[] = [];
  const entry = eo(t / 0.35);

  switch (b) {
    case "glow": {
      fillColor = gold;
      const flick = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7);
      fillOp = 0.9 * on * flick;
      extra.push(<circle key="g" cx={12} cy={10} r={11 * (0.8 + 0.2 * on)} fill={`url(#${gid})`} opacity={on * flick} />);
      if (on > 0)
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const r1 = 12.5 + Math.sin(t * 6 + k) * 0.6;
          extra.push(<line key={`r${k}`} x1={12 + Math.cos(a) * r1} y1={10 + Math.sin(a) * r1} x2={12 + Math.cos(a) * (r1 + 2.2)} y2={10 + Math.sin(a) * (r1 + 2.2)} stroke={gold} strokeWidth={0.9} strokeLinecap="round" opacity={on * 0.9} />);
        }
      break;
    }
    case "tick": {
      const a = (t * 240 * Math.PI) / 180;
      extra.push(<line key="h" x1={12} y1={13} x2={12 + Math.sin(a) * 5} y2={13 - Math.cos(a) * 5} stroke={red} strokeWidth={1.3} strokeLinecap="round" opacity={on} />);
      tf = `rotate(${Math.sin(t * 20) * 2 * on} 12 12)`;
      break;
    }
    case "flip": {
      const cyc = (t - 0.6) / 1.6;
      const k = cyc > 0 ? cyc - Math.floor(cyc) : 0;
      const rot = cyc > 0 ? Math.floor(cyc) * 180 + eo(k / 0.25) * 180 : 0;
      tf = `rotate(${rot} 12 12)`;
      fillColor = gold;
      fillOp = 0.5 * on;
      break;
    }
    case "spin":
      tf = `rotate(${on * t * 120} 12 12)`;
      break;
    case "swing":
      tf = `rotate(${Math.sin(t * 9) * 14 * on * Math.max(0.3, 1 - (t - 0.6) * 0.3)} 12 3)`;
      fillColor = gold;
      fillOp = 0.4 * on;
      break;
    case "alarm": {
      strokeCol = red;
      fillColor = red;
      fillOp = 0.15 * on;
      tf = `translate(${Math.sin(t * 40) * 0.5 * on * Math.max(0, 1 - (t - 0.6))} 0)`;
      const r = ((t * 1.2) % 1) * 6;
      extra.push(<circle key="p" cx={12} cy={12} r={10 + r} fill="none" stroke={red} strokeWidth={0.6} opacity={on * (1 - r / 6)} />);
      break;
    }
    case "beat": {
      const beat = Math.pow(Math.max(0, Math.sin(t * 7)), 12);
      tf = `translate(12 12) scale(${1 + beat * 0.12 * on}) translate(-12 -12)`;
      fillColor = red;
      fillOp = 0.6 * on;
      break;
    }
    case "lock": {
      const snap = eo((t - 0.7) / 0.15);
      tf = `translate(0 ${(1 - snap) * -0.8 * on})`;
      fillColor = "#12B76A";
      fillOp = 0.35 * snap;
      if (t > 0.85) {
        const r = ((t - 0.85) * 1.4) % 1;
        extra.push(<circle key="s" cx={12} cy={12} r={10 + r * 5} fill="none" stroke="#12B76A" strokeWidth={0.7} opacity={1 - r} />);
      }
      break;
    }
    case "coin": {
      fillColor = gold;
      fillOp = 0.55 * on;
      tf = `translate(0 ${Math.sin(t * 3) * 0.5})`;
      for (let k = 0; k < 4; k++) {
        const ph = (t * 0.9 + k / 4) % 1;
        extra.push(<path key={`s${k}`} d={`M ${4 + k * 5.5} ${3 - ph * 2} l0.6 1.4 1.4 0.6 -1.4 0.6 -0.6 1.4 -0.6 -1.4 -1.4 -0.6 1.4 -0.6z`} fill={gold} opacity={on * Math.sin(ph * Math.PI)} />);
      }
      break;
    }
    case "rise":
      tf = `translate(0 ${(1 - entry) * 4}) translate(12 22) scale(1 ${0.6 + 0.4 * entry}) translate(-12 -22)`;
      fillOp = 0.2 * on;
      break;
    case "slide":
      tf = `translate(${Math.sin(t * 3) * 1.2 * on} 0)`;
      for (let k = 0; k < 3; k++) {
        const ph = (t * 1.5 + k / 3) % 1;
        extra.push(<line key={`l${k}`} x1={-2 - ph * 3} y1={8 + k * 4} x2={1 - ph * 3} y2={8 + k * 4} stroke={accent} strokeWidth={0.8} strokeLinecap="round" opacity={on * (1 - ph)} />);
      }
      break;
    case "scan":
      tf = `translate(${Math.sin(t * 2.4) * 1.6 * on} ${Math.cos(t * 1.8) * 1.2 * on})`;
      break;
    case "read": {
      const y = 4 + ((t * 0.8) % 1) * 16;
      extra.push(<rect key="sc" x={4} y={y} width={16} height={1.4} rx={0.7} fill={accent} opacity={0.35 * on} />);
      break;
    }
    case "blink": {
      const bl = Math.pow(Math.max(0, Math.sin(t * 2.2)), 30);
      tf = `translate(0 12) scale(1 ${1 - bl * 0.85}) translate(0 -12)`;
      break;
    }
    default:
      tf = `translate(0 ${Math.sin(t * 2.2) * 0.5})`;
  }

  return (
    <svg viewBox="-4 -4 32 32" width={size} height={size} style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id={gid}>
          <stop offset="0%" stopColor={gold} stopOpacity={0.55} />
          <stop offset="100%" stopColor={gold} stopOpacity={0} />
        </radialGradient>
      </defs>
      {extra}
      <g transform={tf}>
        {data.filled && (
          <g opacity={fillOp}>
            <Nodes nodes={data.filled} t={t} draw={false} color={strokeCol} width={0} fill={fillColor} />
          </g>
        )}
        <Nodes nodes={data.outline} t={t} draw color={strokeCol} width={stroke} />
      </g>
    </svg>
  );
};
