import React from "react";
import { Belge } from "./styles/Belge";
import { Illustrasyon } from "./styles/Illustrasyon";
import { Kinetik } from "./styles/Kinetik";
import type { VideoProps } from "./types";

// Stil seçici: her stil ayrı bir video dili (yerleşim, hareket, ses).
export const STYLES = { illustrasyon: Illustrasyon, kinetik: Kinetik, belge: Belge } as const;

export const Short: React.FC<VideoProps> = (props) => {
  const C = STYLES[props.style as keyof typeof STYLES] ?? Illustrasyon;
  return <C {...props} />;
};
