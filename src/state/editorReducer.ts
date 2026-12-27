import {
  DEFAULT_ADJUSTMENTS,
  getFilterPresetAdjustments,
  type FilterPresetId,
  type ImageAdjustments,
} from "@/utils/presets";
import { splitGraphemes, wrapProgress, type Shape } from "@/utils/shapes";

export type { Shape } from "@/utils/shapes";
export type { FilterPresetId, ImageAdjustments } from "@/utils/presets";

export type BackgroundMode = "transparent" | "solid";
export type ExportFormat = "png" | "webp" | "jpeg";
export type BorderStyle =
  | "solid"
  | "soft"
  | "fade"
  | "pixel"
  | "dashed"
  | "double";
export type BorderColorMode = "gradient" | "conic" | "segments" | "stripes";
export type BadgeKind = "image" | "emoji";
export type BadgeFrameStyle = "none" | "circle" | "borderMatch";

export interface ColorStop {
  id: string;
  hex: string;
}

export interface Position {
  x: number;
  y: number;
}

export interface BorderBadge {
  id: string;
  kind: BadgeKind;
  imageId?: string;
  emoji?: string;
  name: string;
  progress: number;
  radialOffset: number;
  size: number;
  rotation: number;
  followBorderAngle: boolean;
  opacity: number;
  shadow: boolean;
  frameStyle: BadgeFrameStyle;
  frameColor: string;
  frameBgColor: string;
  frameWidth: number;
}

export interface EditorState {
  shape: Shape;
  colors: ColorStop[];
  exportSize: number;
  exportFormat: ExportFormat;
  borderStyle: BorderStyle;
  borderColorMode: BorderColorMode;
  borderPatternRepeat: number;
  borderWidth: number;
  borderGlowIntensity: number;
  borderOpacity: number;
  gradientAngle: number;
  filterPreset: FilterPresetId;
  adjustments: ImageAdjustments;
  zoom: number;
  rotation: number;
  position: Position;
  isMirrored: boolean;
  isFlippedV: boolean;
  backgroundMode: BackgroundMode;
  backgroundColor: string;
  textTop: string;
  textBottom: string;
  fontSize: number;
  fontFamily: string;
  textColor: string;
  textOutlineColor: string;
  textOutlineWidth: number;
  textOpacity: number;
  isBold: boolean;
  isItalic: boolean;
  badges: BorderBadge[];
  selectedBadgeId: string | null;
}

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 4;
export const MIN_BORDER_REPEAT = 1;
export const MAX_BORDER_REPEAT = 6;
export const MAX_BADGES = 10;
export const MIN_BADGE_SIZE = 8;
export const MAX_BADGE_SIZE = 45;
export const MIN_BADGE_OFFSET = -130;
export const MAX_BADGE_OFFSET = 130;

const DEFAULT_BADGE_SLOTS = [
  0.375, 0.625, 0.125, 0.875, 0.5, 0, 0.25, 0.75,
] as const;

let fallbackColorCounter = 0;

export function createColorId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  fallbackColorCounter += 1;
  return `color-${fallbackColorCounter}`;
}

export function createBadgeId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  fallbackColorCounter += 1;
  return `badge-${fallbackColorCounter}`;
}

function circularProgressDistance(a: number, b: number): number {
  const diff = Math.abs(wrapProgress(a) - wrapProgress(b));
  return Math.min(diff, 1 - diff);
}

function pickNextBadgeProgress(existing: readonly BorderBadge[]): number {
  for (const slot of DEFAULT_BADGE_SLOTS) {
    const occupied = existing.some(
      (b) => circularProgressDistance(b.progress, slot) < 0.04
    );
    if (!occupied) return slot;
  }
  return wrapProgress(0.375 + existing.length * 0.1);
}

export function createDefaultColors(): ColorStop[] {
  return [
    { id: createColorId(), hex: "#6366f1" },
    { id: createColorId(), hex: "#a855f7" },
    { id: createColorId(), hex: "#ec4899" },
  ];
}

