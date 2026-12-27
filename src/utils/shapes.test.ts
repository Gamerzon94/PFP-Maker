import { describe, expect, it, vi } from "vitest";
import {
  computeAvatarSceneLayout,
  computeBadgeCanvasTransform,
  computeEdgeTextTransform,
  createShapeInnerLinesPath,
  createShapePath,
  drawCircularText,
  drawShapeTexts,
  getShapePerimeterPoints,
  normalizeReadableAngle,
  projectPointOntoShapePerimeter,
  sampleShapePerimeter,
  SHAPE_LIST,
} from "@/utils/shapes";

function createMockContext() {
  return {
    beginPath: vi.fn(),
    arc: vi.fn(),
    rect: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    closePath: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    fillText: vi.fn(),
    strokeText: vi.fn(),
    measureText: vi.fn((txt: string) => ({ width: txt.length * 12 })),
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineJoin: "miter",
  };
}

describe("shapes geometry and text layout", () => {
  it("builds valid non-empty paths for all 18 shapes without duplicate polygon vertices", () => {
    expect(SHAPE_LIST).toHaveLength(18);

    for (const def of SHAPE_LIST) {
      const ctx = createMockContext();
      createShapePath(ctx as unknown as CanvasRenderingContext2D, def.id, 400);
      expect(ctx.beginPath).toHaveBeenCalledTimes(1);

      if (def.id === "pentagon" || def.id === "gem" || def.id === "gemFaceted") {
        expect(ctx.moveTo).toHaveBeenCalledTimes(1);
        expect(ctx.lineTo).toHaveBeenCalledTimes(4);
        expect(ctx.closePath).toHaveBeenCalledTimes(1);
      } else if (def.id === "hexagon" || def.id === "hexagonVertical") {
        expect(ctx.moveTo).toHaveBeenCalledTimes(1);
        expect(ctx.lineTo).toHaveBeenCalledTimes(5);
        expect(ctx.closePath).toHaveBeenCalledTimes(1);
      } else if (def.id === "octagon" || def.id === "chamfer") {
        expect(ctx.moveTo).toHaveBeenCalledTimes(1);
        expect(ctx.lineTo).toHaveBeenCalledTimes(7);
        expect(ctx.closePath).toHaveBeenCalledTimes(1);
      } else if (def.id === "arch") {
        expect(ctx.arc).toHaveBeenCalledTimes(1);
        expect(ctx.lineTo).toHaveBeenCalledTimes(2);
        expect(ctx.closePath).toHaveBeenCalledTimes(1);
      } else if (def.id === "star") {
        // 10 vertices total: 1 moveTo + 9 lineTo (no zero-length duplicate start)
        expect(ctx.moveTo).toHaveBeenCalledTimes(1);
        expect(ctx.lineTo).toHaveBeenCalledTimes(9);
        expect(ctx.closePath).toHaveBeenCalledTimes(1);
      }
    }
  });

  it("traces interior facet segments within bounds only for gemFaceted", () => {
    for (const def of SHAPE_LIST) {
      const ctx = createMockContext();
      const hasInner = createShapeInnerLinesPath(
        ctx as unknown as CanvasRenderingContext2D,
        def.id,
        400
      );

      if (def.id === "gemFaceted") {
        expect(hasInner).toBe(true);
        expect(ctx.beginPath).toHaveBeenCalledTimes(1);
        expect(ctx.moveTo).toHaveBeenCalledTimes(7);
        expect(ctx.lineTo).toHaveBeenCalledTimes(7);

        const allCoords = [
          ...(ctx.moveTo.mock.calls as Array<[number, number]>),
          ...(ctx.lineTo.mock.calls as Array<[number, number]>),
        ];
        for (const [x, y] of allCoords) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(400);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(y).toBeLessThanOrEqual(400);
        }
      } else {
        expect(hasInner).toBe(false);
        expect(ctx.beginPath).not.toHaveBeenCalled();
        expect(ctx.moveTo).not.toHaveBeenCalled();
        expect(ctx.lineTo).not.toHaveBeenCalled();
      }
    }
  });

  it("normalizes edge angles so text is never upside down", () => {
    expect(normalizeReadableAngle(Math.PI)).toBeCloseTo(0);
    expect(normalizeReadableAngle(-Math.PI)).toBeCloseTo(0);
    expect(normalizeReadableAngle((3 * Math.PI) / 4)).toBeCloseTo(-Math.PI / 4);
  });

  it("computes inward normal offset toward canvas center (0,0)", () => {
    // Bottom horizontal edge of a 400x400 square: (-200, 200) -> (200, 200)
    const bottom = computeEdgeTextTransform(
      { x: -200, y: 200 },
      { x: 200, y: 200 },
      20
    );
    expect(bottom.x).toBeCloseTo(0);
    expect(bottom.y).toBeCloseTo(180);
    expect(bottom.angle).toBeCloseTo(0);

    // Upper-left sloped edge of a triangle: (-200, 200) -> (0, -200)
    const slope = computeEdgeTextTransform(
      { x: -200, y: 200 },
      { x: 0, y: -200 },
      20
    );
    expect(slope.x).toBeGreaterThan(-100); // shifted inward toward +x
    expect(slope.y).toBeGreaterThan(0); // shifted inward toward +y
    expect(slope.angle).toBeCloseTo(-Math.atan2(2, 1));
  });

  it("spaces short circular text proportionally instead of stretching across the entire arc", () => {
    const ctx = createMockContext();
    drawCircularText(
      ctx as unknown as CanvasRenderingContext2D,
      "HI",
      180,
      true,
      {
        fillStyle: "#fff",
        strokeStyle: "#000",
        outlineWidth: 0,
        fontSize: 24,
      }
    );

    expect(ctx.fillText).toHaveBeenCalledTimes(2);
    const firstRot = ctx.rotate.mock.calls[0][0] as number;
    const secondRot = ctx.rotate.mock.calls[1][0] as number;
    // Difference between two 12px letters on radius 180 should be tiny (~0.08 rad), not 1.25 rad (72 deg)
    expect(Math.abs(secondRot - firstRot)).toBeLessThan(0.2);
  });

  it("draws top and bottom texts cleanly for every shape", () => {
    for (const def of SHAPE_LIST) {
      const ctx = createMockContext();
      drawShapeTexts(
        ctx as unknown as CanvasRenderingContext2D,
        def.id,
        400,
        20,
        "TOP",
        "BOT",
        {
          fillStyle: "#fff",
          strokeStyle: "#000",
          outlineWidth: 2,
          fontSize: 20,
        }
      );
      expect(ctx.fillText).toHaveBeenCalled();
      expect(ctx.strokeText).toHaveBeenCalled();
    }
  });

  it("places star, shield, and heart text along their border strips instead of over the center image", () => {
    const style = {
      fillStyle: "#fff",
      strokeStyle: "#000",
      outlineWidth: 0,
      fontSize: 20,
    };

    // Shield bottom text: centered near bottom curved border (y ~ 155..170 for s=400, margin=20)
    const shieldCtx = createMockContext();
    drawShapeTexts(
      shieldCtx as unknown as CanvasRenderingContext2D,
      "shield",
      400,
      20,
      "",
      "A",
      style
    );
    const shieldPos = shieldCtx.translate.mock.calls[0] as [number, number];
    expect(Math.abs(shieldPos[0])).toBeLessThan(10);
    expect(shieldPos[1]).toBeGreaterThan(150);
    expect(shieldPos[1]).toBeLessThan(185);

    // Heart top text: sits on upper-left lobe border (x < -40, y < -115 for s=400, margin=20)
    const heartTopCtx = createMockContext();
    drawShapeTexts(
      heartTopCtx as unknown as CanvasRenderingContext2D,
      "heart",
      400,
      20,
      "A",
      "",
      style
    );
    const heartTopPos = heartTopCtx.translate.mock.calls[0] as [number, number];
    expect(heartTopPos[0]).toBeLessThan(-40);
    expect(heartTopPos[1]).toBeLessThan(-115);

    // Heart bottom text: sits near lower pink border tip (y ~ 145..175)
    const heartBotCtx = createMockContext();
    drawShapeTexts(
      heartBotCtx as unknown as CanvasRenderingContext2D,
      "heart",
      400,
      20,
      "",
      "A",
      style
    );
    const heartBotPos = heartBotCtx.translate.mock.calls[0] as [number, number];
    expect(Math.abs(heartBotPos[0])).toBeLessThan(10);
    expect(heartBotPos[1]).toBeGreaterThan(140);
    expect(heartBotPos[1]).toBeLessThan(175);

    // Star top text sits on the left upper arm border (x < -75, y ~ -65..-40)
    // and bottom text sits on the lower border arch near notch v5 (y ~ 70..100)
    const starTopCtx = createMockContext();
    drawShapeTexts(
      starTopCtx as unknown as CanvasRenderingContext2D,
      "star",
      400,
      20,
      "A",
      "",
      style
    );
    const starTopPos = starTopCtx.translate.mock.calls[0] as [number, number];
    expect(starTopPos[0]).toBeLessThan(-75);
    expect(starTopPos[1]).toBeGreaterThan(-75);
    expect(starTopPos[1]).toBeLessThan(-35);

    const starBotCtx = createMockContext();
    drawShapeTexts(
      starBotCtx as unknown as CanvasRenderingContext2D,
      "star",
      400,
      20,
      "",
      "A",
      style
    );
    const starBotPos = starBotCtx.translate.mock.calls[0] as [number, number];
    expect(Math.abs(starBotPos[0])).toBeLessThan(10);
    expect(starBotPos[1]).toBeGreaterThan(68);
    expect(starBotPos[1]).toBeLessThan(100);
  });

  it("keeps consecutive glyphs strictly monotonic without overlapping at the heart bottom tip", () => {
    const ctx = createMockContext();
    drawShapeTexts(
      ctx as unknown as CanvasRenderingContext2D,
      "heart",
      400,
      20,
      "",
      "Normandia",
      {
        fillStyle: "#fff",
        strokeStyle: "#000",
        outlineWidth: 0,
        fontSize: 24,
      }
    );

    const positions = ctx.translate.mock.calls as Array<[number, number]>;
    expect(positions).toHaveLength("Normandia".length);

    for (let i = 1; i < positions.length; i++) {
      const [prevX, prevY] = positions[i - 1];
      const [currX, currY] = positions[i];
      // Strictly left-to-right (no backward cusp loop) and well separated
      expect(currX).toBeGreaterThan(prevX);
      expect(Math.hypot(currX - prevX, currY - prevY)).toBeGreaterThanOrEqual(
        11
      );
    }
  });

  it("places gem, gemFaceted, and triangleInverted bottom text centered around the lower tip like shield", () => {
    const style = {
      fillStyle: "#fff",
      strokeStyle: "#000",
      outlineWidth: 0,
      fontSize: 24,
    };

    for (const shapeId of ["gem", "gemFaceted"] as const) {
      // Short top text stays centered on the upper table without scaling
      const topCtx = createMockContext();
      drawShapeTexts(
        topCtx as unknown as CanvasRenderingContext2D,
        shapeId,
        400,
        20,
        "VIP",
        "",
        style
      );
      const topPos = topCtx.translate.mock.calls[0] as [number, number];
      expect(topPos[0]).toBeCloseTo(0);
      expect(topPos[1]).toBeCloseTo(-148);
      expect(topCtx.scale).not.toHaveBeenCalled();

      // Long top text scales down uniformly so it never overflows the diamond crown
      const longTopCtx = createMockContext();
      drawShapeTexts(
        longTopCtx as unknown as CanvasRenderingContext2D,
        shapeId,
        400,
        20,
        "DIAMOND MEMBER EDITION 2026",
        "",
        style
      );
      expect(longTopCtx.scale).toHaveBeenCalledTimes(1);
      const [scaleX, scaleY] = longTopCtx.scale.mock.calls[0] as [
        number,
        number,
      ];
      expect(scaleX).toBeGreaterThan(0);
      expect(scaleX).toBeLessThan(1);
      expect(scaleY).toBeCloseTo(scaleX);
    }

    // Centered, symmetric shield-like arch around the bottom tip for gem, gemFaceted, and triangleInverted
    for (const shapeId of [
      "gem",
      "gemFaceted",
      "triangleInverted",
      "shield",
    ] as const) {
      for (const margin of [20, 33]) {
        const botCtx = createMockContext();
        drawShapeTexts(
          botCtx as unknown as CanvasRenderingContext2D,
          shapeId,
          400,
          margin,
          "",
          "normandia",
          style
        );

        const positions = botCtx.translate.mock.calls as Array<
          [number, number]
        >;
        const angles = botCtx.rotate.mock.calls.map((c) => c[0] as number);
        expect(positions).toHaveLength("normandia".length);

        // Strictly left-to-right with clean inter-glyph separation
        for (let i = 1; i < positions.length; i++) {
          const [prevX, prevY] = positions[i - 1];
          const [currX, currY] = positions[i];
          expect(currX).toBeGreaterThan(prevX);
          expect(
            Math.hypot(currX - prevX, currY - prevY)
          ).toBeGreaterThanOrEqual(11);
        }

        // Middle glyph ('a') sits centered horizontally near the lower border tip
        const midIdx = Math.floor(positions.length / 2);
        expect(Math.abs(positions[midIdx][0])).toBeLessThan(2);
        expect(Math.abs(angles[midIdx])).toBeLessThan(0.08);
        expect(positions[midIdx][1]).toBeGreaterThan(95);
        expect(positions[midIdx][1]).toBeLessThan(175);

        // Mirror symmetry: left and right halves balance without asymmetric gaps
        for (let i = 0; i < midIdx; i++) {
          const left = positions[i];
          const right = positions[positions.length - 1 - i];
          expect(left[0] + right[0]).toBeCloseTo(0, 1);
          expect(left[1] - right[1]).toBeCloseTo(0, 1);
        }
      }
    }
  });

  it("lays out arch and chamfer texts along their borders and fits long flat labels", () => {
    const style = {
      fillStyle: "#fff",
      strokeStyle: "#000",
      outlineWidth: 0,
      fontSize: 24,
    };

    // Arch: curved top text + flat bottom text
    const archCtx = createMockContext();
    drawShapeTexts(
      archCtx as unknown as CanvasRenderingContext2D,
      "arch",
      400,
      20,
      "TOP",
      "BOTTOM",
      style
    );
    expect(archCtx.rotate).toHaveBeenCalledTimes(4); // 3 top letters + 1 flat bottom
    const archBottomPos = archCtx.translate.mock.calls.at(-1) as [
      number,
      number,
    ];
    expect(archBottomPos[0]).toBeCloseTo(0);
    expect(archBottomPos[1]).toBeCloseTo(180);

    // Chamfer: flat top & bottom texts, long label scales cleanly within the flat strip
    const chamferCtx = createMockContext();
    drawShapeTexts(
      chamferCtx as unknown as CanvasRenderingContext2D,
      "chamfer",
      400,
      20,
      "SUPER LONG CYBER FRAME LABEL 2026",
      "OK",
      style
    );
    const [topPos, botPos] = chamferCtx.translate.mock.calls as Array<
      [number, number]
    >;
    expect(topPos).toEqual([0, -180]);
    expect(botPos).toEqual([0, 180]);
    expect(chamferCtx.scale).toHaveBeenCalledTimes(1);
  });

  it("samples closed clockwise perimeters with outward normals for all 18 shapes", () => {
    for (const def of SHAPE_LIST) {
      const pts = getShapePerimeterPoints(def.id, 400);
      expect(pts.length).toBeGreaterThanOrEqual(4);
      // Closed loop: first and last point match
      expect(pts[0].x).toBeCloseTo(pts[pts.length - 1].x, 2);
      expect(pts[0].y).toBeCloseTo(pts[pts.length - 1].y, 2);

      // Every sampled point stays within canvas bounds and has unit normal
      for (const p of [0, 0.25, 0.375, 0.5, 0.75]) {
        const sample = sampleShapePerimeter(def.id, 400, p);
        expect(sample.x).toBeGreaterThanOrEqual(-0.5);
        expect(sample.x).toBeLessThanOrEqual(400.5);
        expect(sample.y).toBeGreaterThanOrEqual(-0.5);
        expect(sample.y).toBeLessThanOrEqual(400.5);
        expect(Math.hypot(sample.normalX, sample.normalY)).toBeCloseTo(1, 3);
      }
    }

    // Circle landmarks: 0 = top, 0.25 = right, 0.375 = bottom-right, 0.5 = bottom, 0.75 = left
    const top = sampleShapePerimeter("circle", 400, 0);
    expect(top.x).toBeCloseTo(200, 0);
    expect(top.y).toBeCloseTo(0, 0);
    expect(top.normalY).toBeCloseTo(-1, 2);

    const right = sampleShapePerimeter("circle", 400, 0.25);
    expect(right.x).toBeCloseTo(400, 0);
    expect(right.y).toBeCloseTo(200, 0);
    expect(right.normalX).toBeCloseTo(1, 2);

    const bottomRight = sampleShapePerimeter("circle", 400, 0.375);
    expect(bottomRight.x).toBeGreaterThan(335);
    expect(bottomRight.y).toBeGreaterThan(335);
  });

  it("projects pointer points back onto shape perimeters accurately", () => {
    for (const shapeId of ["circle", "square", "heart", "shield", "star"] as const) {
      const targetProgress = 0.375;
      const sample = sampleShapePerimeter(shapeId, 400, targetProgress);
      // Offset point slightly outward along normal and project back
      const projected = projectPointOntoShapePerimeter(shapeId, 400, {
        x: sample.x + sample.normalX * 12,
        y: sample.y + sample.normalY * 12,
      });
      const diff = Math.abs(projected.progress - targetProgress);
      expect(Math.min(diff, 1 - diff)).toBeLessThan(0.02);
    }
  });

  it("places badges inside (-100), centered (0), and outside (+100) and auto-fits overhanging badges without clipping", () => {
    const baseBadge = {
      progress: 0, // 12 o'clock (top edge of circle touches y = 0)
      radialOffset: 0,
      size: 24, // 96px diameter on 400px canvas -> radius 48
      rotation: 0,
      followBorderAngle: false,
      shadow: false,
    };

    const inside = computeBadgeCanvasTransform(
      { ...baseBadge, radialOffset: -100 },
      "circle",
      400,
      20
    );
    const centered = computeBadgeCanvasTransform(
      { ...baseBadge, radialOffset: 0 },
      "circle",
      400,
      20
    );
    const outside = computeBadgeCanvasTransform(
      { ...baseBadge, radialOffset: 100 },
      "circle",
      400,
      20
    );

    // At 12 o'clock (y = 0, outward normal = -y):
    // Inside -> outer top edge flush at y = 0 (cy = radius = 48)
    expect(inside.cy).toBeCloseTo(48, 1);
    // Centered -> center sits at middle of 20px border (cy = 10)
    expect(centered.cy).toBeCloseTo(10, 1);
    // Outside -> bottom edge touches outer border y = 0 (cy = -radius = -48)
    expect(outside.cy).toBeCloseTo(-48, 1);

    // Inside or bottom-right corner badges keep full-size canvas (scale = 1)
    const cornerLayout = computeAvatarSceneLayout(
      [{ ...baseBadge, progress: 0.375, radialOffset: 0 }],
      "circle",
      400,
      20
    );
    expect(cornerLayout.scale).toBe(1);
    expect(cornerLayout.offset).toBe(0);

    // Top centered & top outside badges auto-fit so the entire badge stays within [0, 400]
    for (const offset of [0, 100]) {
      const layout = computeAvatarSceneLayout(
        [{ ...baseBadge, radialOffset: offset, shadow: true }],
        "circle",
        400,
        20
      );
      expect(layout.scale).toBeLessThan(1);
      expect(layout.offset).toBeGreaterThan(0);
      const t = layout.badgeTransforms[0];
      expect(t.cy - t.radius).toBeGreaterThanOrEqual(0);
      expect(t.cy + t.radius).toBeLessThanOrEqual(400);
    }
  });
});
