import type { ColorPaletteKey } from "@/types/database";

export interface ColorPalette {
  key: ColorPaletteKey;
  label: string;
  primary: string;
  primaryDark: string;
  accent: string;
  background: string;
  text: string;
}

export const COLOR_PALETTES: Record<ColorPaletteKey, ColorPalette> = {
  ocean: {
    key: "ocean",
    label: "Oceano",
    primary: "#0284c7",
    primaryDark: "#075985",
    accent: "#38bdf8",
    background: "#f0f9ff",
    text: "#0c4a6e",
  },
  sunset: {
    key: "sunset",
    label: "Pôr do Sol",
    primary: "#ea580c",
    primaryDark: "#9a3412",
    accent: "#fb923c",
    background: "#fff7ed",
    text: "#7c2d12",
  },
  forest: {
    key: "forest",
    label: "Floresta",
    primary: "#15803d",
    primaryDark: "#14532d",
    accent: "#4ade80",
    background: "#f0fdf4",
    text: "#14532d",
  },
  mono: {
    key: "mono",
    label: "Preto & Branco",
    primary: "#18181b",
    primaryDark: "#000000",
    accent: "#71717a",
    background: "#fafafa",
    text: "#18181b",
  },
};

export const COLOR_PALETTE_LIST = Object.values(COLOR_PALETTES);
