import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Fontlar repoda (public/fonts). Render sırasında ağ gerekmez.
const FONTS: [string, string][] = [
  ["Inter", "600"],
  ["Inter", "800"],
  ["Inter", "900"],
  ["Anton", "400"],
  ["Poppins", "600"],
  ["Poppins", "800"],
  ["IBMPlexMono", "500"],
  ["IBMPlexMono", "700"],
  ["Caveat", "700"],
  ["ArchivoBlack", "400"],
  ["JetBrainsMono", "400"],
  ["JetBrainsMono", "700"],
  ["CormorantGaramond", "700"],
];
for (const [family, weight] of FONTS) {
  loadFont({ family, weight, url: staticFile(`fonts/${family}-${weight}.ttf`), format: "truetype" });
}
// Değişken fontlar (v6 stili): Archivo genişlik 62–125 %, Geist ağırlık 100–900
loadFont({ family: "Arc", url: staticFile("fonts/ArchivoVar.ttf"), format: "truetype", weight: "100 900", stretch: "62% 125%" });
loadFont({ family: "Geist", url: staticFile("fonts/GeistVar.ttf"), format: "truetype", weight: "100 900" });
const inter = { fontFamily: "Inter" };
const anton = { fontFamily: "Anton" };
const poppins = { fontFamily: "Poppins" };

export type CaptionMode = "pill" | "block" | "underline";

export type Theme = {
  name: string;
  font: string;
  bodyFont: string;
  ink: string; // ana yazı rengi
  muted: string;
  accent: string; // vurgu rengi
  accent2: string; // ikincil vurgu
  soft: string; // açık zemin kartları
  dot: string; // arka plan nokta rengi
  highlightText: string;
  caption: CaptionMode;
  uppercase: boolean;
  captionSize: number; // 1080 genişliğe göre px
  fontWeight: number;
};

export const THEMES: Record<string, Theme> = {
  // A: Net / güven veren mavi
  net: {
    name: "A · Net",
    font: inter.fontFamily,
    bodyFont: inter.fontFamily,
    ink: "#0B1B33",
    muted: "#5B6B82",
    accent: "#2563EB",
    accent2: "#FACC15",
    soft: "#EEF3FF",
    dot: "#C9D3E3",
    highlightText: "#FFFFFF",
    caption: "pill",
    uppercase: false,
    captionSize: 104,
    fontWeight: 900,
  },
  // B: Uyarı / dikkat çekici kırmızı-siyah
  uyari: {
    name: "B · Uyarı",
    font: anton.fontFamily,
    bodyFont: inter.fontFamily,
    ink: "#111111",
    muted: "#555555",
    accent: "#E11D48",
    accent2: "#111111",
    soft: "#FFF1F3",
    dot: "#D9D9D9",
    highlightText: "#FFFFFF",
    caption: "block",
    uppercase: true,
    captionSize: 132,
    fontWeight: 400,
  },
  // C: Sakin / güven veren yeşil-teal
  sakin: {
    name: "C · Sakin",
    font: poppins.fontFamily,
    bodyFont: poppins.fontFamily,
    ink: "#0F2E2A",
    muted: "#4E6B66",
    accent: "#0D9488",
    accent2: "#F97316",
    soft: "#E7F7F4",
    dot: "#BFDCD6",
    highlightText: "#0D9488",
    caption: "underline",
    uppercase: false,
    captionSize: 100,
    fontWeight: 800,
  },
};
