import { describe, expect, it, vi } from "vitest";
import {
  buildCanvasFont,
  hexToRGBA,
  renderAvatar,
  splitGraphemes,
} from "@/utils/canvasRenderer";
import { buildCanvasFilter, DEFAULT_ADJUSTMENTS } from "@/utils/presets";
import { createInitialEditorState } from "@/state/editorReducer";

function createRenderMockContext() {
  return {
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    rect: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    closePath: vi.fn(),
    clip: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    drawImage: vi.fn(),
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    stroke: vi.fn(),
    strokeText: vi.fn(),
    fillText: vi.fn(),
    measureText: vi.fn((txt: string) => ({ width: txt.length * 12 })),
    filter: "none",
    strokeStyle: "",
    fillStyle: "",
    lineWidth: 1,
    lineCap: "butt",
    lineJoin: "miter",
    font: "",
    textAlign: "start",
    textBaseline: "alphabetic",
  };
}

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

  it("builds minimal CSS filter strings from adjustments", () => {
    expect(buildCanvasFilter(DEFAULT_ADJUSTMENTS)).toBe("none");
    expect(
      buildCanvasFilter({
        ...DEFAULT_ADJUSTMENTS,
        brightness: 120,
        saturate: 140,
        blur: 2,
      })
    ).toBe("brightness(120%) saturate(140%) blur(2px)");
  });

  it("splits emojis into full graphemes without breaking surrogate pairs", () => {
    expect(splitGraphemes("Hi🔥🚀")).toEqual(["H", "i", "🔥", "🚀"]);
  });

  it("renders avatar with rotation, flip, solid background, and quoted font", () => {
    const mockCtx = createRenderMockContext();
    const canvas = {
      width: 400,
      height: 400,
      getContext: vi.fn(() => mockCtx),
    } as unknown as HTMLCanvasElement;

    const img = { naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement;
    const state = {
      ...createInitialEditorState(400),
      shape: "squircle" as const,
      rotation: 90,
      isMirrored: true,
      isFlippedV: true,
      backgroundMode: "solid" as const,
      backgroundColor: "#112233",
      fontFamily: "Dancing Script",
      textTop: "A🔥",
    };

    renderAvatar(canvas, img, state);

    expect(mockCtx.fillRect).toHaveBeenCalledWith(0, 0, 400, 400);
    expect(mockCtx.rotate).toHaveBeenCalledWith(Math.PI / 2);
    expect(mockCtx.scale).toHaveBeenCalledWith(-1, -1);
    expect(mockCtx.drawImage).toHaveBeenCalledTimes(1);
    expect(mockCtx.font).toBe('bold 24px "Dancing Script"');
    expect(mockCtx.fillText).toHaveBeenCalledWith("A🔥", 0, 0);
  });

  it("draws gemFaceted interior lines with capped thickness before outer border and text", () => {
    const events: string[] = [];
    const strokeWidths: number[] = [];
    const mockCtx = createRenderMockContext();

    mockCtx.stroke.mockImplementation(() => {
      strokeWidths.push(mockCtx.lineWidth);
      events.push(strokeWidths.length === 1 ? "inner-stroke" : "outer-stroke");
    });
    mockCtx.fillText.mockImplementation(() => {
      events.push("text");
    });

    const canvas = {
      width: 400,
      height: 400,
      getContext: vi.fn(() => mockCtx),
    } as unknown as HTMLCanvasElement;
    const img = { naturalWidth: 600, naturalHeight: 600 } as HTMLImageElement;

    const state = {
      ...createInitialEditorState(400),
      shape: "gemFaceted" as const,
      borderWidth: 120,
      borderOpacity: 1,
      textTop: "VIP",
      textBottom: "PRO",
    };

    renderAvatar(canvas, img, state);

    expect(mockCtx.stroke).toHaveBeenCalledTimes(2);
    // Interior lineWidth is capped at size * 0.02 (8px for 400px canvas) even at max borderWidth=120
    expect(strokeWidths[0]).toBeCloseTo(8);
    expect(strokeWidths[1]).toBe(240);
    // Strict layering: interior facets -> outer border -> text on top
    expect(events[0]).toBe("inner-stroke");
    expect(events[1]).toBe("outer-stroke");
    expect(events.slice(2).every((e) => e === "text")).toBe(true);
    expect(events.length).toBeGreaterThan(2);
  });

  it("uses subtle interior opacity on single-color borders and hides facets when borderWidth is 0", () => {
    const strokeStyles: string[] = [];
    const mockCtx = createRenderMockContext();
    mockCtx.stroke.mockImplementation(() => {
      strokeStyles.push(String(mockCtx.strokeStyle));
    });

    const canvas = {
      width: 400,
      height: 400,
      getContext: vi.fn(() => mockCtx),
    } as unknown as HTMLCanvasElement;
    const img = { naturalWidth: 400, naturalHeight: 400 } as HTMLImageElement;

    renderAvatar(canvas, img, {
      ...createInitialEditorState(400),
      shape: "gemFaceted",
      borderWidth: 30,
      borderOpacity: 1,
      colors: [{ id: "c1", hex: "#ffffff" }],
    });

    expect(strokeStyles).toEqual([
      "rgba(255, 255, 255, 0.85)",
      "rgba(255, 255, 255, 1)",
    ]);

    // When borderWidth is 0, neither interior facets nor outer border are stroked
    mockCtx.stroke.mockClear();
    renderAvatar(canvas, img, {
      ...createInitialEditorState(400),
      shape: "gemFaceted",
      borderWidth: 0,
    });
    expect(mockCtx.stroke).not.toHaveBeenCalled();
  });
});
