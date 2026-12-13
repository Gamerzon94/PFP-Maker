export type Shape =
  | "circle"
  | "squircle"
  | "square"
  | "octagon"
  | "hexagon"
  | "hexagonVertical"
  | "pentagon"
  | "diamond"
  | "triangle"
  | "triangleInverted"
  | "star"
  | "shield"
  | "heart"
  | "badge";

export interface Point {
  x: number;
  y: number;
}

export interface TextStyle {
  fillStyle: string;
  strokeStyle: string;
  outlineWidth: number;
  fontSize: number;
}

export interface ShapeDefinition {
  id: Shape;
  svgPath: string;
}

export const SHAPE_LIST: readonly ShapeDefinition[] = [
  { id: "circle", svgPath: "M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20Z" },
  {
    id: "squircle",
    svgPath: "M6.5 2h11A4.5 4.5 0 0 1 22 6.5v11a4.5 4.5 0 0 1-4.5 4.5h-11A4.5 4.5 0 0 1 2 17.5v-11A4.5 4.5 0 0 1 6.5 2Z",
  },
  { id: "square", svgPath: "M3 3h18v18H3Z" },
  { id: "octagon", svgPath: "M7.86 2h8.28L22 7.86v8.28L16.14 22H7.86L2 16.14V7.86Z" },
  { id: "hexagon", svgPath: "M22 12L17 20.66H7L2 12L7 3.34H17Z" },
  { id: "hexagonVertical", svgPath: "M12 2L20.66 7V17L12 22L3.34 17V7Z" },
  { id: "pentagon", svgPath: "M12 2L21.51 8.91L17.88 20.09H6.12L2.49 8.91Z" },
  { id: "diamond", svgPath: "M12 2L22 12L12 22L2 12Z" },
  { id: "triangle", svgPath: "M12 2L22 21H2Z" },
  { id: "triangleInverted", svgPath: "M2 3H22L12 22Z" },
  {
    id: "star",
    svgPath:
      "M12 2L14.94 8.26L21.8 9.09L16.72 13.79L18.06 20.6L12 17.2L5.94 20.6L7.28 13.79L2.2 9.09L9.06 8.26Z",
  },
  {
    id: "shield",
    svgPath:
      "M4 3.5H20V11.8C20 16.8 16.2 20.2 12 22C7.8 20.2 4 16.8 4 11.8V3.5Z",
  },
  {
    id: "heart",
    svgPath:
      "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z",
  },
  {
    id: "badge",
    svgPath:
      "M12 1.8l2.1 1.7l2.7-.3l1.1 2.5l2.5 1.1l-.3 2.7L21.8 12l-1.7 2.1l.3 2.7l-2.5 1.1l-1.1 2.5l-2.7-.3L12 22.2l-2.1-1.7l-2.7.3l-1.1-2.5l-2.5-1.1l.3-2.7L2.2 12l1.7-2.1l-.3-2.7l2.5-1.1l1.1-2.5l2.7.3Z",
  },
];

export function splitGraphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: "grapheme",
    });
    return Array.from(segmenter.segment(text), (seg) => seg.segment);
  }
  return Array.from(text);
}

function regularPolygonPoints(
  sides: number,
  radius: number,
  startAngleRad: number,
  cx = 0,
  cy = 0
): Point[] {
  const step = (Math.PI * 2) / sides;
  const pts: Point[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = i * step + startAngleRad;
    pts.push({
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    });
  }
  return pts;
}

function tracePolygon(c: CanvasRenderingContext2D, points: readonly Point[]): void {
  points.forEach((pt, idx) => {
    if (idx === 0) c.moveTo(pt.x, pt.y);
    else c.lineTo(pt.x, pt.y);
  });
  c.closePath();
}

