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

export function sampleCubicBezier(
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
  steps: number,
  tStart = 0,
  tEnd = 1
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = tStart + (tEnd - tStart) * (i / steps);
    const mt = 1 - t;
    const mt2 = mt * mt;
    const t2 = t * t;
    pts.push({
      x:
        mt2 * mt * p0.x +
        3 * mt2 * t * p1.x +
        3 * mt * t2 * p2.x +
        t2 * t * p3.x,
      y:
        mt2 * mt * p0.y +
        3 * mt2 * t * p1.y +
        3 * mt * t2 * p2.y +
        t2 * t * p3.y,
    });
  }
  return pts;
}

export function sampleLinearSegment(
  p0: Point,
  p1: Point,
  steps: number,
  tStart = 0,
  tEnd = 1
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = tStart + (tEnd - tStart) * (i / steps);
    pts.push({
      x: p0.x + (p1.x - p0.x) * t,
      y: p0.y + (p1.y - p0.y) * t,
    });
  }
  return pts;
}

function smoothPolylineChaikin(points: Point[], iterations: number): Point[] {
  let current = points;
  for (let iter = 0; iter < iterations; iter++) {
    if (current.length < 3) break;
    const next: Point[] = [current[0]];
    for (let i = 0; i < current.length - 1; i++) {
      const p0 = current[i];
      const p1 = current[i + 1];
      next.push(
        { x: 0.75 * p0.x + 0.25 * p1.x, y: 0.75 * p0.y + 0.25 * p1.y },
        { x: 0.25 * p0.x + 0.75 * p1.x, y: 0.25 * p0.y + 0.75 * p1.y }
      );
    }
    next.push(current[current.length - 1]);
    current = next;
  }
  return current;
}

/**
 * Removes self-intersecting cusp loops that occur when offsetting a sharp
 * concave corner inward on a left-to-right curve.
 */
function trimOffsetCusps(points: Point[]): Point[] {
  if (points.length < 3) return points;

  const trimmed: Point[] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const pt = points[i];
    const last = trimmed[trimmed.length - 1];
    // Discard points that fold backward in X (cusp self-intersection)
    if (pt.x < last.x) {
      while (trimmed.length > 1 && trimmed[trimmed.length - 1].x > pt.x) {
        trimmed.pop();
      }
    }
    if (
      Math.hypot(
        pt.x - trimmed[trimmed.length - 1].x,
        pt.y - trimmed[trimmed.length - 1].y
      ) > 0.5
    ) {
      trimmed.push(pt);
    }
  }
  return trimmed.length >= 2 ? trimmed : points;
}

/**
 * Offsets a left-to-right boundary polyline inward by `inwardMargin`
 * and renders each grapheme centered along the resulting curve.
 * - `inwardSide: "left"` shifts toward (ty, -tx) (upward for bottom borders).
 * - `inwardSide: "right"` shifts toward (-ty, tx) (downward for top borders).
 */
