export type Shape =
  | "circle"
  | "squircle"
  | "square"
  | "chamfer"
  | "arch"
  | "octagon"
  | "hexagon"
  | "hexagonVertical"
  | "pentagon"
  | "diamond"
  | "gem"
  | "gemFaceted"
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
  innerSvgPath?: string;
}

const GEM_COORDS = {
  topLeft: { x: 0.24, y: 0.08 },
  topRight: { x: 0.76, y: 0.08 },
  topMid: { x: 0.5, y: 0.08 },
  midRight: { x: 0.96, y: 0.36 },
  bottom: { x: 0.5, y: 0.95 },
  midLeft: { x: 0.04, y: 0.36 },
  girdleLeft: { x: 0.32, y: 0.36 },
  girdleRight: { x: 0.68, y: 0.36 },
} as const;

const GEM_SVG_PATH = "M6.2 3H17.8L22 9L12 21.5L2 9Z";
const GEM_FACETED_INNER_SVG_PATH =
  "M2 9H22M6.2 3L8.4 9L12 3L15.6 9L17.8 3M8.4 9L12 21.5L15.6 9";

export const SHAPE_LIST: readonly ShapeDefinition[] = [
  { id: "circle", svgPath: "M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20Z" },
  {
    id: "squircle",
    svgPath: "M6.5 2h11A4.5 4.5 0 0 1 22 6.5v11a4.5 4.5 0 0 1-4.5 4.5h-11A4.5 4.5 0 0 1 2 17.5v-11A4.5 4.5 0 0 1 6.5 2Z",
  },
  { id: "square", svgPath: "M3 3h18v18H3Z" },
  {
    id: "chamfer",
    svgPath: "M5.6 2H18.4L22 5.6V18.4L18.4 22H5.6L2 18.4V5.6Z",
  },
  { id: "arch", svgPath: "M2 12a10 10 0 0 1 20 0V22H2Z" },
  { id: "octagon", svgPath: "M7.86 2h8.28L22 7.86v8.28L16.14 22H7.86L2 16.14V7.86Z" },
  { id: "hexagon", svgPath: "M22 12L17 20.66H7L2 12L7 3.34H17Z" },
  { id: "hexagonVertical", svgPath: "M12 2L20.66 7V17L12 22L3.34 17V7Z" },
  { id: "pentagon", svgPath: "M12 2L21.51 8.91L17.88 20.09H6.12L2.49 8.91Z" },
  { id: "diamond", svgPath: "M12 2L22 12L12 22L2 12Z" },
  { id: "gem", svgPath: GEM_SVG_PATH },
  {
    id: "gemFaceted",
    svgPath: GEM_SVG_PATH,
    innerSvgPath: GEM_FACETED_INNER_SVG_PATH,
  },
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

    case "chamfer": {
      const cut = size * 0.18;
      tracePolygon(c, [
        { x: cut, y: 0 },
        { x: size - cut, y: 0 },
        { x: size, y: cut },
        { x: size, y: size - cut },
        { x: size - cut, y: size },
        { x: cut, y: size },
        { x: 0, y: size - cut },
        { x: 0, y: cut },
      ]);
      break;
    }

    case "arch":
      c.arc(half, half, half, Math.PI, 0, false);
      c.lineTo(size, size);
      c.lineTo(0, size);
      c.closePath();
      break;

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

    case "gem":
    case "gemFaceted":
      tracePolygon(c, [
        { x: GEM_COORDS.topLeft.x * size, y: GEM_COORDS.topLeft.y * size },
        { x: GEM_COORDS.topRight.x * size, y: GEM_COORDS.topRight.y * size },
        { x: GEM_COORDS.midRight.x * size, y: GEM_COORDS.midRight.y * size },
        { x: GEM_COORDS.bottom.x * size, y: GEM_COORDS.bottom.y * size },
        { x: GEM_COORDS.midLeft.x * size, y: GEM_COORDS.midLeft.y * size },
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

/**
 * Traces decorative interior lines (e.g., diamond facets) for shapes that
 * include them. Returns `true` when an interior path was created.
 */
export function createShapeInnerLinesPath(
  c: CanvasRenderingContext2D,
  shape: Shape,
  size: number
): boolean {
  if (shape !== "gemFaceted") return false;

  const p = (pt: Point): Point => ({ x: pt.x * size, y: pt.y * size });
  const tl = p(GEM_COORDS.topLeft);
  const tr = p(GEM_COORDS.topRight);
  const tm = p(GEM_COORDS.topMid);
  const mr = p(GEM_COORDS.midRight);
  const b = p(GEM_COORDS.bottom);
  const ml = p(GEM_COORDS.midLeft);
  const gl = p(GEM_COORDS.girdleLeft);
  const gr = p(GEM_COORDS.girdleRight);

  const segments: ReadonlyArray<readonly [Point, Point]> = [
    [ml, mr], // Horizontal girdle
    [tl, gl], // Left crown facet
    [tr, gr], // Right crown facet
    [gl, tm], // Center-left crown facet
    [gr, tm], // Center-right crown facet
    [gl, b], // Left pavilion facet
    [gr, b], // Right pavilion facet
  ];

  c.beginPath();
  for (const [from, to] of segments) {
    c.moveTo(from.x, from.y);
    c.lineTo(to.x, to.y);
  }
  return true;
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

export function sampleQuadraticBezier(
  p0: Point,
  p1: Point,
  p2: Point,
  steps: number,
  tStart = 0,
  tEnd = 1
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = tStart + (tEnd - tStart) * (i / steps);
    const mt = 1 - t;
    pts.push({
      x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
      y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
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

function intersectSegments(
  a: Point,
  b: Point,
  c: Point,
  d: Point
): Point | null {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const cdx = d.x - c.x;
  const cdy = d.y - c.y;
  const denom = abx * cdy - aby * cdx;
  if (Math.abs(denom) < 1e-9) return null;

  const acx = c.x - a.x;
  const acy = c.y - a.y;
  const t = (acx * cdy - acy * cdx) / denom;
  const u = (acx * aby - acy * abx) / denom;
  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return { x: a.x + t * abx, y: a.y + t * aby };
  }
  return null;
}

/**
 * Removes self-intersecting cusp loops that occur when offsetting a sharp
 * concave corner inward on a left-to-right curve, replacing the loop with
 * the exact segment intersection point so symmetric curves stay symmetric.
 */
function trimOffsetCusps(points: Point[]): Point[] {
  if (points.length < 3) return points;

  const trimmed: Point[] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const prevRaw = points[i - 1];
    const curr = points[i];

    // Check if the incoming segment crosses an earlier non-adjacent segment in `trimmed`
    let intersected = false;
    for (let j = trimmed.length - 1; j >= 1; j--) {
      if (trimmed[j] === prevRaw) continue;
      const hit = intersectSegments(trimmed[j - 1], trimmed[j], prevRaw, curr);
      if (hit) {
        trimmed.splice(j);
        if (
          Math.hypot(
            hit.x - trimmed[trimmed.length - 1].x,
            hit.y - trimmed[trimmed.length - 1].y
          ) > 0.5
        ) {
          trimmed.push(hit);
        }
        if (
          curr.x >= trimmed[trimmed.length - 1].x &&
          Math.hypot(
            curr.x - trimmed[trimmed.length - 1].x,
            curr.y - trimmed[trimmed.length - 1].y
          ) > 0.5
        ) {
          trimmed.push(curr);
        }
        intersected = true;
        break;
      }
    }
    if (intersected) continue;

    // Fallback monotonic guard when a cusp folds back without an explicit crossing
    const last = trimmed[trimmed.length - 1];
    if (curr.x < last.x) {
      continue;
    }
    if (Math.hypot(curr.x - last.x, curr.y - last.y) > 0.5) {
      trimmed.push(curr);
    }
  }
  return trimmed.length >= 2 ? trimmed : points;
}

/**
 * Renders graphemes centered along an already-offset left-to-right curve with
 * smooth arc-length tangents and symmetric curvature-aware inter-character gaps.
 */
function renderTextAlongCurve(
  ctx: CanvasRenderingContext2D,
  curvePoints: readonly Point[],
  text: string,
  style: TextStyle
): void {
  if (!text || curvePoints.length < 2) return;
  const graphemes = splitGraphemes(text);
  if (graphemes.length === 0) return;

  const cumLen: number[] = [0];
  for (let i = 1; i < curvePoints.length; i++) {
    const segLen = Math.hypot(
      curvePoints[i].x - curvePoints[i - 1].x,
      curvePoints[i].y - curvePoints[i - 1].y
    );
    cumLen.push(cumLen[i - 1] + segLen);
  }

  const totalLength = cumLen[cumLen.length - 1];
  if (totalLength <= 0) return;

  const samplePointAtDistance = (dist: number): Point => {
    const clamped = Math.min(totalLength, Math.max(0, dist));
    let seg = 1;
    while (seg < cumLen.length - 1 && cumLen[seg] < clamped) {
      seg++;
    }
    const segStart = cumLen[seg - 1];
    const segEnd = cumLen[seg];
    const ratio =
      segEnd > segStart ? (clamped - segStart) / (segEnd - segStart) : 0;

    const pA = curvePoints[seg - 1];
    const pB = curvePoints[seg];
    return {
      x: pA.x + (pB.x - pA.x) * ratio,
      y: pA.y + (pB.y - pA.y) * ratio,
    };
  };

  const tangentDelta = Math.max(style.fontSize * 0.35, 6);
  const sampleAtDistance = (
    dist: number
  ): { x: number; y: number; angle: number } => {
    const pt = samplePointAtDistance(dist);
    const before = samplePointAtDistance(dist - tangentDelta);
    const after = samplePointAtDistance(dist + tangentDelta);
    const angle = normalizeReadableAngle(
      Math.atan2(after.y - before.y, after.x - before.x)
    );
    return { x: pt.x, y: pt.y, angle };
  };

  const fallbackWidth = style.fontSize * 0.62;
  const charWidths = graphemes.map((char) => {
    const measured =
      typeof ctx.measureText === "function" ? ctx.measureText(char).width : 0;
    return measured > 0 ? measured : fallbackWidth;
  });

  const letterGap = style.fontSize * 0.08;
  const baseTotal =
    charWidths.reduce((sum, w) => sum + w, 0) +
    Math.max(0, graphemes.length - 1) * letterGap;

  // Pass 1: estimate glyph centers to compute symmetric inter-glyph bend gaps
  const prelimStart = (totalLength - Math.min(baseTotal, totalLength * 0.88)) / 2;
  const prelimAngles: number[] = [];
  let prelimCursor = prelimStart;
  charWidths.forEach((w, idx) => {
    prelimAngles.push(sampleAtDistance(prelimCursor + w / 2).angle);
    prelimCursor += w + (idx < charWidths.length - 1 ? letterGap : 0);
  });

  const gaps: number[] = [];
  for (let i = 0; i < graphemes.length - 1; i++) {
    const angleDelta = Math.abs(prelimAngles[i + 1] - prelimAngles[i]);
    // Symmetric clearance between adjacent glyphs around tight turns
    const bendPadding = style.fontSize * 0.36 * angleDelta;
    gaps.push(letterGap + bendPadding);
  }

  const rawTotal =
    charWidths.reduce((sum, w) => sum + w, 0) +
    gaps.reduce((sum, g) => sum + g, 0);
  const usableLength = totalLength * 0.9;
  const scale = rawTotal > usableLength ? usableLength / rawTotal : 1;
  const textSpan = rawTotal * scale;

  let cursor = (totalLength - textSpan) / 2;
  graphemes.forEach((char, idx) => {
    const scaledW = charWidths[idx] * scale;
    const pos = sampleAtDistance(cursor + scaledW / 2);
    drawFlatText(ctx, char, pos.x, pos.y, pos.angle, style);
    cursor += scaledW + (idx < gaps.length ? gaps[idx] * scale : 0);
  });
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

  renderTextAlongCurve(ctx, offsetPoints, text, style);
}

/**
 * Renders centered bottom text along a symmetric V-shaped border (such as a
 * diamond or inverted triangle) using an exact inward offset and a smooth
 * quadratic fillet around the lower tip, giving a balanced shield-like arch.
 */
function drawTextAlongRoundedV(
  ctx: CanvasRenderingContext2D,
  leftStart: Point,
  tip: Point,
  rightEnd: Point,
  text: string,
  margin: number,
  size: number,
  endTrimRatio: number,
  style: TextStyle
): void {
  if (!text) return;

  const ldx = tip.x - leftStart.x;
  const ldy = tip.y - leftStart.y;
  const armLen = Math.hypot(ldx, ldy);
  if (armLen <= 1e-6) return;

  const ux = ldx / armLen; // > 0 (down-right)
  const uy = ldy / armLen; // > 0 (down-right)

  const rdx = rightEnd.x - tip.x;
  const rdy = rightEnd.y - tip.y;
  const rLen = Math.hypot(rdx, rdy);
  if (rLen <= 1e-6) return;

  const rx = rdx / rLen; // > 0 (up-right)
  const ry = rdy / rLen; // < 0 (up-right)

  // Exact intersection of both arms offset inward by `margin`
  const sinHalf = Math.max(Math.abs(ux), 0.2);
  const vIn: Point = {
    x: tip.x,
    y: tip.y - margin / sinHalf,
  };

  // Inward-offset endpoints trimmed away from upper corners
  const tipTrimOnArm = margin / Math.max(Math.tan(Math.asin(sinHalf)), 0.25);
  const upperTrim = Math.min(margin * endTrimRatio, armLen * 0.28);
  const usableArm = Math.max(armLen - tipTrimOnArm - upperTrim, size * 0.12);

  const aStart: Point = {
    x: vIn.x - ux * usableArm,
    y: vIn.y - uy * usableArm,
  };
  const bEnd: Point = {
    x: vIn.x + rx * usableArm,
    y: vIn.y + ry * usableArm,
  };

  // Smooth fillet around the tip so glyphs flow evenly like the shield bottom
  const fillet = Math.min(
    Math.max(size * 0.14, margin * 1.65),
    usableArm * 0.55
  );
  const pLeft: Point = {
    x: vIn.x - ux * fillet,
    y: vIn.y - uy * fillet,
  };
  const pRight: Point = {
    x: vIn.x + rx * fillet,
    y: vIn.y + ry * fillet,
  };

  const maxControlY = tip.y - Math.max(style.fontSize * 0.65, margin * 0.35);
  const control: Point = {
    x: tip.x,
    y: Math.min(vIn.y + 0.35 * fillet * uy, maxControlY),
  };

  const leftLine = sampleLinearSegment(aStart, pLeft, 12);
  const tipArc = sampleQuadraticBezier(pLeft, control, pRight, 24).slice(1);
  const rightLine = sampleLinearSegment(pRight, bEnd, 12).slice(1);

  renderTextAlongCurve(ctx, [...leftLine, ...tipArc, ...rightLine], text, style);
}

export function drawFlatText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  angle: number,
  style: TextStyle,
  maxWidth?: number
): void {
  if (!text) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  if (maxWidth !== undefined && maxWidth > 0) {
    const measured =
      typeof ctx.measureText === "function" ? ctx.measureText(text).width : 0;
    if (measured > maxWidth && typeof ctx.scale === "function") {
      const scale = maxWidth / measured;
      ctx.scale(scale, scale);
    }
  }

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
  style: TextStyle,
  maxWidth?: number
): void {
  if (!text) return;
  const { x, y, angle } = computeEdgeTextTransform(p1, p2, inwardMargin);
  drawFlatText(ctx, text, x, y, angle, style, maxWidth);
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

    case "chamfer": {
      const cut = size * 0.18;
      const flatSpan = size - 2 * cut + 2 * Math.min(margin, cut);
      const safeMaxWidth = Math.max(flatSpan - margin * 0.8, size * 0.45);
      drawFlatText(ctx, textTop, 0, -dist, 0, style, safeMaxWidth);
      drawFlatText(ctx, textBottom, 0, dist, 0, style, safeMaxWidth);
      break;
    }

    case "arch": {
      drawCircularText(ctx, textTop, Math.max(dist, 10), true, style);
      const bottomMaxWidth = Math.max(size - margin * 2.4, size * 0.45);
      drawFlatText(ctx, textBottom, 0, dist, 0, style, bottomMaxWidth);
      break;
    }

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

    case "gem":
    case "gemFaceted": {
      const crownHeight = (GEM_COORDS.midLeft.y - GEM_COORDS.topLeft.y) * size;
      const t = Math.min(1, Math.max(0, margin / crownHeight));
      const topSpan = (GEM_COORDS.topRight.x - GEM_COORDS.topLeft.x) * size;
      const girdleSpan = (GEM_COORDS.midRight.x - GEM_COORDS.midLeft.x) * size;
      const spanAtY = topSpan + (girdleSpan - topSpan) * t;
      const topMaxWidth = Math.max(spanAtY - margin * 1.4, size * 0.34);
      const topY = (GEM_COORDS.topLeft.y - 0.5) * size + margin;

      drawFlatText(ctx, textTop, 0, topY, 0, style, topMaxWidth);

      const midLeft: Point = {
        x: (GEM_COORDS.midLeft.x - 0.5) * size,
        y: (GEM_COORDS.midLeft.y - 0.5) * size,
      };
      const bottom: Point = {
        x: (GEM_COORDS.bottom.x - 0.5) * size,
        y: (GEM_COORDS.bottom.y - 0.5) * size,
      };
      const midRight: Point = {
        x: (GEM_COORDS.midRight.x - 0.5) * size,
        y: (GEM_COORDS.midRight.y - 0.5) * size,
      };

      drawTextAlongRoundedV(
        ctx,
        midLeft,
        bottom,
        midRight,
        textBottom,
        margin,
        size,
        0.75,
        style
      );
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
      drawTextAlongRoundedV(
        ctx,
        topLeft,
        bottom,
        topRight,
        textBottom,
        margin,
        size,
        1.4,
        style
      );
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

export interface PerimeterSample {
  x: number;
  y: number;
  normalX: number;
  normalY: number;
  tangentAngle: number;
}

export interface BadgePlacementInput {
  progress: number;
  radialOffset: number;
  size: number;
  rotation: number;
  followBorderAngle: boolean;
  shadow: boolean;
}

export interface BadgeCanvasTransform {
  cx: number;
  cy: number;
  diameter: number;
  radius: number;
  angleRad: number;
}

export interface AvatarSceneLayout {
  scale: number;
  offset: number;
  badgeTransforms: BadgeCanvasTransform[];
}

interface PerimeterCacheEntry {
  points: Point[];
  cumLen: number[];
  totalLength: number;
}

const perimeterCache = new Map<string, PerimeterCacheEntry>();
const MAX_PERIMETER_CACHE = 36;

export function wrapProgress(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  const mod = progress % 1;
  return mod < 0 ? mod + 1 : mod;
}

function sampleArcClockwise(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
  steps: number
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const theta = startAngle + (endAngle - startAngle) * (i / steps);
    pts.push({
      x: cx + radius * Math.cos(theta),
      y: cy + radius * Math.sin(theta),
    });
  }
  return pts;
}

function appendSegment(target: Point[], segment: readonly Point[]): void {
  for (const pt of segment) {
    const last = target[target.length - 1];
    if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) > 1e-4) {
      target.push(pt);
    }
  }
}

/**
 * Returns a closed clockwise polyline tracing the exact outer boundary of `shape`
 * in canvas coordinates `[0..size]`, starting at 12 o'clock (top center).
 */
export function getShapePerimeterPoints(shape: Shape, size: number): Point[] {
  const half = size / 2;
  const pts: Point[] = [];

  switch (shape) {
    case "circle": {
      appendSegment(
        pts,
        sampleArcClockwise(
          half,
          half,
          half,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2,
          144
        )
      );
      break;
    }

    case "square": {
      const verts: Point[] = [
        { x: half, y: 0 },
        { x: size, y: 0 },
        { x: size, y: size },
        { x: 0, y: size },
        { x: 0, y: 0 },
        { x: half, y: 0 },
      ];
      appendSegment(pts, verts);
      break;
    }

    case "squircle": {
      const r = size * 0.22;
      appendSegment(pts, [
        { x: half, y: 0 },
        { x: size - r, y: 0 },
      ]);
      appendSegment(
        pts,
        sampleQuadraticBezier(
          { x: size - r, y: 0 },
          { x: size, y: 0 },
          { x: size, y: r },
          14
        )
      );
      appendSegment(pts, [{ x: size, y: size - r }]);
      appendSegment(
        pts,
        sampleQuadraticBezier(
          { x: size, y: size - r },
          { x: size, y: size },
          { x: size - r, y: size },
          14
        )
      );
      appendSegment(pts, [{ x: r, y: size }]);
      appendSegment(
        pts,
        sampleQuadraticBezier(
          { x: r, y: size },
          { x: 0, y: size },
          { x: 0, y: size - r },
          14
        )
      );
      appendSegment(pts, [{ x: 0, y: r }]);
      appendSegment(
        pts,
        sampleQuadraticBezier(
          { x: 0, y: r },
          { x: 0, y: 0 },
          { x: r, y: 0 },
          14
        )
      );
      appendSegment(pts, [{ x: half, y: 0 }]);
      break;
    }

    case "chamfer": {
      const cut = size * 0.18;
      appendSegment(pts, [
        { x: half, y: 0 },
        { x: size - cut, y: 0 },
        { x: size, y: cut },
        { x: size, y: size - cut },
        { x: size - cut, y: size },
        { x: cut, y: size },
        { x: 0, y: size - cut },
        { x: 0, y: cut },
        { x: cut, y: 0 },
        { x: half, y: 0 },
      ]);
      break;
    }

    case "arch": {
      appendSegment(
        pts,
        sampleArcClockwise(half, half, half, -Math.PI / 2, 0, 48)
      );
      appendSegment(pts, [
        { x: size, y: size },
        { x: 0, y: size },
        { x: 0, y: half },
      ]);
      appendSegment(
        pts,
        sampleArcClockwise(half, half, half, Math.PI, Math.PI * 1.5, 48)
      );
      break;
    }

    case "octagon": {
      const verts = regularPolygonPoints(8, half, Math.PI / 8, half, half);
      // Top flat edge is verts[5] -> verts[6]
      const topMid: Point = {
        x: (verts[5].x + verts[6].x) / 2,
        y: (verts[5].y + verts[6].y) / 2,
      };
      appendSegment(pts, [
        topMid,
        verts[6],
        verts[7],
        verts[0],
        verts[1],
        verts[2],
        verts[3],
        verts[4],
        verts[5],
        topMid,
      ]);
      break;
    }

    case "hexagon": {
      const verts = regularPolygonPoints(6, half, 0, half, half);
      // Top flat edge is verts[4] -> verts[5]
      const topMid: Point = {
        x: (verts[4].x + verts[5].x) / 2,
        y: (verts[4].y + verts[5].y) / 2,
      };
      appendSegment(pts, [
        topMid,
        verts[5],
        verts[0],
        verts[1],
        verts[2],
        verts[3],
        verts[4],
        topMid,
      ]);
      break;
    }

    case "hexagonVertical": {
      const verts = regularPolygonPoints(6, half, -Math.PI / 2, half, half);
      appendSegment(pts, [...verts, verts[0]]);
      break;
    }

    case "pentagon": {
      const verts = regularPolygonPoints(5, half, -Math.PI / 2, half, half);
      appendSegment(pts, [...verts, verts[0]]);
      break;
    }

    case "diamond": {
      appendSegment(pts, [
        { x: half, y: 0 },
        { x: size, y: half },
        { x: half, y: size },
        { x: 0, y: half },
        { x: half, y: 0 },
      ]);
      break;
    }

    case "gem":
    case "gemFaceted": {
      const topMid = {
        x: GEM_COORDS.topMid.x * size,
        y: GEM_COORDS.topMid.y * size,
      };
      appendSegment(pts, [
        topMid,
        { x: GEM_COORDS.topRight.x * size, y: GEM_COORDS.topRight.y * size },
        { x: GEM_COORDS.midRight.x * size, y: GEM_COORDS.midRight.y * size },
        { x: GEM_COORDS.bottom.x * size, y: GEM_COORDS.bottom.y * size },
        { x: GEM_COORDS.midLeft.x * size, y: GEM_COORDS.midLeft.y * size },
        { x: GEM_COORDS.topLeft.x * size, y: GEM_COORDS.topLeft.y * size },
        topMid,
      ]);
      break;
    }

    case "triangle": {
      appendSegment(pts, [
        { x: half, y: 0 },
        { x: size, y: size },
        { x: 0, y: size },
        { x: half, y: 0 },
      ]);
      break;
    }

    case "triangleInverted": {
      appendSegment(pts, [
        { x: half, y: 0 },
        { x: size, y: 0 },
        { x: half, y: size },
        { x: 0, y: 0 },
        { x: half, y: 0 },
      ]);
      break;
    }

    case "star": {
      const spikes = 5;
      const outerRadius = half;
      const innerRadius = half * 0.5;
      const step = Math.PI / spikes;
      const start = -Math.PI / 2;
      const verts: Point[] = [];
      for (let i = 0; i < spikes * 2; i++) {
        const radius = i % 2 === 0 ? outerRadius : innerRadius;
        const angle = start + i * step;
        verts.push({
          x: half + Math.cos(angle) * radius,
          y: half + Math.sin(angle) * radius,
        });
      }
      appendSegment(pts, [...verts, verts[0]]);
      break;
    }

    case "shield": {
      const topMid = { x: half, y: size * 0.06 };
      appendSegment(pts, [
        topMid,
        { x: size * 0.88, y: size * 0.06 },
        { x: size * 0.88, y: size * 0.48 },
      ]);
      appendSegment(
        pts,
        sampleCubicBezier(
          { x: size * 0.88, y: size * 0.48 },
          { x: size * 0.88, y: size * 0.74 },
          { x: size * 0.68, y: size * 0.89 },
          { x: half, y: size * 0.97 },
          24
        )
      );
      appendSegment(
        pts,
        sampleCubicBezier(
          { x: half, y: size * 0.97 },
          { x: size * 0.32, y: size * 0.89 },
          { x: size * 0.12, y: size * 0.74 },
          { x: size * 0.12, y: size * 0.48 },
          24
        )
      );
      appendSegment(pts, [{ x: size * 0.12, y: size * 0.06 }, topMid]);
      break;
    }

    case "heart": {
      const cleft = { x: half, y: size * 0.27 };
      appendSegment(
        pts,
        sampleCubicBezier(
          cleft,
          { x: half, y: size * 0.06 },
          { x: size * 0.88, y: size * 0.01 },
          { x: size * 0.95, y: size * 0.3 },
          28
        )
      );
      appendSegment(
        pts,
        sampleCubicBezier(
          { x: size * 0.95, y: size * 0.3 },
          { x: size, y: size * 0.56 },
          { x: size * 0.75, y: size * 0.78 },
          { x: half, y: size * 0.95 },
          28
        )
      );
      appendSegment(
        pts,
        sampleCubicBezier(
          { x: half, y: size * 0.95 },
          { x: size * 0.25, y: size * 0.78 },
          { x: 0, y: size * 0.56 },
          { x: size * 0.05, y: size * 0.3 },
          28
        )
      );
      appendSegment(
        pts,
        sampleCubicBezier(
          { x: size * 0.05, y: size * 0.3 },
          { x: size * 0.12, y: size * 0.01 },
          { x: half, y: size * 0.06 },
          cleft,
          28
        )
      );
      break;
    }

    case "badge": {
      const lobes = 12;
      const segments = 144;
      const baseRadius = size * 0.455;
      const amplitude = size * 0.045;
      const startAngle = -Math.PI / 2;
      const ring: Point[] = [];
      for (let i = 0; i <= segments; i++) {
        const theta = startAngle + (i / segments) * Math.PI * 2;
        const r = baseRadius + amplitude * Math.cos(lobes * theta);
        ring.push({
          x: half + r * Math.cos(theta),
          y: half + r * Math.sin(theta),
        });
      }
      appendSegment(pts, ring);
      break;
    }
  }

  // Ensure exact loop closure
  if (pts.length > 1) {
    const first = pts[0];
    const last = pts[pts.length - 1];
    if (Math.hypot(first.x - last.x, first.y - last.y) > 1e-4) {
      pts.push({ ...first });
    }
  }

  return pts;
}

function getPerimeterEntry(shape: Shape, size: number): PerimeterCacheEntry {
  const key = `${shape}:${size}`;
  const cached = perimeterCache.get(key);
  if (cached) return cached;

  const points = getShapePerimeterPoints(shape, size);
  const cumLen: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    const segLen = Math.hypot(
      points[i].x - points[i - 1].x,
      points[i].y - points[i - 1].y
    );
    cumLen.push(cumLen[i - 1] + segLen);
  }
  const totalLength = cumLen[cumLen.length - 1] || 1;
  const entry: PerimeterCacheEntry = { points, cumLen, totalLength };

  if (perimeterCache.size >= MAX_PERIMETER_CACHE) {
    const oldestKey = perimeterCache.keys().next().value;
    if (oldestKey !== undefined) perimeterCache.delete(oldestKey);
  }
  perimeterCache.set(key, entry);
  return entry;
}

function sampleEntryPointAtDistance(
  entry: PerimeterCacheEntry,
  dist: number
): Point {
  const wrapped =
    ((dist % entry.totalLength) + entry.totalLength) % entry.totalLength;
  const { points, cumLen } = entry;

  let lo = 1;
  let hi = cumLen.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cumLen[mid] < wrapped) lo = mid + 1;
    else hi = mid;
  }

  const segStart = cumLen[lo - 1];
  const segEnd = cumLen[lo];
  const ratio =
    segEnd > segStart ? (wrapped - segStart) / (segEnd - segStart) : 0;

  const pA = points[lo - 1];
  const pB = points[lo];
  return {
    x: pA.x + (pB.x - pA.x) * ratio,
    y: pA.y + (pB.y - pA.y) * ratio,
  };
}

