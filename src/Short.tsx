import React from "react";
import { Belge } from "./styles/Belge";
import { Ekran } from "./styles/Ekran";
import { Sohbet } from "./styles/Sohbet";
import { Viral } from "./styles/Viral";
import { Illustrasyon } from "./styles/Illustrasyon";
import { Kinetik } from "./styles/Kinetik";
import { Pro } from "./styles/Pro";
import type { VideoProps } from "./types";

// Stil seçici: her stil ayrı bir video dili (yerleşim, hareket, ses).
export const STYLES = {
  illustrasyon: Illustrasyon,
  kinetik: Kinetik,
  belge: Belge,
  viral: Viral,
  sohbet: Sohbet,
  ekran: Ekran,
  pro: Pro,
} as const;

export const Short: React.FC<VideoProps> = (props) => {
  const C = STYLES[props.style as keyof typeof STYLES] ?? Illustrasyon;
  return <C {...props} />;
};
