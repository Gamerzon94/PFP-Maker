import { describe, expect, it } from "vitest";
import {
  createInitialEditorState,
  editorReducer,
} from "@/state/editorReducer";

describe("editorReducer", () => {
  it("updates fields and toggles mirror/bold/italic", () => {
    let state = createInitialEditorState(400);
    state = editorReducer(state, {
      type: "SET_FIELD",
      field: "shape",
      value: "star",
    });
    state = editorReducer(state, { type: "TOGGLE_MIRROR" });
    state = editorReducer(state, { type: "TOGGLE_BOLD" });
    state = editorReducer(state, { type: "TOGGLE_ITALIC" });

    expect(state.shape).toBe("star");
    expect(state.isMirrored).toBe(true);
    expect(state.isBold).toBe(false);
    expect(state.isItalic).toBe(true);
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

    state = editorReducer(state, {
      type: "SET_FIELD",
      field: "zoom",
      value: 2.5,
    });
    state = editorReducer(state, { type: "AUTO_CENTER" });
    expect(state.position).toEqual({ x: 0, y: 0 });
    expect(state.zoom).toBe(1);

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