export function createInitialEditorState(initialSize = 400): EditorState {
  return {
    shape: "circle",
    colors: createDefaultColors(),
    exportSize: initialSize,
    exportFormat: "png",
    borderStyle: "solid",
    borderColorMode: "gradient",
    borderPatternRepeat: 1,
    borderWidth: 40,
    borderGlowIntensity: 50,
    borderOpacity: 1,
    gradientAngle: 45,
    filterPreset: "none",
    adjustments: { ...DEFAULT_ADJUSTMENTS },
    zoom: 1,
    rotation: 0,
    position: { x: 0, y: 0 },
    isMirrored: false,
    isFlippedV: false,
    backgroundMode: "transparent",
    backgroundColor: "#0f172a",
    textTop: "",
    textBottom: "",
    fontSize: 24,
    fontFamily: "Arial",
    textColor: "#ffffff",
    textOutlineColor: "#000000",
    textOutlineWidth: 0,
    textOpacity: 1,
    isBold: true,
    isItalic: false,
    badges: [],
    selectedBadgeId: null,
  };
}

export type EditorAction =
  | {
      [K in keyof EditorState]: {
        type: "SET_FIELD";
        field: K;
        value: EditorState[K];
      };
    }[keyof EditorState]
  | { type: "SET_POSITION"; x?: number; y?: number }
  | { type: "PAN_BY"; dx: number; dy: number; maxOffset: number }
  | {
      type: "ZOOM_AT_POINT";
      nextZoom: number;
      cursorOffsetX: number;
      cursorOffsetY: number;
    }
  | { type: "ZOOM_BY"; delta: number }
  | { type: "ROTATE_BY"; delta: number }
  | { type: "APPLY_FILTER_PRESET"; preset: FilterPresetId }
  | {
      type: "SET_ADJUSTMENT";
      key: keyof ImageAdjustments;
      value: number;
    }
  | { type: "RESET_ADJUSTMENTS" }
  | { type: "APPLY_GRADIENT_PRESET"; colors: string[]; angle: number }
  | { type: "UPDATE_COLOR"; id: string; hex: string }
  | { type: "ADD_COLOR"; hex?: string }
  | { type: "REMOVE_COLOR"; id: string }
  | { type: "TOGGLE_MIRROR" }
  | { type: "TOGGLE_FLIP_V" }
  | { type: "TOGGLE_BOLD" }
  | { type: "TOGGLE_ITALIC" }
  | { type: "ADD_BADGE"; imageId: string; name: string; progress?: number }
  | { type: "ADD_EMOJI_BADGE"; emoji: string; progress?: number }
  | {
      type: "UPDATE_BADGE";
      id: string;
      changes: Partial<Omit<BorderBadge, "id" | "kind" | "imageId">>;
    }
  | { type: "REMOVE_BADGE"; id: string }
  | { type: "DUPLICATE_BADGE"; id: string }
  | { type: "REORDER_BADGE"; id: string; direction: "up" | "down" }
  | { type: "SELECT_BADGE"; id: string | null }
  | { type: "CLEAR_BADGES" }
  | { type: "AUTO_CENTER" }
  | { type: "RESET_ALL"; initialSize: number };

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeRotation(deg: number): number {
  let normalized = ((deg + 180) % 360 + 360) % 360 - 180;
  if (normalized === -180 && deg > 0) normalized = 180;
  return Math.round(normalized);
}

