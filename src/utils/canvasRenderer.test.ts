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
    createConicGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
    setLineDash: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    strokeText: vi.fn(),
    fillText: vi.fn(),
    measureText: vi.fn((txt: string) => ({ width: txt.length * 12 })),
    filter: "none",
    globalAlpha: 1,
    shadowColor: "transparent",
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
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

  it("renders optional border badges on top of border and text in free PNG and circular frame modes", () => {
    const events: string[] = [];
    const mockCtx = createRenderMockContext();
    mockCtx.stroke.mockImplementation(() => {
      events.push("stroke");
    });
    mockCtx.fillText.mockImplementation(() => {
      events.push("text");
    });
    mockCtx.drawImage.mockImplementation((source: unknown) => {
      events.push(source === mainImg ? "main-img" : "badge-img");
    });

    const canvas = {
      width: 400,
      height: 400,
      getContext: vi.fn(() => mockCtx),
    } as unknown as HTMLCanvasElement;
    const mainImg = { naturalWidth: 600, naturalHeight: 600 } as HTMLImageElement;
    const badgeImg1 = { naturalWidth: 200, naturalHeight: 100 } as HTMLImageElement;
    const badgeImg2 = { naturalWidth: 300, naturalHeight: 300 } as HTMLImageElement;

    const base = createInitialEditorState(400);
    const state = {
      ...base,
      textTop: "HI",
      badges: [
        {
          id: "b1",
          kind: "image" as const,
          imageId: "img1",
          name: "sticker",
          progress: 0.375,
          radialOffset: 0,
          size: 25,
          rotation: 0,
          followBorderAngle: false,
          opacity: 0.9,
          shadow: true,
          frameStyle: "none" as const,
          frameColor: "#ffffff",
          frameBgColor: "#0f172a",
          frameWidth: 3,
        },
        {
          id: "b2",
          kind: "image" as const,
          imageId: "img2",
          name: "emblem",
          progress: 0.625,
          radialOffset: 0,
          size: 20,
          rotation: 15,
          followBorderAngle: false,
          opacity: 1,
          shadow: true,
          frameStyle: "borderMatch" as const,
          frameColor: "#ffffff",
          frameBgColor: "#0f172a",
          frameWidth: 4,
        },
      ],
      selectedBadgeId: "b1",
    };

    const badgeImages = new Map<string, HTMLImageElement>([
      ["img1", badgeImg1],
      ["img2", badgeImg2],
    ]);

    renderAvatar(canvas, mainImg, state, { badgeImages });

    // Ordering: main photo -> border stroke -> text -> badge 1 -> badge 2 + its circular ring stroke
    expect(events[0]).toBe("main-img");
    expect(events.indexOf("stroke")).toBeGreaterThan(0);
    const firstBadgeIdx = events.indexOf("badge-img");
    expect(firstBadgeIdx).toBeGreaterThan(events.lastIndexOf("text"));
    expect(events.filter((e) => e === "badge-img")).toHaveLength(2);

    // Free PNG preserves 2:1 aspect ratio inside 100px diameter (100x50)
    const badge1DrawCall = mockCtx.drawImage.mock.calls.find(
      (call) => call[0] === badgeImg1
    );
    expect(badge1DrawCall).toBeDefined();
    expect(badge1DrawCall?.[3]).toBeCloseTo(100);
    expect(badge1DrawCall?.[4]).toBeCloseTo(50);

    // Circular badge fills backing disk and strokes its ring
    expect(mockCtx.fill).toHaveBeenCalledTimes(1);
  });

  it("auto-fits the entire avatar scene when a badge protrudes outside the top edge", () => {
    const mockCtx = createRenderMockContext();
    const canvas = {
      width: 400,
      height: 400,
      getContext: vi.fn(() => mockCtx),
    } as unknown as HTMLCanvasElement;
    const mainImg = { naturalWidth: 500, naturalHeight: 500 } as HTMLImageElement;
    const badgeImg = { naturalWidth: 200, naturalHeight: 200 } as HTMLImageElement;

    const state = {
      ...createInitialEditorState(400),
      borderWidth: 20,
      badges: [
        {
          id: "b-top",
          kind: "image" as const,
          imageId: "img-top",
          name: "crown",
          progress: 0, // 12 o'clock
          radialOffset: 100, // completely outside touching outer border
          size: 22,
          rotation: 0,
          followBorderAngle: false,
          opacity: 1,
          shadow: true,
          frameStyle: "none" as const,
          frameColor: "#ffffff",
          frameBgColor: "#0f172a",
          frameWidth: 3,
        },
      ],
      selectedBadgeId: "b-top",
    };

    renderAvatar(canvas, mainImg, state, {
      badgeImages: new Map([["img-top", badgeImg]]),
    });

    // Uniform auto-fit scale (< 1) is applied before drawing layers
    const scaleCall = mockCtx.scale.mock.calls[0] as [number, number];
    expect(scaleCall).toBeDefined();
    expect(scaleCall[0]).toBeLessThan(1);
    expect(scaleCall[1]).toBeCloseTo(scaleCall[0]);
  });

  it("renders emoji border badges without badgeImages in both free and circular modes", () => {
    const mockCtx = createRenderMockContext();
    const canvas = {
      width: 400,
      height: 400,
      getContext: vi.fn(() => mockCtx),
    } as unknown as HTMLCanvasElement;
    const mainImg = { naturalWidth: 500, naturalHeight: 500 } as HTMLImageElement;

    const state = {
      ...createInitialEditorState(400),
      borderWidth: 20,
      badges: [
        {
          id: "e1",
          kind: "emoji" as const,
          emoji: "👑",
          name: "👑",
          progress: 0,
          radialOffset: 100,
          size: 22,
          rotation: 0,
          followBorderAngle: false,
          opacity: 1,
          shadow: true,
          frameStyle: "none" as const,
          frameColor: "#ffffff",
          frameBgColor: "#0f172a",
          frameWidth: 3,
        },
        {
          id: "e2",
          kind: "emoji" as const,
          emoji: "🔥",
          name: "🔥",
          progress: 0.375,
          radialOffset: 0,
          size: 20,
          rotation: 0,
          followBorderAngle: false,
          opacity: 1,
          shadow: true,
          frameStyle: "circle" as const,
          frameColor: "#f59e0b",
          frameBgColor: "#1e1b4b",
          frameWidth: 4,
        },
      ],
      selectedBadgeId: "e2",
    };

    renderAvatar(canvas, mainImg, state);

    expect(mockCtx.fillText).toHaveBeenCalledWith("👑", 0, 0);
    expect(mockCtx.fillText).toHaveBeenCalledWith("🔥", 0, 0);
    // Auto-fit scale applied for top protruding emoji + backing circle filled for circular emoji
    expect((mockCtx.scale.mock.calls[0] as [number, number])[0]).toBeLessThan(1);
    expect(mockCtx.fill).toHaveBeenCalledTimes(1);
  });

  it("applies blur filter on soft glow borders and skips solid border stroke on fade edge mode", () => {
    const mockCtx = createRenderMockContext();
    const appliedFilters: string[] = [];
    mockCtx.stroke.mockImplementation(() => {
      appliedFilters.push(mockCtx.filter);
    });

    const canvas = {
      width: 400,
      height: 400,
      getContext: vi.fn(() => mockCtx),
    } as unknown as HTMLCanvasElement;
    const mainImg = { naturalWidth: 500, naturalHeight: 500 } as HTMLImageElement;

    // Soft glow border at 0% intensity uses single wide halo pass
    renderAvatar(canvas, mainImg, {
      ...createInitialEditorState(400),
      borderStyle: "soft",
      borderWidth: 40,
      borderGlowIntensity: 0,
    });
    expect(mockCtx.stroke).toHaveBeenCalledTimes(1);
    expect(appliedFilters[0]).toMatch(/^blur\(\d+(\.\d+)?px\)$/);
    expect((mockCtx.scale.mock.calls[0] as [number, number])[0]).toBeLessThan(1);

    // Higher center intensity reinforces the core with tighter concentric glow passes
    mockCtx.stroke.mockClear();
    appliedFilters.length = 0;
    renderAvatar(canvas, mainImg, {
      ...createInitialEditorState(400),
      borderStyle: "soft",
      borderWidth: 40,
      borderGlowIntensity: 100,
    });
    expect(mockCtx.stroke).toHaveBeenCalledTimes(3);
    expect(appliedFilters.every((f) => /^blur\(\d+(\.\d+)?px\)$/.test(f))).toBe(
      true
    );

    // Fade edge mode skips colored outer border stroke entirely
    mockCtx.stroke.mockClear();
    renderAvatar(canvas, mainImg, {
      ...createInitialEditorState(400),
      borderStyle: "fade",
      borderWidth: 30,
    });
    expect(mockCtx.stroke).not.toHaveBeenCalled();
  });

  it("supports conic, segments, and stripes color patterns with repeats plus dashed, double, and pixel styles", () => {
    const linearStops: Array<[number, string]> = [];
    const conicStops: Array<[number, string]> = [];
    const mockCtx = createRenderMockContext();
    mockCtx.createLinearGradient.mockImplementation(() => ({
      addColorStop: vi.fn((offset: number, color: string) => {
        linearStops.push([offset, color]);
      }),
    }));
    mockCtx.createConicGradient.mockImplementation(() => ({
      addColorStop: vi.fn((offset: number, color: string) => {
        conicStops.push([offset, color]);
      }),
    }));

    const canvas = {
      width: 400,
      height: 400,
      getContext: vi.fn(() => mockCtx),
    } as unknown as HTMLCanvasElement;
    const mainImg = { naturalWidth: 500, naturalHeight: 500 } as HTMLImageElement;
    const twoColors = [
      { id: "c1", hex: "#ff0000" },
      { id: "c2", hex: "#0000ff" },
    ];

    // Hard-cut segments with 3x repeats -> 6 segments => 12 paired hard stops on conic gradient
    renderAvatar(canvas, mainImg, {
      ...createInitialEditorState(400),
      colors: twoColors,
      borderColorMode: "segments",
      borderPatternRepeat: 3,
      borderWidth: 30,
    });
    expect(mockCtx.createConicGradient).toHaveBeenCalledTimes(1);
    expect(conicStops).toHaveLength(12);
    expect(conicStops[0][1]).toBe(conicStops[1][1]); // paired hard stop

    // Seamless conic smooth ring with 2x repeats -> 4 + 1 wrap stop = 5 stops
    conicStops.length = 0;
    renderAvatar(canvas, mainImg, {
      ...createInitialEditorState(400),
      colors: twoColors,
      borderColorMode: "conic",
      borderPatternRepeat: 2,
      borderWidth: 30,
    });
    expect(conicStops).toHaveLength(5);
    expect(conicStops[0][1]).toBe(conicStops[4][1]);

    // Hard-cut linear stripes with 2x repeats -> 4 stripes => 8 paired stops on linear gradient
    linearStops.length = 0;
    renderAvatar(canvas, mainImg, {
      ...createInitialEditorState(400),
      colors: twoColors,
      borderColorMode: "stripes",
      borderPatternRepeat: 2,
      borderWidth: 30,
    });
    expect(linearStops).toHaveLength(8);

    // Dashed style configures dash array before stroking
    renderAvatar(canvas, mainImg, {
      ...createInitialEditorState(400),
      borderStyle: "dashed",
      borderWidth: 30,
    });
    expect(mockCtx.setLineDash).toHaveBeenCalled();

    // Double and Pixel styles render cleanly
    for (const style of ["double", "pixel"] as const) {
      mockCtx.stroke.mockClear();
      renderAvatar(canvas, mainImg, {
        ...createInitialEditorState(400),
        borderStyle: style,
        borderColorMode: "segments",
        borderPatternRepeat: 2,
        borderWidth: 30,
      });
      expect(mockCtx.stroke).toHaveBeenCalled();
    }
  });
});