/**
 * Samples position, outward unit normal, and tangent angle along the perimeter
 * of `shape` at normalized arc-length `progress` in `[0, 1)` (0 = top center,
 * clockwise).
 */
export function sampleShapePerimeter(
  shape: Shape,
  size: number,
  progress: number
): PerimeterSample {
  const entry = getPerimeterEntry(shape, size);
  const targetDist = wrapProgress(progress) * entry.totalLength;
  const pt = sampleEntryPointAtDistance(entry, targetDist);

  // Smooth tangent using small symmetric delta along the closed loop
  const delta = Math.max(size * 0.01, 2);
  const before = sampleEntryPointAtDistance(entry, targetDist - delta);
  const after = sampleEntryPointAtDistance(entry, targetDist + delta);

  const dx = after.x - before.x;
  const dy = after.y - before.y;
  const len = Math.hypot(dx, dy) || 1;
  const tx = dx / len;
  const ty = dy / len;

  // For clockwise traversal in Canvas 2D (+x right, +y down), outward normal is (ty, -tx)
  return {
    x: pt.x,
    y: pt.y,
    normalX: ty,
    normalY: -tx,
    tangentAngle: Math.atan2(ty, tx),
  };
}

/**
 * Projects any canvas coordinate `point` onto the closest point along the
 * perimeter of `shape`, returning normalized `progress` in `[0, 1)`.
 */
