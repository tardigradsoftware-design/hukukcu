import React from "react";
import { Belge } from "./styles/Belge";
import { Dosya } from "./styles/Dosya";
import { Haber } from "./styles/Haber";
import { Kanun } from "./styles/Kanun";
import { Ekran } from "./styles/Ekran";
import { Sohbet } from "./styles/Sohbet";
import { Viral } from "./styles/Viral";
import { Illustrasyon } from "./styles/Illustrasyon";
import { Kinetik } from "./styles/Kinetik";
import { Pro } from "./styles/Pro";
import { Sahne } from "./styles/Sahne";
import { Zoom } from "./styles/Zoom";
import { Akis } from "./styles/Akis";
import { Bolum } from "./styles/Bolum";
import { Vitrin } from "./styles/Vitrin";
import { Aciklama } from "./styles/Aciklama";
import { Manset } from "./styles/Manset";
import { Top } from "./styles/Top";
import { Anlatim } from "./styles/Anlatim";
import { Sayfa } from "./styles/Sayfa";
import { KanitPano } from "./styles/KanitPano";
import { ButceZarf } from "./styles/ButceZarf";
import { SurecAkis } from "./styles/SurecAkis";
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
  dosya: Dosya,
  haber: Haber,
  kanun: Kanun,
  sahne: Sahne,
  zoom: Zoom,
  akis: Akis,
  bolum: Bolum,
  vitrin: Vitrin,
  aciklama: Aciklama,
  manset: Manset,
  top: Top,
  anlatim: Anlatim,
  sayfa: Sayfa,
  kanit: KanitPano,
  butce: ButceZarf,
  surec: SurecAkis,
} as const;

export const Short: React.FC<VideoProps> = (props) => {
  const C = STYLES[props.style as keyof typeof STYLES] ?? Illustrasyon;
  return <C {...props} />;
};
