import { describe, expect, it } from "vitest";
import {
  createInitialEditorState,
  editorReducer,
  MAX_BADGE_OFFSET,
  MAX_BADGE_SIZE,
  MAX_BADGES,
  MAX_ZOOM,
  MIN_BADGE_OFFSET,
  MIN_BADGE_SIZE,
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

  it("manages multiple border badges with non-overlapping defaults, clamping, duplicate, reorder, and removal", () => {
    let state = createInitialEditorState(400);

    // Add two badges -> auto-placed at distinct slots (0.375 bottom-right, 0.625 bottom-left)
    state = editorReducer(state, {
      type: "ADD_BADGE",
      imageId: "img-1",
      name: "beast-ball",
    });
    state = editorReducer(state, {
      type: "ADD_BADGE",
      imageId: "img-2",
      name: "star-icon",
    });

    expect(state.badges).toHaveLength(2);
    expect(state.badges[0].progress).toBeCloseTo(0.375);
    expect(state.badges[1].progress).toBeCloseTo(0.625);
    expect(state.selectedBadgeId).toBe(state.badges[1].id);

    const firstId = state.badges[0].id;
    const secondId = state.badges[1].id;

    // Clamping & wrapping on UPDATE_BADGE
    state = editorReducer(state, {
      type: "UPDATE_BADGE",
      id: firstId,
      changes: {
        progress: 1.25,
        size: 999,
        radialOffset: -999,
        opacity: 2,
        frameStyle: "borderMatch",
      },
    });
    expect(state.badges[0].progress).toBeCloseTo(0.25);
    expect(state.badges[0].size).toBe(MAX_BADGE_SIZE);
    expect(state.badges[0].radialOffset).toBe(MIN_BADGE_OFFSET);
    expect(state.badges[0].opacity).toBe(1);
    expect(state.badges[0].frameStyle).toBe("borderMatch");

    state = editorReducer(state, {
      type: "UPDATE_BADGE",
      id: firstId,
      changes: { size: 1, radialOffset: 999 },
    });
    expect(state.badges[0].size).toBe(MIN_BADGE_SIZE);
    expect(state.badges[0].radialOffset).toBe(MAX_BADGE_OFFSET);

    // Reorder first badge up
    state = editorReducer(state, {
      type: "REORDER_BADGE",
      id: firstId,
      direction: "up",
    });
    expect(state.badges.map((b) => b.id)).toEqual([secondId, firstId]);

    // Duplicate badge
    state = editorReducer(state, { type: "DUPLICATE_BADGE", id: firstId });
    expect(state.badges).toHaveLength(3);
    expect(state.selectedBadgeId).toBe(state.badges[2].id);

    // Remove selected badge -> falls back cleanly
    const thirdId = state.badges[2].id;
    state = editorReducer(state, { type: "REMOVE_BADGE", id: thirdId });
    expect(state.badges).toHaveLength(2);
    expect(state.selectedBadgeId).toBe(firstId);

    // Enforce MAX_BADGES cap
    for (let i = 0; i < MAX_BADGES + 3; i++) {
      state = editorReducer(state, {
        type: "ADD_BADGE",
        imageId: `img-extra-${i}`,
        name: `extra-${i}`,
      });
    }
    expect(state.badges).toHaveLength(MAX_BADGES);

    state = editorReducer(state, { type: "CLEAR_BADGES" });
    expect(state.badges).toHaveLength(0);
    expect(state.selectedBadgeId).toBeNull();
  });

  it("adds emoji badges preserving compound graphemes and ignores empty input", () => {
    let state = createInitialEditorState(400);

    // Whitespace-only input is ignored
    state = editorReducer(state, { type: "ADD_EMOJI_BADGE", emoji: "   " });
    expect(state.badges).toHaveLength(0);

    // Compound emoji grapheme is kept intact and takes only the first grapheme
    state = editorReducer(state, {
      type: "ADD_EMOJI_BADGE",
      emoji: "❤️‍🔥⭐",
    });
    expect(state.badges).toHaveLength(1);
    expect(state.badges[0].kind).toBe("emoji");
    expect(state.badges[0].emoji).toBe("❤️‍🔥");
    expect(state.badges[0].frameBgColor).toBe("#0f172a");
    expect(state.selectedBadgeId).toBe(state.badges[0].id);

    // Updating frameBgColor & emoji works cleanly
    state = editorReducer(state, {
      type: "UPDATE_BADGE",
      id: state.badges[0].id,
      changes: { emoji: "👑", frameBgColor: "#1e1b4b" },
    });
    expect(state.badges[0].emoji).toBe("👑");
    expect(state.badges[0].frameBgColor).toBe("#1e1b4b");
  });
});