export function projectPointOntoShapePerimeter(
  shape: Shape,
  size: number,
  point: Point
): { progress: number; distance: number } {
  const entry = getPerimeterEntry(shape, size);
  const { points, cumLen, totalLength } = entry;

  let bestDistSq = Number.POSITIVE_INFINITY;
  let bestArcLen = 0;

  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const abLenSq = abx * abx + aby * aby;

    let t = 0;
    if (abLenSq > 1e-9) {
      t = ((point.x - a.x) * abx + (point.y - a.y) * aby) / abLenSq;
      t = Math.min(1, Math.max(0, t));
    }

    const projX = a.x + abx * t;
    const projY = a.y + aby * t;
    const dx = point.x - projX;
    const dy = point.y - projY;
    const distSq = dx * dx + dy * dy;

    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      bestArcLen = cumLen[i - 1] + Math.sqrt(abLenSq) * t;
    }
  }

  return {
    progress: wrapProgress(bestArcLen / totalLength),
    distance: Math.sqrt(bestDistSq),
  };
}

/**
 * Computes a badge's center, diameter, and rotation in logical avatar coordinates
 * `[0..exportSize]`.
 *
 * `radialOffset` uses intuitive radius-relative stops:
 * - `-100`: completely inside the shape boundary
 * - `0`: centered along the middle of the border strip
 * - `+100`: completely outside, touching the outer border edge
 */
