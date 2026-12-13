export type Shape =
  | "circle"
  | "square"
  | "triangle"
  | "triangleInverted"
  | "pentagon"
  | "hexagon"
  | "star";

export type Filter =
  | "none"
  | "grayscale(100%)"
  | "sepia(100%)"
  | "invert(100%)"
  | "blur(5px)"
  | "contrast(150%)";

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
  borderWidth: number;
  borderOpacity: number;
  gradientAngle: number;
  filter: Filter;
  zoom: number;
  position: Position;
  isMirrored: boolean;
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
    borderWidth: 40,
    borderOpacity: 1,
    gradientAngle: 45,
    filter: "none",
    zoom: 1,
    position: { x: 0, y: 0 },
    isMirrored: false,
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
  | { type: "UPDATE_COLOR"; id: string; hex: string }
  | { type: "ADD_COLOR"; hex?: string }
  | { type: "REMOVE_COLOR"; id: string }
  | { type: "TOGGLE_MIRROR" }
  | { type: "TOGGLE_BOLD" }
  | { type: "TOGGLE_ITALIC" }
  | { type: "AUTO_CENTER" }
  | { type: "RESET_ALL"; initialSize: number };

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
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

    case "TOGGLE_BOLD":
      return { ...state, isBold: !state.isBold };

    case "TOGGLE_ITALIC":
      return { ...state, isItalic: !state.isItalic };

    case "AUTO_CENTER":
      return { ...state, position: { x: 0, y: 0 }, zoom: 1 };

    case "RESET_ALL":
      return createInitialEditorState(action.initialSize);
  }
}
