import {
  createInitialEditorState,
  editorReducer,
  type EditorAction,
  type EditorState,
} from "./editorReducer";

export const MAX_HISTORY_LENGTH = 50;

export interface HistoryState {
  past: EditorState[];
  present: EditorState;
  future: EditorState[];
  lastCoalesceKey: string | null;
}

export type HistoryAction =
  | { type: "UNDO" }
  | { type: "REDO" }
  | { type: "EDITOR"; action: EditorAction; coalesceKey?: string };

export function createInitialHistoryState(initialSize = 400): HistoryState {
  return {
    past: [],
    present: createInitialEditorState(initialSize),
    future: [],
    lastCoalesceKey: null,
  };
}

function deriveCoalesceKey(action: EditorAction): string | null {
  switch (action.type) {
    case "PAN_BY":
      return "pan";
    case "ZOOM_AT_POINT":
      return "wheel-zoom";
    case "SET_POSITION":
      return "slider-position";
    case "SET_ADJUSTMENT":
      return `adj-${action.key}`;
    case "SET_FIELD":
      if (
        action.field === "zoom" ||
        action.field === "rotation" ||
        action.field === "borderWidth" ||
        action.field === "borderGlowIntensity" ||
        action.field === "borderPatternRepeat" ||
        action.field === "borderOpacity" ||
        action.field === "gradientAngle" ||
        action.field === "fontSize" ||
        action.field === "textOpacity" ||
        action.field === "textOutlineWidth" ||
        action.field === "textColor" ||
        action.field === "textOutlineColor" ||
        action.field === "backgroundColor"
      ) {
        return `field-${action.field}`;
      }
      return null;
    case "UPDATE_COLOR":
      return `color-${action.id}`;
    case "UPDATE_BADGE": {
      const keys = Object.keys(action.changes).sort();
      const continuousFields = new Set([
        "progress",
        "radialOffset",
        "size",
        "rotation",
        "opacity",
        "frameWidth",
        "frameColor",
        "frameBgColor",
      ]);
      if (keys.length > 0 && keys.every((k) => continuousFields.has(k))) {
        return `badge-${action.id}-${keys.join(",")}`;
      }
      return null;
    }
    default:
      return null;
  }
}

export function historyReducer(
  state: HistoryState,
  action: HistoryAction
): HistoryState {
  if (action.type === "UNDO") {
    if (state.past.length === 0) return state;
    const previous = state.past[state.past.length - 1];
    const nextPast = state.past.slice(0, -1);
    return {
      past: nextPast,
      present: previous,
      future: [state.present, ...state.future].slice(0, MAX_HISTORY_LENGTH),
      lastCoalesceKey: null,
    };
  }

  if (action.type === "REDO") {
    if (state.future.length === 0) return state;
    const [next, ...restFuture] = state.future;
    return {
      past: [...state.past, state.present].slice(-MAX_HISTORY_LENGTH),
      present: next,
      future: restFuture,
      lastCoalesceKey: null,
    };
  }

  const nextPresent = editorReducer(state.present, action.action);
  if (nextPresent === state.present) return state;

  // Selecting/deselecting a badge updates UI focus without polluting undo history
  if (action.action.type === "SELECT_BADGE") {
    return {
      ...state,
      present: nextPresent,
      lastCoalesceKey: null,
    };
  }

  const key = action.coalesceKey ?? deriveCoalesceKey(action.action);
  const shouldCoalesce = key !== null && key === state.lastCoalesceKey;

  if (shouldCoalesce) {
    return {
      ...state,
      present: nextPresent,
      future: [],
    };
  }

  return {
    past: [...state.past, state.present].slice(-MAX_HISTORY_LENGTH),
    present: nextPresent,
    future: [],
    lastCoalesceKey: key,
  };
}