export function computeBadgeCanvasTransform(
  badge: BadgePlacementInput,
  shape: Shape,
  exportSize: number,
  borderWidth: number
): BadgeCanvasTransform {
  const sample = sampleShapePerimeter(shape, exportSize, badge.progress);
  const diameter = Math.max(12, (exportSize * badge.size) / 100);
  const radius = diameter / 2;

  const bw = Math.max(0, borderWidth);
  const midOffset = -bw / 2;
  const inOffset = Math.min(-radius, -bw - radius * 0.15);
  const outOffset = radius;

  const u = badge.radialOffset / 100;
  const offsetPx =
    u < 0
      ? midOffset + -u * (inOffset - midOffset)
      : midOffset + u * (outOffset - midOffset);

  const cx = sample.x + sample.normalX * offsetPx;
  const cy = sample.y + sample.normalY * offsetPx;

  const baseAngle = badge.followBorderAngle
    ? normalizeReadableAngle(sample.tangentAngle)
    : 0;
  const angleRad = baseAngle + (badge.rotation * Math.PI) / 180;

  return { cx, cy, diameter, radius, angleRad };
}

export function getSoftBorderGlowMetrics(
  exportSize: number,
  borderWidth: number
): { strokeWidth: number; blurPx: number; overhang: number } {
  const bw = Math.max(0, borderWidth);
  if (bw === 0) {
    return { strokeWidth: 0, blurPx: 0, overhang: 0 };
  }
  const strokeWidth = bw * 1.1;
  const blurPx = Math.max(2, Math.min(bw * 0.36, exportSize * 0.08));
  const overhang = strokeWidth / 2 + blurPx * 2.1;
  return { strokeWidth, blurPx, overhang };
}