export function createShapePath(
  c: CanvasRenderingContext2D,
  shape: Shape,
  size: number
): void {
  const half = size / 2;
  c.beginPath();

  switch (shape) {
    case "circle":
      c.arc(half, half, half, 0, Math.PI * 2);
      break;

    case "square":
      c.rect(0, 0, size, size);
      break;

    case "squircle": {
      const r = size * 0.22;
      c.moveTo(r, 0);
      c.lineTo(size - r, 0);
      c.quadraticCurveTo(size, 0, size, r);
      c.lineTo(size, size - r);
      c.quadraticCurveTo(size, size, size - r, size);
      c.lineTo(r, size);
      c.quadraticCurveTo(0, size, 0, size - r);
      c.lineTo(0, r);
      c.quadraticCurveTo(0, 0, r, 0);
      c.closePath();
      break;
    }

    case "octagon": {
      const pts = regularPolygonPoints(8, half, Math.PI / 8, half, half);
      tracePolygon(c, pts);
      break;
    }

    case "hexagon": {
      const pts = regularPolygonPoints(6, half, 0, half, half);
      tracePolygon(c, pts);
      break;
    }

    case "hexagonVertical": {
      const pts = regularPolygonPoints(6, half, -Math.PI / 2, half, half);
      tracePolygon(c, pts);
      break;
    }

    case "pentagon": {
      const pts = regularPolygonPoints(5, half, -Math.PI / 2, half, half);
      tracePolygon(c, pts);
      break;
    }

    case "diamond":
      tracePolygon(c, [
        { x: half, y: 0 },
        { x: size, y: half },
        { x: half, y: size },
        { x: 0, y: half },
      ]);
      break;

    case "triangle":
      tracePolygon(c, [
        { x: half, y: 0 },
        { x: size, y: size },
        { x: 0, y: size },
      ]);
      break;

    case "triangleInverted":
      tracePolygon(c, [
        { x: 0, y: 0 },
        { x: size, y: 0 },
        { x: half, y: size },
      ]);
      break;

    case "star": {
      const spikes = 5;
      const outerRadius = half;
      const innerRadius = half * 0.5;
      const step = Math.PI / spikes;
      const start = -Math.PI / 2;

      for (let i = 0; i < spikes * 2; i++) {
        const radius = i % 2 === 0 ? outerRadius : innerRadius;
        const angle = start + i * step;
        const x = half + Math.cos(angle) * radius;
        const y = half + Math.sin(angle) * radius;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.closePath();
      break;
    }

    case "shield": {
      c.moveTo(size * 0.12, size * 0.06);
      c.lineTo(size * 0.88, size * 0.06);
      c.lineTo(size * 0.88, size * 0.48);
      c.bezierCurveTo(
        size * 0.88,
        size * 0.74,
        size * 0.68,
        size * 0.89,
        half,
        size * 0.97
      );
      c.bezierCurveTo(
        size * 0.32,
        size * 0.89,
        size * 0.12,
        size * 0.74,
        size * 0.12,
        size * 0.48
      );
      c.closePath();
      break;
    }

    case "heart": {
      c.moveTo(half, size * 0.27);
      c.bezierCurveTo(
        half,
        size * 0.06,
        size * 0.12,
        size * 0.01,
        size * 0.05,
        size * 0.3
      );
      c.bezierCurveTo(
        size * 0.0,
        size * 0.56,
        size * 0.25,
        size * 0.78,
        half,
        size * 0.95
      );
      c.bezierCurveTo(
        size * 0.75,
        size * 0.78,
        size * 1.0,
        size * 0.56,
        size * 0.95,
        size * 0.3
      );
      c.bezierCurveTo(
        size * 0.88,
        size * 0.01,
        half,
        size * 0.06,
        half,
        size * 0.27
      );
      c.closePath();
      break;
    }

    case "badge": {
      const lobes = 12;
      const segments = 144;
      const baseRadius = size * 0.455;
      const amplitude = size * 0.045;
      for (let i = 0; i < segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        const r = baseRadius + amplitude * Math.cos(lobes * theta);
        const x = half + r * Math.cos(theta);
        const y = half + r * Math.sin(theta);
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.closePath();
      break;
    }
  }
}

export function normalizeReadableAngle(angleRad: number): number {
  let a = angleRad;
  while (a > Math.PI / 2) a -= Math.PI;
  while (a <= -Math.PI / 2) a += Math.PI;
  return a;
}

export function drawFlatText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  angle: number,
  style: TextStyle
): void {
  if (!text) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  if (style.outlineWidth > 0) {
    ctx.strokeStyle = style.strokeStyle;
    ctx.lineWidth = style.outlineWidth;
    ctx.lineJoin = "round";
    ctx.strokeText(text, 0, 0);
  }

  ctx.fillStyle = style.fillStyle;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

export function computeEdgeTextTransform(
  p1: Point,
  p2: Point,
  inwardMargin: number
): { x: number; y: number; angle: number } {
  const mx = (p1.x + p2.x) / 2;
  const my = (p1.y + p2.y) / 2;
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;

  // Candidate unit normal perpendicular to edge
  let nx = -dy / len;
  let ny = dx / len;

  // Ensure normal points inward toward center (0, 0)
  const dotToCenter = nx * -mx + ny * -my;
  if (dotToCenter < 0) {
    nx = -nx;
    ny = -ny;
  }

  return {
    x: mx + nx * inwardMargin,
    y: my + ny * inwardMargin,
    angle: normalizeReadableAngle(Math.atan2(dy, dx)),
  };
}

export function drawTextOnEdge(
  ctx: CanvasRenderingContext2D,
  p1: Point,
  p2: Point,
  text: string,
  inwardMargin: number,
  style: TextStyle
): void {
  if (!text) return;
  const { x, y, angle } = computeEdgeTextTransform(p1, p2, inwardMargin);
  drawFlatText(ctx, text, x, y, angle, style);
}

export function drawCircularText(
  ctx: CanvasRenderingContext2D,
  text: string,
  radius: number,
  isTop: boolean,
  style: TextStyle
): void {
  if (!text || radius <= 0) return;

  const graphemes = splitGraphemes(text);
  if (graphemes.length === 0) return;

  const fallbackWidth = style.fontSize * 0.62;
  const charWidths = graphemes.map((char) => {
    const measured =
      typeof ctx.measureText === "function" ? ctx.measureText(char).width : 0;
    return measured > 0 ? measured : fallbackWidth;
  });

  const letterGap = style.fontSize * 0.08;
  const rawAngles = charWidths.map((w) => (w + letterGap) / radius);
  const rawTotal = rawAngles.reduce((sum, a) => sum + a, 0);

  const maxArc = Math.PI * 0.85;
  const scale = rawTotal > maxArc ? maxArc / rawTotal : 1;
  const angles = rawAngles.map((a) => a * scale);
  const totalArc = rawTotal * scale;

  ctx.save();

  if (isTop) {
    let cursor = -totalArc / 2;
    graphemes.forEach((char, idx) => {
      const charAngle = angles[idx];
      const midAngle = cursor + charAngle / 2;
      ctx.save();
      ctx.rotate(midAngle);
      ctx.translate(0, -radius);
      if (style.outlineWidth > 0) {
        ctx.strokeStyle = style.strokeStyle;
        ctx.lineWidth = style.outlineWidth;
        ctx.lineJoin = "round";
        ctx.strokeText(char, 0, 0);
      }
      ctx.fillStyle = style.fillStyle;
      ctx.fillText(char, 0, 0);
      ctx.restore();
      cursor += charAngle;
    });
  } else {
    // Bottom arc reads naturally left-to-right
    let cursor = Math.PI + totalArc / 2;
    graphemes.forEach((char, idx) => {
      const charAngle = angles[idx];
      const midAngle = cursor - charAngle / 2;
      ctx.save();
      ctx.rotate(midAngle);
      ctx.translate(0, -radius);
      ctx.rotate(Math.PI);
      if (style.outlineWidth > 0) {
        ctx.strokeStyle = style.strokeStyle;
        ctx.lineWidth = style.outlineWidth;
        ctx.lineJoin = "round";
        ctx.strokeText(char, 0, 0);
      }
      ctx.fillStyle = style.fillStyle;
      ctx.fillText(char, 0, 0);
      ctx.restore();
      cursor -= charAngle;
    });
  }

  ctx.restore();
}

export function drawShapeTexts(
  ctx: CanvasRenderingContext2D,
  shape: Shape,
  size: number,
  margin: number,
  textTop: string,
  textBottom: string,
  style: TextStyle
): void {
  const r = size / 2;
  const dist = r - margin;

  switch (shape) {
    case "circle":
      drawCircularText(ctx, textTop, Math.max(dist, 10), true, style);
      drawCircularText(ctx, textBottom, Math.max(dist, 10), false, style);
      break;

    case "badge": {
      const badgeRadius = Math.max(size * 0.425 - margin * 0.55, 10);
      drawCircularText(ctx, textTop, badgeRadius, true, style);
      drawCircularText(ctx, textBottom, badgeRadius, false, style);
      break;
    }

    case "square":
    case "squircle":
      drawFlatText(ctx, textTop, 0, -dist, 0, style);
      drawFlatText(ctx, textBottom, 0, dist, 0, style);
      break;

    case "octagon": {
      const apothem = r * Math.cos(Math.PI / 8);
      drawFlatText(ctx, textTop, 0, -apothem + margin, 0, style);
      drawFlatText(ctx, textBottom, 0, apothem - margin, 0, style);
      break;
    }

    case "hexagon": {
      const apothem = r * (Math.sqrt(3) / 2);
      drawFlatText(ctx, textTop, 0, -apothem + margin, 0, style);
      drawFlatText(ctx, textBottom, 0, apothem - margin, 0, style);
      break;
    }

    case "hexagonVertical": {
      const pts = regularPolygonPoints(6, r, -Math.PI / 2);
      // pts[5] (upper-left) -> pts[0] (top) and pts[2] (lower-right) -> pts[3] (bottom)
      drawTextOnEdge(ctx, pts[5], pts[0], textTop, margin, style);
      drawTextOnEdge(ctx, pts[2], pts[3], textBottom, margin, style);
      break;
    }

    case "pentagon": {
      const pts = regularPolygonPoints(5, r, -Math.PI / 2);
      // Upper-left edge pts[4] -> pts[0], flat bottom edge pts[3] -> pts[2]
      drawTextOnEdge(ctx, pts[4], pts[0], textTop, margin, style);
      drawTextOnEdge(ctx, pts[3], pts[2], textBottom, margin, style);
      break;
    }

    case "diamond": {
      const top: Point = { x: 0, y: -r };
      const right: Point = { x: r, y: 0 };
      const bottom: Point = { x: 0, y: r };
      const left: Point = { x: -r, y: 0 };
      drawTextOnEdge(ctx, left, top, textTop, margin, style);
      drawTextOnEdge(ctx, bottom, right, textBottom, margin, style);
      break;
    }

    case "triangle": {
      const top: Point = { x: 0, y: -r };
      const bottomRight: Point = { x: r, y: r };
      const bottomLeft: Point = { x: -r, y: r };
      drawTextOnEdge(ctx, bottomLeft, top, textTop, margin, style);
      drawTextOnEdge(ctx, bottomLeft, bottomRight, textBottom, margin, style);
      break;
    }

    case "triangleInverted": {
      const topLeft: Point = { x: -r, y: -r };
      const topRight: Point = { x: r, y: -r };
      const bottom: Point = { x: 0, y: r };
      drawTextOnEdge(ctx, topLeft, topRight, textTop, margin, style);
      drawTextOnEdge(ctx, bottom, topRight, textBottom, margin, style);
      break;
    }

    case "star":
      drawFlatText(ctx, textTop, 0, -r * 0.28, 0, style);
      drawFlatText(ctx, textBottom, 0, r * 0.28, 0, style);
      break;

    case "shield":
      drawFlatText(ctx, textTop, 0, -size * 0.44 + margin, 0, style);
      drawFlatText(ctx, textBottom, 0, size * 0.26, 0, style);
      break;

    case "heart":
      drawFlatText(ctx, textTop, 0, -size * 0.14, 0, style);
      drawFlatText(ctx, textBottom, 0, size * 0.22, 0, style);
      break;
  }
}
