import { describe, expect, it } from "vitest";
import {
  createInitialEditorState,
  editorReducer,
  MAX_ZOOM,
  MIN_ZOOM,
} from "@/state/editorReducer";

describe("editorReducer", () => {
  it("updates fields and toggles mirror, flipV, bold, and italic", () => {
    let state = createInitialEditorState(400);
    state = editorReducer(state, {
      type: "SET_FIELD",
      field: "shape",
      value: "shield",
    });
    state = editorReducer(state, { type: "TOGGLE_MIRROR" });
    state = editorReducer(state, { type: "TOGGLE_FLIP_V" });
    state = editorReducer(state, { type: "TOGGLE_BOLD" });
    state = editorReducer(state, { type: "TOGGLE_ITALIC" });

    expect(state.shape).toBe("shield");
    expect(state.isMirrored).toBe(true);
    expect(state.isFlippedV).toBe(true);
    expect(state.isBold).toBe(false);
    expect(state.isItalic).toBe(true);
  });

  it("handles ZOOM_AT_POINT, ZOOM_BY, and ROTATE_BY with proper bounds", () => {
    let state = createInitialEditorState(400);
    // Zooming in 2x at cursor (50, -50) shifts position away from cursor to keep point fixed
    state = editorReducer(state, {
      type: "ZOOM_AT_POINT",
      nextZoom: 2,
      cursorOffsetX: 50,
      cursorOffsetY: -50,
    });
    expect(state.zoom).toBe(2);
    expect(state.position).toEqual({ x: -50, y: 50 });

    state = editorReducer(state, { type: "ZOOM_BY", delta: 10 });
    expect(state.zoom).toBe(MAX_ZOOM);

    state = editorReducer(state, { type: "ZOOM_BY", delta: -10 });
    expect(state.zoom).toBe(MIN_ZOOM);

    state = editorReducer(state, { type: "ROTATE_BY", delta: 90 });
    expect(state.rotation).toBe(90);
    state = editorReducer(state, { type: "ROTATE_BY", delta: 180 });
    expect(state.rotation).toBe(-90);
  });

  it("applies filter presets, fine-tune adjustments, and gradient presets", () => {
    let state = createInitialEditorState(400);
    state = editorReducer(state, {
      type: "APPLY_FILTER_PRESET",
      preset: "vivid",
    });
    expect(state.filterPreset).toBe("vivid");
    expect(state.adjustments.saturate).toBe(145);

    state = editorReducer(state, {
      type: "SET_ADJUSTMENT",
      key: "brightness",
      value: 130,
    });
    expect(state.adjustments.brightness).toBe(130);

    state = editorReducer(state, { type: "RESET_ADJUSTMENTS" });
    expect(state.filterPreset).toBe("none");
    expect(state.adjustments.brightness).toBe(100);

    state = editorReducer(state, {
      type: "APPLY_GRADIENT_PRESET",
      colors: ["#10b981", "#059669"],
      angle: 90,
    });
    expect(state.gradientAngle).toBe(90);
    expect(state.colors.map((c) => c.hex)).toEqual(["#10b981", "#059669"]);
  });

  it("adds, updates, and removes color stops by stable ID", () => {
    let state = createInitialEditorState(400);
    const initialCount = state.colors.length;
    const firstId = state.colors[0].id;

    state = editorReducer(state, { type: "ADD_COLOR", hex: "#123456" });
    expect(state.colors).toHaveLength(initialCount + 1);
    expect(state.colors.at(-1)?.hex).toBe("#123456");

    state = editorReducer(state, {
      type: "UPDATE_COLOR",
      id: firstId,
      hex: "#abcdef",
    });
    expect(state.colors[0].hex).toBe("#abcdef");

    state = editorReducer(state, { type: "REMOVE_COLOR", id: firstId });
    expect(state.colors.find((c) => c.id === firstId)).toBeUndefined();
  });

  it("clamps PAN_BY within maxOffset and resets via AUTO_CENTER / RESET_ALL", () => {
    let state = createInitialEditorState(500);
    state = editorReducer(state, {
      type: "PAN_BY",
      dx: 1000,
      dy: -1000,
      maxOffset: 500,
    });
    expect(state.position).toEqual({ x: 500, y: -500 });

    state = editorReducer(state, { type: "ROTATE_BY", delta: 90 });
    state = editorReducer(state, { type: "AUTO_CENTER" });
    expect(state.position).toEqual({ x: 0, y: 0 });
    expect(state.zoom).toBe(1);
    expect(state.rotation).toBe(0);

    state = editorReducer(state, {
      type: "SET_FIELD",
      field: "textTop",
      value: "Hello",
    });
    state = editorReducer(state, { type: "RESET_ALL", initialSize: 500 });
    expect(state.textTop).toBe("");
    expect(state.exportSize).toBe(500);
  });
});