/**
 * Computes a uniform auto-fit scale and centering offset so that any border
 * badges or outer soft-glow halos protruding outside `[0..exportSize]`
 * remain 100% visible inside the exported square without ever being clipped.
 *
 * When nothing overhangs the square canvas bounds, `scale` is `1` and `offset` is `0`.
 */
export function computeAvatarSceneLayout(
  badges: readonly BadgePlacementInput[],
  shape: Shape,
  exportSize: number,
  borderWidth: number,
  isSoftGlowBorder = false
): AvatarSceneLayout {
  const glowOverhang = isSoftGlowBorder
    ? getSoftBorderGlowMetrics(exportSize, borderWidth).overhang
    : 0;

  if (badges.length === 0 && glowOverhang === 0) {
    return { scale: 1, offset: 0, badgeTransforms: [] };
  }

  const logicalTransforms = badges.map((badge) =>
    computeBadgeCanvasTransform(badge, shape, exportSize, borderWidth)
  );

  let maxOverhang = glowOverhang;
  for (let i = 0; i < badges.length; i++) {
    const t = logicalTransforms[i];
    const shadowPad = badges[i].shadow ? Math.ceil(t.diameter * 0.14) : 2;
    const reach = t.radius + shadowPad;

    const overLeft = Math.max(0, reach - t.cx);
    const overRight = Math.max(0, t.cx + reach - exportSize);
    const overTop = Math.max(0, reach - t.cy);
    const overBottom = Math.max(0, t.cy + reach - exportSize);

    maxOverhang = Math.max(
      maxOverhang,
      overLeft,
      overRight,
      overTop,
      overBottom
    );
  }

  const half = exportSize / 2;
  const scale = maxOverhang > 0 ? half / (half + maxOverhang) : 1;
  const offset = (exportSize * (1 - scale)) / 2;

  const badgeTransforms = logicalTransforms.map((t) => ({
    cx: offset + t.cx * scale,
    cy: offset + t.cy * scale,
    diameter: t.diameter * scale,
    radius: t.radius * scale,
    angleRad: t.angleRad,
  }));

  return { scale, offset, badgeTransforms };
}