export function editorReducer(
  state: EditorState,
  action: EditorAction
): EditorState {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };

    case "SET_POSITION":
      return {
        ...state,
        position: {
          x: action.x ?? state.position.x,
          y: action.y ?? state.position.y,
        },
      };

    case "PAN_BY":
      return {
        ...state,
        position: {
          x: clamp(
            Math.round(state.position.x + action.dx),
            -action.maxOffset,
            action.maxOffset
          ),
          y: clamp(
            Math.round(state.position.y + action.dy),
            -action.maxOffset,
            action.maxOffset
          ),
        },
      };

    case "ZOOM_AT_POINT": {
      const clampedZoom = Number(
        clamp(action.nextZoom, MIN_ZOOM, MAX_ZOOM).toFixed(2)
      );
      if (clampedZoom === state.zoom) return state;

      const scaleRatio = clampedZoom / state.zoom;
      const maxOffset = Math.round(state.exportSize * Math.max(1, clampedZoom));
      const nextX =
        action.cursorOffsetX -
        (action.cursorOffsetX - state.position.x) * scaleRatio;
      const nextY =
        action.cursorOffsetY -
        (action.cursorOffsetY - state.position.y) * scaleRatio;

      return {
        ...state,
        zoom: clampedZoom,
        position: {
          x: clamp(Math.round(nextX), -maxOffset, maxOffset),
          y: clamp(Math.round(nextY), -maxOffset, maxOffset),
        },
      };
    }

    case "ZOOM_BY": {
      const nextZoom = Number(
        clamp(state.zoom + action.delta, MIN_ZOOM, MAX_ZOOM).toFixed(2)
      );
      return nextZoom === state.zoom ? state : { ...state, zoom: nextZoom };
    }

    case "ROTATE_BY":
      return {
        ...state,
        rotation: normalizeRotation(state.rotation + action.delta),
      };

    case "APPLY_FILTER_PRESET":
      return {
        ...state,
        filterPreset: action.preset,
        adjustments: getFilterPresetAdjustments(action.preset),
      };

    case "SET_ADJUSTMENT":
      return {
        ...state,
        adjustments: {
          ...state.adjustments,
          [action.key]: action.value,
        },
      };

    case "RESET_ADJUSTMENTS":
      return {
        ...state,
        filterPreset: "none",
        adjustments: { ...DEFAULT_ADJUSTMENTS },
      };

    case "APPLY_GRADIENT_PRESET":
      return {
        ...state,
        gradientAngle: action.angle,
        colors: action.colors.map((hex) => ({ id: createColorId(), hex })),
      };

    case "UPDATE_COLOR":
      return {
        ...state,
        colors: state.colors.map((stop) =>
          stop.id === action.id ? { ...stop, hex: action.hex } : stop
        ),
      };

    case "ADD_COLOR":
      return {
        ...state,
        colors: [
          ...state.colors,
          { id: createColorId(), hex: action.hex ?? "#ffffff" },
        ],
      };

    case "REMOVE_COLOR":
      return {
        ...state,
        colors: state.colors.filter((stop) => stop.id !== action.id),
      };

    case "TOGGLE_MIRROR":
      return { ...state, isMirrored: !state.isMirrored };

    case "TOGGLE_FLIP_V":
      return { ...state, isFlippedV: !state.isFlippedV };

    case "TOGGLE_BOLD":
      return { ...state, isBold: !state.isBold };

    case "TOGGLE_ITALIC":
      return { ...state, isItalic: !state.isItalic };

    case "ADD_BADGE": {
      if (state.badges.length >= MAX_BADGES) return state;
      const newBadge: BorderBadge = {
        id: createBadgeId(),
        kind: "image",
        imageId: action.imageId,
        name: action.name,
        progress:
          action.progress !== undefined
            ? wrapProgress(action.progress)
            : pickNextBadgeProgress(state.badges),
        radialOffset: 0,
        size: 24,
        rotation: 0,
        followBorderAngle: false,
        opacity: 1,
        shadow: true,
        frameStyle: "none",
        frameColor: "#ffffff",
        frameBgColor: "#0f172a",
        frameWidth: 3,
      };
      return {
        ...state,
        badges: [...state.badges, newBadge],
        selectedBadgeId: newBadge.id,
      };
    }

    case "ADD_EMOJI_BADGE": {
      if (state.badges.length >= MAX_BADGES) return state;
      const grapheme = splitGraphemes(action.emoji.trim())[0];
      if (!grapheme) return state;
      const newBadge: BorderBadge = {
        id: createBadgeId(),
        kind: "emoji",
        emoji: grapheme,
        name: grapheme,
        progress:
          action.progress !== undefined
            ? wrapProgress(action.progress)
            : pickNextBadgeProgress(state.badges),
        radialOffset: 0,
        size: 22,
        rotation: 0,
        followBorderAngle: false,
        opacity: 1,
        shadow: true,
        frameStyle: "none",
        frameColor: "#ffffff",
        frameBgColor: "#0f172a",
        frameWidth: 3,
      };
      return {
        ...state,
        badges: [...state.badges, newBadge],
        selectedBadgeId: newBadge.id,
      };
    }

    case "UPDATE_BADGE": {
      let changed = false;
      const nextBadges = state.badges.map((badge) => {
        if (badge.id !== action.id) return badge;
        changed = true;
        const next: BorderBadge = { ...badge, ...action.changes };
        if (action.changes.emoji !== undefined) {
          const grapheme = splitGraphemes(action.changes.emoji.trim())[0];
          if (grapheme) {
            next.emoji = grapheme;
            next.name = grapheme;
          } else {
            next.emoji = badge.emoji;
          }
        }
        if (action.changes.progress !== undefined) {
          next.progress = wrapProgress(action.changes.progress);
        }
        if (action.changes.radialOffset !== undefined) {
          next.radialOffset = clamp(
            action.changes.radialOffset,
            MIN_BADGE_OFFSET,
            MAX_BADGE_OFFSET
          );
        }
        if (action.changes.size !== undefined) {
          next.size = clamp(action.changes.size, MIN_BADGE_SIZE, MAX_BADGE_SIZE);
        }
        if (action.changes.rotation !== undefined) {
          next.rotation = normalizeRotation(action.changes.rotation);
        }
        if (action.changes.opacity !== undefined) {
          next.opacity = clamp(action.changes.opacity, 0, 1);
        }
        if (action.changes.frameWidth !== undefined) {
          next.frameWidth = clamp(action.changes.frameWidth, 0, 12);
        }
        return next;
      });
      return changed ? { ...state, badges: nextBadges } : state;
    }

    case "REMOVE_BADGE": {
      const idx = state.badges.findIndex((b) => b.id === action.id);
      if (idx === -1) return state;
      const nextBadges = state.badges.filter((b) => b.id !== action.id);
      let nextSelected = state.selectedBadgeId;
      if (state.selectedBadgeId === action.id) {
        const fallback = nextBadges[Math.min(idx, nextBadges.length - 1)];
        nextSelected = fallback ? fallback.id : null;
      }
      return {
        ...state,
        badges: nextBadges,
        selectedBadgeId: nextSelected,
      };
    }

    case "DUPLICATE_BADGE": {
      if (state.badges.length >= MAX_BADGES) return state;
      const source = state.badges.find((b) => b.id === action.id);
      if (!source) return state;
      const clone: BorderBadge = {
        ...source,
        id: createBadgeId(),
        progress: wrapProgress(source.progress + 0.08),
      };
      return {
        ...state,
        badges: [...state.badges, clone],
        selectedBadgeId: clone.id,
      };
    }

    case "REORDER_BADGE": {
      const idx = state.badges.findIndex((b) => b.id === action.id);
      if (idx === -1) return state;
      const targetIdx = action.direction === "up" ? idx + 1 : idx - 1;
      if (targetIdx < 0 || targetIdx >= state.badges.length) return state;
      const nextBadges = [...state.badges];
      const [moved] = nextBadges.splice(idx, 1);
      nextBadges.splice(targetIdx, 0, moved);
      return { ...state, badges: nextBadges };
    }

    case "SELECT_BADGE": {
      if (action.id === state.selectedBadgeId) return state;
      if (
        action.id !== null &&
        !state.badges.some((b) => b.id === action.id)
      ) {
        return state;
      }
      return { ...state, selectedBadgeId: action.id };
    }

    case "CLEAR_BADGES":
      if (state.badges.length === 0) return state;
      return { ...state, badges: [], selectedBadgeId: null };

    case "AUTO_CENTER":
      return {
        ...state,
        position: { x: 0, y: 0 },
        zoom: 1,
        rotation: 0,
      };

    case "RESET_ALL":
      return createInitialEditorState(action.initialSize);
  }
}