export function drawTextAlongPolyline(
  ctx: CanvasRenderingContext2D,
  boundaryPoints: readonly Point[],
  text: string,
  inwardMargin: number,
  inwardSide: "left" | "right",
  style: TextStyle
): void {
  if (!text || boundaryPoints.length < 2) return;
  const graphemes = splitGraphemes(text);
  if (graphemes.length === 0) return;

  const sign = inwardSide === "left" ? 1 : -1;
  const n = boundaryPoints.length;

  // Build smooth inward-offset polyline with miter compensation at corners
  const rawOffsetPoints: Point[] = [];
  for (let i = 0; i < n; i++) {
    const prev = boundaryPoints[Math.max(0, i - 1)];
    const curr = boundaryPoints[i];
    const next = boundaryPoints[Math.min(n - 1, i + 1)];

    const dx1 = curr.x - prev.x;
    const dy1 = curr.y - prev.y;
    const len1 = Math.hypot(dx1, dy1);

    const dx2 = next.x - curr.x;
    const dy2 = next.y - curr.y;
    const len2 = Math.hypot(dx2, dy2);

    let nx: number;
    let ny: number;
    let miterScale = 1;

    if (len1 > 1e-6 && len2 > 1e-6) {
      const n1x = (sign * dy1) / len1;
      const n1y = (-sign * dx1) / len1;
      const n2x = (sign * dy2) / len2;
      const n2y = (-sign * dx2) / len2;

      const avgX = n1x + n2x;
      const avgY = n1y + n2y;
      const avgLen = Math.hypot(avgX, avgY) || 1;
      nx = avgX / avgLen;
      ny = avgY / avgLen;

      const dot = nx * n1x + ny * n1y;
      miterScale = dot > 0.5 ? Math.min(1 / dot, 1.35) : 1;
    } else if (len2 > 1e-6) {
      nx = (sign * dy2) / len2;
      ny = (-sign * dx2) / len2;
    } else if (len1 > 1e-6) {
      nx = (sign * dy1) / len1;
      ny = (-sign * dx1) / len1;
    } else {
      nx = 0;
      ny = -sign;
    }

    rawOffsetPoints.push({
      x: curr.x + nx * inwardMargin * miterScale,
      y: curr.y + ny * inwardMargin * miterScale,
    });
  }

  // Remove any backward-folding cusp loop at sharp V-corners and round gently
  const offsetPoints = smoothPolylineChaikin(
    trimOffsetCusps(rawOffsetPoints),
    2
  );

  // Cumulative arc length along the cleaned offset polyline
  const cumLen: number[] = [0];
  for (let i = 1; i < offsetPoints.length; i++) {
    const segLen = Math.hypot(
      offsetPoints[i].x - offsetPoints[i - 1].x,
      offsetPoints[i].y - offsetPoints[i - 1].y
    );
    cumLen.push(cumLen[i - 1] + segLen);
  }

  const totalLength = cumLen[cumLen.length - 1];
  if (totalLength <= 0) return;

  const sampleAtDistance = (
    dist: number
  ): { x: number; y: number; angle: number } => {
    const clamped = Math.min(totalLength, Math.max(0, dist));
    let seg = 1;
    while (seg < cumLen.length - 1 && cumLen[seg] < clamped) {
      seg++;
    }
    const segStart = cumLen[seg - 1];
    const segEnd = cumLen[seg];
    const ratio =
      segEnd > segStart ? (clamped - segStart) / (segEnd - segStart) : 0;

    const pA = offsetPoints[seg - 1];
    const pB = offsetPoints[seg];

    const winPrev = offsetPoints[Math.max(0, seg - 2)];
    const winNext = offsetPoints[Math.min(offsetPoints.length - 1, seg + 1)];
    const angle = normalizeReadableAngle(
      Math.atan2(winNext.y - winPrev.y, winNext.x - winPrev.x)
    );

    return {
      x: pA.x + (pB.x - pA.x) * ratio,
      y: pA.y + (pB.y - pA.y) * ratio,
      angle,
    };
  };

  const fallbackWidth = style.fontSize * 0.62;
  const charWidths = graphemes.map((char) => {
    const measured =
      typeof ctx.measureText === "function" ? ctx.measureText(char).width : 0;
    return measured > 0 ? measured : fallbackWidth;
  });

  const letterGap = style.fontSize * 0.08;
  const baseAdvances = charWidths.map((w) => w + letterGap);

  // Pass 1: estimate positions to add curvature-aware spacing at sharp bends
  const baseTotal = baseAdvances.reduce((sum, w) => sum + w, 0);
  const prelimStart = (totalLength - Math.min(baseTotal, totalLength * 0.88)) / 2;
  const prelimAngles: number[] = [];
  let prelimCursor = prelimStart;
  baseAdvances.forEach((adv) => {
    prelimAngles.push(sampleAtDistance(prelimCursor + adv / 2).angle);
    prelimCursor += adv;
  });

  const adjustedAdvances = baseAdvances.map((adv, idx) => {
    if (idx === 0) return adv;
    const angleDelta = Math.abs(prelimAngles[idx] - prelimAngles[idx - 1]);
    // Extra clearance so tall glyph corners do not collide when bending across a V-turn
    const bendPadding = style.fontSize * 0.48 * angleDelta;
    return adv + bendPadding;
  });

  const rawTotal = adjustedAdvances.reduce((sum, w) => sum + w, 0);
  const usableLength = totalLength * 0.9;
  const scale = rawTotal > usableLength ? usableLength / rawTotal : 1;
  const advances = adjustedAdvances.map((w) => w * scale);
  const textSpan = rawTotal * scale;

  let cursor = (totalLength - textSpan) / 2;
  graphemes.forEach((char, idx) => {
    const adv = advances[idx];
    const pos = sampleAtDistance(cursor + adv / 2);
    drawFlatText(ctx, char, pos.x, pos.y, pos.angle, style);
    cursor += adv;
  });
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

    case "star": {
      const spikes = 5;
      const outerRadius = r;
      const innerRadius = r * 0.5;
      const step = Math.PI / spikes;
      const start = -Math.PI / 2;
      const verts: Point[] = [];
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? outerRadius : innerRadius;
        const angle = start + i * step;
        verts.push({ x: Math.cos(angle) * rad, y: Math.sin(angle) * rad });
      }
      // Top text: left upper arm border (v8 -> v9), skipping the narrow outer spike tip
      const topArm = sampleLinearSegment(verts[8], verts[9], 12, 0.22, 0.96);
      drawTextAlongPolyline(ctx, topArm, textTop, margin, "right", style);

      // Bottom text: continuous lower border arch (v6 -> v5 -> v4), skipping narrow tips
      const leftLeg = sampleLinearSegment(verts[6], verts[5], 16, 0.2, 1);
      const rightLeg = sampleLinearSegment(verts[5], verts[4], 16, 0, 0.8).slice(
        1
      );
      drawTextAlongPolyline(
        ctx,
        [...leftLeg, ...rightLeg],
        textBottom,
        margin,
        "left",
        style
      );
      break;
    }

    case "shield": {
      drawFlatText(ctx, textTop, 0, -size * 0.44 + margin, 0, style);

      // Lower curved border traced left-to-right across left curve -> bottom tip -> right curve
      const leftCurve = sampleCubicBezier(
        { x: -size * 0.38, y: -size * 0.02 },
        { x: -size * 0.38, y: size * 0.24 },
        { x: -size * 0.18, y: size * 0.39 },
        { x: 0, y: size * 0.47 },
        20,
        0.18,
        1
      );
      const rightCurve = sampleCubicBezier(
        { x: 0, y: size * 0.47 },
        { x: size * 0.18, y: size * 0.39 },
        { x: size * 0.38, y: size * 0.24 },
        { x: size * 0.38, y: -size * 0.02 },
        20,
        0,
        0.82
      ).slice(1);
      drawTextAlongPolyline(
        ctx,
        [...leftCurve, ...rightCurve],
        textBottom,
        margin,
        "left",
        style
      );
      break;
    }

    case "heart": {
      // Top text: follows the curved upper-left lobe border (left-to-right)
      const leftLobe = sampleCubicBezier(
        { x: -size * 0.45, y: -size * 0.2 },
        { x: -size * 0.38, y: -size * 0.49 },
        { x: 0, y: -size * 0.44 },
        { x: 0, y: -size * 0.23 },
        24,
        0.1,
        0.88
      );
      drawTextAlongPolyline(ctx, leftLobe, textTop, margin, "right", style);

      // Bottom text: follows the continuous lower curved border (left-to-right through bottom tip)
      const lowerLeft = sampleCubicBezier(
        { x: -size * 0.45, y: -size * 0.2 },
        { x: -size * 0.5, y: size * 0.06 },
        { x: -size * 0.25, y: size * 0.28 },
        { x: 0, y: size * 0.45 },
        20,
        0.35,
        1
      );
      const lowerRight = sampleCubicBezier(
        { x: 0, y: size * 0.45 },
        { x: size * 0.25, y: size * 0.28 },
        { x: size * 0.5, y: size * 0.06 },
        { x: size * 0.45, y: -size * 0.2 },
        20,
        0,
        0.65
      ).slice(1);
      drawTextAlongPolyline(
        ctx,
        [...lowerLeft, ...lowerRight],
        textBottom,
        margin,
        "left",
        style
      );
      break;
    }
  }
}
