export interface ImageAdjustments {
  brightness: number; // 50..150, default 100
  contrast: number; // 50..200, default 100
  saturate: number; // 0..200, default 100
  blur: number; // 0..10, default 0
  grayscale: number; // 0..100, default 0
  sepia: number; // 0..100, default 0
  invert: number; // 0..100, default 0
  hueRotate: number; // -180..180, default 0
}

export const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  blur: 0,
  grayscale: 0,
  sepia: 0,
  invert: 0,
  hueRotate: 0,
};

export type FilterPresetId =
  | "none"
  | "bw"
  | "sepia"
  | "vivid"
  | "vintage"
  | "cool"
  | "warm"
  | "contrast"
  | "invert"
  | "blur";

export interface FilterPreset {
  id: FilterPresetId;
  adjustments: ImageAdjustments;
}

export const FILTER_PRESETS: readonly FilterPreset[] = [
  { id: "none", adjustments: { ...DEFAULT_ADJUSTMENTS } },
  { id: "bw", adjustments: { ...DEFAULT_ADJUSTMENTS, grayscale: 100 } },
  { id: "sepia", adjustments: { ...DEFAULT_ADJUSTMENTS, sepia: 100 } },
  {
    id: "vivid",
    adjustments: {
      ...DEFAULT_ADJUSTMENTS,
      contrast: 115,
      saturate: 145,
      brightness: 105,
    },
  },
  {
    id: "vintage",
    adjustments: {
      ...DEFAULT_ADJUSTMENTS,
      sepia: 45,
      contrast: 110,
      brightness: 95,
      saturate: 85,
    },
  },
  {
    id: "cool",
    adjustments: {
      ...DEFAULT_ADJUSTMENTS,
      hueRotate: -18,
      saturate: 115,
      brightness: 102,
    },
  },
  {
    id: "warm",
    adjustments: {
      ...DEFAULT_ADJUSTMENTS,
      sepia: 25,
      saturate: 125,
      brightness: 104,
    },
  },
  { id: "contrast", adjustments: { ...DEFAULT_ADJUSTMENTS, contrast: 150 } },
  { id: "invert", adjustments: { ...DEFAULT_ADJUSTMENTS, invert: 100 } },
  { id: "blur", adjustments: { ...DEFAULT_ADJUSTMENTS, blur: 4 } },
];

export interface GradientPreset {
  id: string;
  colors: string[];
  angle: number;
}

export const GRADIENT_PRESETS: readonly GradientPreset[] = [
  { id: "indigo_pulse", colors: ["#6366f1", "#a855f7", "#ec4899"], angle: 45 },
  { id: "sunset", colors: ["#f97316", "#ec4899", "#8b5cf6"], angle: 135 },
  { id: "cyber_neon", colors: ["#06b6d4", "#3b82f6", "#a855f7"], angle: 90 },
  { id: "ocean", colors: ["#0ea5e9", "#14b8a6", "#10b981"], angle: 45 },
  { id: "gold", colors: ["#facc15", "#f59e0b", "#b45309"], angle: 135 },
  { id: "open_to_work", colors: ["#10b981", "#059669"], angle: 90 },
  { id: "crimson", colors: ["#ef4444", "#dc2626", "#991b1b"], angle: 45 },
  { id: "monochrome", colors: ["#ffffff", "#94a3b8", "#1e293b"], angle: 135 },
];

export function buildCanvasFilter(adj: ImageAdjustments): string {
  const parts: string[] = [];
  if (adj.brightness !== 100) parts.push(`brightness(${adj.brightness}%)`);
  if (adj.contrast !== 100) parts.push(`contrast(${adj.contrast}%)`);
  if (adj.saturate !== 100) parts.push(`saturate(${adj.saturate}%)`);
  if (adj.grayscale > 0) parts.push(`grayscale(${adj.grayscale}%)`);
  if (adj.sepia > 0) parts.push(`sepia(${adj.sepia}%)`);
  if (adj.invert > 0) parts.push(`invert(${adj.invert}%)`);
  if (adj.hueRotate !== 0) parts.push(`hue-rotate(${adj.hueRotate}deg)`);
  if (adj.blur > 0) parts.push(`blur(${adj.blur}px)`);
  return parts.length > 0 ? parts.join(" ") : "none";
}

export function getFilterPresetAdjustments(
  presetId: FilterPresetId
): ImageAdjustments {
  const preset = FILTER_PRESETS.find((p) => p.id === presetId);
  return preset ? { ...preset.adjustments } : { ...DEFAULT_ADJUSTMENTS };
}
