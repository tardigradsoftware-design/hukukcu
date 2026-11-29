export type Word = { text: string; start: number; end: number };

export type IconName =
  | "phone"
  | "coins"
  | "clock"
  | "bank"
  | "scale"
  | "shield"
  | "card"
  | "house"
  | "warning"
  | "hospital"
  | "comment"
  | "doc";

export type Beat = {
  start: number;
  end: number;
  first: number;
  last: number;
  icon: IconName;
  keyword: string | null;
  cta: boolean;
};

export type Timeline = {
  id: string;
  kind: "kisa" | "uzun";
  duration: number;
  audio: string;
  ambience: string;
  words: Word[];
  beats: Beat[];
  phrases: { first: number; last: number; start: number; end: number }[];
  ctaWord: string | null;
  endScreenId: string | null;
};

export type VideoProps = {
  id: string;
  kind: "kisa" | "uzun";
  style: string;
  timeline?: Timeline;
};
