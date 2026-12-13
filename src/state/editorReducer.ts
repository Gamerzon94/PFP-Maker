import {
  DEFAULT_ADJUSTMENTS,
  getFilterPresetAdjustments,
  type FilterPresetId,
  type ImageAdjustments,
} from "@/utils/presets";
import type { Shape } from "@/utils/shapes";

export type { Shape } from "@/utils/shapes";
export type { FilterPresetId, ImageAdjustments } from "@/utils/presets";

export type BackgroundMode = "transparent" | "solid";
export type ExportFormat = "png" | "webp" | "jpeg";

export interface ColorStop {
  id: string;
  hex: string;
}

export interface Position {
  x: number;
  y: number;
}

export interface EditorState {
  shape: Shape;
  colors: ColorStop[];
  exportSize: number;
  exportFormat: ExportFormat;
  borderWidth: number;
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
}

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 4;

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
    borderWidth: 40,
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
