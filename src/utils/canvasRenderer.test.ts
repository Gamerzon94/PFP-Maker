import { describe, expect, it, vi } from "vitest";
import {
  buildCanvasFont,
  hexToRGBA,
  renderAvatar,
  splitGraphemes,
} from "@/utils/canvasRenderer";
import { createInitialEditorState } from "@/state/editorReducer";

describe("canvasRenderer utilities", () => {
  it("converts 6-digit and 3-digit hex colors to RGBA", () => {
    expect(hexToRGBA("#6366f1", 0.5)).toBe("rgba(99, 102, 241, 0.5)");
    expect(hexToRGBA("#fff", 1)).toBe("rgba(255, 255, 255, 1)");
    expect(hexToRGBA("#000", 2)).toBe("rgba(0, 0, 0, 1)");
    expect(hexToRGBA("#000", -0.5)).toBe("rgba(0, 0, 0, 0)");
  });

  it("falls back safely on malformed hex strings", () => {
    expect(hexToRGBA("invalid", 0.8)).toBe("rgba(0, 0, 0, 0.8)");
  });

  it("quotes font families containing spaces in buildCanvasFont", () => {
    expect(buildCanvasFont("Dancing Script", 32, true, true)).toBe(
      'italic bold 32px "Dancing Script"'
    );
    expect(buildCanvasFont("Pixelify Sans", 24, false, false)).toBe(
      '24px "Pixelify Sans"'
    );
  });

  it("splits emojis into full graphemes without breaking surrogate pairs", () => {
    expect(splitGraphemes("Hi🔥🚀")).toEqual(["H", "i", "🔥", "🚀"]);
  });

  it("renders avatar without resizing canvas unnecessarily and draws quoted font", () => {
    const fillText = vi.fn();
    const drawImage = vi.fn();
    const mockCtx = {
      clearRect: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      rect: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      clip: vi.fn(),
      translate: vi.fn(),
      scale: vi.fn(),
      rotate: vi.fn(),
      drawImage,
      createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
      stroke: vi.fn(),
      strokeText: vi.fn(),
      fillText,
      filter: "none",
      strokeStyle: "",
      fillStyle: "",
      lineWidth: 1,
      lineJoin: "miter",
      font: "",
      textAlign: "start",
      textBaseline: "alphabetic",
    };

    const canvas = {
      width: 400,
      height: 400,
      getContext: vi.fn(() => mockCtx),
    } as unknown as HTMLCanvasElement;

    const img = { naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement;
    const state = {
      ...createInitialEditorState(400),
      fontFamily: "Dancing Script",
      textTop: "A🔥",
    };

    renderAvatar(canvas, img, state);

    expect(drawImage).toHaveBeenCalledTimes(1);
    expect(mockCtx.font).toBe('bold 24px "Dancing Script"');
    expect(fillText).toHaveBeenCalledTimes(2);
    expect(fillText).toHaveBeenNthCalledWith(1, "A", 0, 0);
    expect(fillText).toHaveBeenNthCalledWith(2, "🔥", 0, 0);
  });
});
