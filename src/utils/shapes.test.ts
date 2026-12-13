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
});
