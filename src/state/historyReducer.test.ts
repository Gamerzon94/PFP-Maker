import { describe, expect, it } from "vitest";
import {
  createInitialHistoryState,
  historyReducer,
  MAX_HISTORY_LENGTH,
} from "@/state/historyReducer";

describe("historyReducer", () => {
  it("supports UNDO and REDO across discrete edits", () => {
    let history = createInitialHistoryState(400);

    history = historyReducer(history, {
      type: "EDITOR",
      action: { type: "SET_FIELD", field: "shape", value: "heart" },
    });
    history = historyReducer(history, {
      type: "EDITOR",
      action: { type: "SET_FIELD", field: "shape", value: "shield" },
    });

    expect(history.present.shape).toBe("shield");
    expect(history.past).toHaveLength(2);

    history = historyReducer(history, { type: "UNDO" });
    expect(history.present.shape).toBe("heart");
    expect(history.future).toHaveLength(1);

    history = historyReducer(history, { type: "REDO" });
    expect(history.present.shape).toBe("shield");
    expect(history.future).toHaveLength(0);
  });

  it("coalesces continuous gestures (like PAN_BY) into a single undo entry", () => {
    let history = createInitialHistoryState(400);

    history = historyReducer(history, {
      type: "EDITOR",
      action: { type: "PAN_BY", dx: 5, dy: 5, maxOffset: 400 },
    });
    history = historyReducer(history, {
      type: "EDITOR",
      action: { type: "PAN_BY", dx: 10, dy: 10, maxOffset: 400 },
    });
    history = historyReducer(history, {
      type: "EDITOR",
      action: { type: "PAN_BY", dx: 15, dy: 15, maxOffset: 400 },
    });

    expect(history.present.position).toEqual({ x: 30, y: 30 });
    expect(history.past).toHaveLength(1);

    history = historyReducer(history, { type: "UNDO" });
    expect(history.present.position).toEqual({ x: 0, y: 0 });
  });

  it("caps history length at MAX_HISTORY_LENGTH", () => {
    let history = createInitialHistoryState(400);
    for (let i = 0; i < MAX_HISTORY_LENGTH + 15; i++) {
      history = historyReducer(history, {
        type: "EDITOR",
        action: { type: "ROTATE_BY", delta: 1 },
      });
    }
    expect(history.past.length).toBeLessThanOrEqual(MAX_HISTORY_LENGTH);
  });

  it("coalesces badge dragging without polluting undo history on badge selection", () => {
    let history = createInitialHistoryState(400);

    history = historyReducer(history, {
      type: "EDITOR",
      action: { type: "ADD_BADGE", imageId: "b-img-1", name: "badge-1" },
    });
    const badgeId = history.present.badges[0].id;

    // Continuous drag updates coalesce into a single undo entry
    history = historyReducer(history, {
      type: "EDITOR",
      action: { type: "UPDATE_BADGE", id: badgeId, changes: { progress: 0.4 } },
    });
    history = historyReducer(history, {
      type: "EDITOR",
      action: { type: "UPDATE_BADGE", id: badgeId, changes: { progress: 0.5 } },
    });
    expect(history.past).toHaveLength(2); // initial + ADD_BADGE

    // Selecting/deselecting does not add an undo step
    history = historyReducer(history, {
      type: "EDITOR",
      action: { type: "SELECT_BADGE", id: null },
    });
    expect(history.present.selectedBadgeId).toBeNull();
    expect(history.past).toHaveLength(2);

    // Undo reverts the entire drag back to default 0.375
    history = historyReducer(history, { type: "UNDO" });
    expect(history.present.badges[0].progress).toBeCloseTo(0.375);
  });
});
