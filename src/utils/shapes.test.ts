import { describe, expect, it, vi } from "vitest";
import {
  computeEdgeTextTransform,
  createShapePath,
  drawCircularText,
  drawShapeTexts,
  normalizeReadableAngle,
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
  it("builds valid non-empty paths for all 14 shapes without duplicate polygon vertices", () => {
    expect(SHAPE_LIST).toHaveLength(14);

    for (const def of SHAPE_LIST) {
      const ctx = createMockContext();
      createShapePath(ctx as unknown as CanvasRenderingContext2D, def.id, 400);
      expect(ctx.beginPath).toHaveBeenCalledTimes(1);

      if (def.id === "pentagon") {
        expect(ctx.moveTo).toHaveBeenCalledTimes(1);
        expect(ctx.lineTo).toHaveBeenCalledTimes(4);
        expect(ctx.closePath).toHaveBeenCalledTimes(1);
      } else if (def.id === "hexagon" || def.id === "hexagonVertical") {
        expect(ctx.moveTo).toHaveBeenCalledTimes(1);
        expect(ctx.lineTo).toHaveBeenCalledTimes(5);
        expect(ctx.closePath).toHaveBeenCalledTimes(1);
      } else if (def.id === "octagon") {
        expect(ctx.moveTo).toHaveBeenCalledTimes(1);
        expect(ctx.lineTo).toHaveBeenCalledTimes(7);
        expect(ctx.closePath).toHaveBeenCalledTimes(1);
      } else if (def.id === "star") {
        // 10 vertices total: 1 moveTo + 9 lineTo (no zero-length duplicate start)
        expect(ctx.moveTo).toHaveBeenCalledTimes(1);
        expect(ctx.lineTo).toHaveBeenCalledTimes(9);
        expect(ctx.closePath).toHaveBeenCalledTimes(1);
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
});
