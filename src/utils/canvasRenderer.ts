import type {
  BorderBadge,
  BorderColorMode,
  ColorStop,
  EditorState,
} from "@/state/editorReducer";
import { buildCanvasFilter } from "@/utils/presets";
import {
  computeAvatarSceneLayout,
  computeBadgeCanvasTransform,
  createShapeInnerLinesPath,
  createShapePath,
  drawShapeTexts,
  getSoftBorderGlowMetrics,
} from "@/utils/shapes";

export {
  createShapeInnerLinesPath,
  createShapePath,
  splitGraphemes,
} from "@/utils/shapes";

const HEX_6_REGEX = /^#([0-9a-fA-F]{6})$/;
const HEX_3_REGEX = /^#([0-9a-fA-F]{3})$/;

export function hexToRGBA(hex: string, alpha: number): string {
  const safeAlpha = Number.isFinite(alpha)
    ? Math.min(1, Math.max(0, alpha))
    : 1;
  const trimmed = hex.trim();

  let r: number;
  let g: number;
  let b: number;

  if (HEX_6_REGEX.test(trimmed)) {
    r = parseInt(trimmed.slice(1, 3), 16);
    g = parseInt(trimmed.slice(3, 5), 16);
    b = parseInt(trimmed.slice(5, 7), 16);
  } else if (HEX_3_REGEX.test(trimmed)) {
    r = parseInt(trimmed[1] + trimmed[1], 16);
    g = parseInt(trimmed[2] + trimmed[2], 16);
    b = parseInt(trimmed[3] + trimmed[3], 16);
  } else {
    return `rgba(0, 0, 0, ${safeAlpha})`;
  }

  return `rgba(${r}, ${g}, ${b}, ${safeAlpha})`;
}

export function buildCanvasFont(
  fontFamily: string,
  fontSize: number,
  isBold: boolean,
  isItalic: boolean
): string {
  const safeFamily = fontFamily.replaceAll('"', "");
  return `${isItalic ? "italic " : ""}${isBold ? "bold " : ""}${fontSize}px "${safeFamily}"`;
}

function createBorderStrokeStyle(
  ctx: CanvasRenderingContext2D,
  size: number,
  colors: readonly ColorStop[],
  opacity: number,
  gradientAngle: number,
  colorMode: BorderColorMode = "gradient",
  repeat = 1,
  center: { x: number; y: number } = { x: size / 2, y: size / 2 },
  radius = size / 2
): string | CanvasGradient {
  if (colors.length === 1) {
    return hexToRGBA(colors[0].hex, opacity);
  }

  const reps = Math.max(1, Math.min(6, Math.round(repeat)));
  const angleRad = (gradientAngle * Math.PI) / 180;

  if (
    (colorMode === "segments" || colorMode === "conic") &&
    typeof ctx.createConicGradient === "function"
  ) {
    // Start at 12 o'clock when gradientAngle === 0
    const grad = ctx.createConicGradient(
      angleRad - Math.PI / 2,
      center.x,
      center.y
    );
    const total = colors.length * reps;

    if (colorMode === "segments") {
      for (let i = 0; i < total; i++) {
        const rgba = hexToRGBA(colors[i % colors.length].hex, opacity);
        grad.addColorStop(i / total, rgba);
        grad.addColorStop((i + 1) / total, rgba);
      }
    } else {
      // Seamless smooth conic ring: wrap final stop back to color[0]
      for (let i = 0; i <= total; i++) {
        const rgba = hexToRGBA(colors[i % colors.length].hex, opacity);
        grad.addColorStop(i / total, rgba);
      }
    }
    return grad;
  }

  const x1 = center.x - radius * Math.cos(angleRad);
  const y1 = center.y - radius * Math.sin(angleRad);
  const x2 = center.x + radius * Math.cos(angleRad);
  const y2 = center.y + radius * Math.sin(angleRad);

  const grad = ctx.createLinearGradient(x1, y1, x2, y2);

  if (colorMode === "stripes" || colorMode === "segments") {
    const total = colors.length * reps;
    for (let i = 0; i < total; i++) {
      const rgba = hexToRGBA(colors[i % colors.length].hex, opacity);
      grad.addColorStop(i / total, rgba);
      grad.addColorStop((i + 1) / total, rgba);
    }
    return grad;
  }

  colors.forEach((stop, i) => {
    grad.addColorStop(
      i / (colors.length - 1),
      hexToRGBA(stop.hex, opacity)
    );
  });
  return grad;
}

function createBadgeRingStyle(
  ctx: CanvasRenderingContext2D,
  radius: number,
  badge: BorderBadge,
  state: EditorState
): string | CanvasGradient {
  if (badge.frameStyle === "borderMatch" && state.colors.length > 0) {
    return createBorderStrokeStyle(
      ctx,
      radius * 2,
      state.colors,
      state.borderOpacity,
      state.gradientAngle,
      state.borderColorMode,
      state.borderPatternRepeat,
      { x: 0, y: 0 },
      radius
    );
  }

  return badge.frameColor;
}

function drawCenteredEmoji(
  ctx: CanvasRenderingContext2D,
  emoji: string,
  fontSize: number
): void {
  ctx.font = `${fontSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  let yOffset = 0;
  if (typeof ctx.measureText === "function") {
    const metrics = ctx.measureText(emoji);
    const ascent = metrics?.actualBoundingBoxAscent;
    const descent = metrics?.actualBoundingBoxDescent;
    if (
      typeof ascent === "number" &&
      typeof descent === "number" &&
      ascent + descent > 0
    ) {
      yOffset = (ascent - descent) / 2;
    }
  }

  ctx.fillStyle = "#ffffff";
  ctx.fillText(emoji, 0, yOffset);
}

function renderBorderBadges(
  ctx: CanvasRenderingContext2D,
  state: EditorState,
  activeBadges: readonly BorderBadge[],
  sceneScale: number,
  badgeImages?: ReadonlyMap<string, HTMLImageElement>
): void {
  if (activeBadges.length === 0) {
    return;
  }

  const s = state.exportSize;

  for (const badge of activeBadges) {
    const isEmoji = badge.kind === "emoji";
    const badgeImg =
      !isEmoji && badge.imageId ? badgeImages?.get(badge.imageId) : undefined;
    if (isEmoji && !badge.emoji) continue;
    if (!isEmoji && !badgeImg) continue;

    const { cx, cy, diameter, radius, angleRad } = computeBadgeCanvasTransform(
      badge,
      state.shape,
      s,
      state.borderWidth
    );

    const shadowBlur = Math.max(3, diameter * 0.12 * sceneScale);
    const shadowOffsetY = Math.max(1.5, diameter * 0.04 * sceneScale);

    ctx.save();
    ctx.globalAlpha = badge.opacity;
    ctx.translate(cx, cy);
    if (angleRad !== 0) {
      ctx.rotate(angleRad);
    }

    if (badge.frameStyle === "none") {
      if (badge.shadow) {
        ctx.shadowColor = "rgba(0, 0, 0, 0.48)";
        ctx.shadowBlur = shadowBlur;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = shadowOffsetY;
      }

      if (isEmoji && badge.emoji) {
        drawCenteredEmoji(ctx, badge.emoji, Math.round(diameter * 0.82));
      } else if (badgeImg) {
        const iw = badgeImg.naturalWidth || badgeImg.width || 1;
        const ih = badgeImg.naturalHeight || badgeImg.height || 1;
        const aspect = iw / ih;
        const drawW = aspect >= 1 ? diameter : diameter * aspect;
        const drawH = aspect >= 1 ? diameter / aspect : diameter;
        ctx.drawImage(badgeImg, -drawW / 2, -drawH / 2, drawW, drawH);
      }
    } else {
      const frameLineWidth =
        badge.frameWidth > 0 ? Math.max(1, (badge.frameWidth * s) / 400) : 0;
      const innerRadius = Math.max(2, radius - frameLineWidth / 2);

      // Backing disk casts a clean shadow behind the circular emblem
      ctx.save();
      if (badge.shadow) {
        ctx.shadowColor = "rgba(0, 0, 0, 0.48)";
        ctx.shadowBlur = shadowBlur;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = shadowOffsetY;
      }
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fillStyle = badge.frameBgColor || "#0f172a";
      ctx.fill();
      ctx.restore();

      // Clipped content inside the circular frame
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, innerRadius, 0, Math.PI * 2);
      ctx.clip();

      if (isEmoji && badge.emoji) {
        drawCenteredEmoji(ctx, badge.emoji, Math.round(innerRadius * 1.25));
      } else if (badgeImg) {
        const iw = badgeImg.naturalWidth || badgeImg.width || 1;
        const ih = badgeImg.naturalHeight || badgeImg.height || 1;
        const aspect = iw / ih;
        const coverDiameter = innerRadius * 2;
        const drawW = aspect >= 1 ? coverDiameter * aspect : coverDiameter;
        const drawH = aspect >= 1 ? coverDiameter : coverDiameter / aspect;
        ctx.drawImage(badgeImg, -drawW / 2, -drawH / 2, drawW, drawH);
      }
      ctx.restore();

      // Optional circular frame ring
      if (frameLineWidth > 0) {
        ctx.beginPath();
        ctx.arc(0, 0, innerRadius, 0, Math.PI * 2);
        ctx.strokeStyle = createBadgeRingStyle(ctx, radius, badge, state);
        ctx.lineWidth = frameLineWidth;
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}

let cachedFeatherCanvases:
  | [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement]
  | null = null;

function getFeatherCanvases(
  size: number
): [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement] | null {
  if (typeof document === "undefined") return null;

  if (!cachedFeatherCanvases) {
    cachedFeatherCanvases = [
      document.createElement("canvas"),
      document.createElement("canvas"),
      document.createElement("canvas"),
    ];
  }

  for (const c of cachedFeatherCanvases) {
    if (c.width !== size) c.width = size;
    if (c.height !== size) c.height = size;
  }

  return cachedFeatherCanvases;
}

function drawClippedPhotoLayer(
  ctx: CanvasRenderingContext2D,
  imgElement: HTMLImageElement,
  state: EditorState,
  s: number
): void {
  ctx.save();
  createShapePath(ctx, state.shape, s);
  ctx.clip();

  if (state.backgroundMode === "solid") {
    ctx.fillStyle = state.backgroundColor;
    ctx.fillRect(0, 0, s, s);
  }

  ctx.filter = buildCanvasFilter(state.adjustments);

  const imgWidth = imgElement.naturalWidth || imgElement.width || 1;
  const imgHeight = imgElement.naturalHeight || imgElement.height || 1;
  const ratio = imgWidth / imgHeight;

  let baseW = s;
  let baseH = s;
  if (ratio > 1) baseW = s * ratio;
  else baseH = s / ratio;

  const finalW = baseW * state.zoom;
  const finalH = baseH * state.zoom;

  ctx.translate(s / 2 + state.position.x, s / 2 + state.position.y);
  if (state.rotation !== 0) {
    ctx.rotate((state.rotation * Math.PI) / 180);
  }
  const scaleX = state.isMirrored ? -1 : 1;
  const scaleY = state.isFlippedV ? -1 : 1;
  if (scaleX !== 1 || scaleY !== 1) {
    ctx.scale(scaleX, scaleY);
  }
  ctx.drawImage(imgElement, -finalW / 2, -finalH / 2, finalW, finalH);
  ctx.restore();
}

function renderFeatheredPhotoLayer(
  ctx: CanvasRenderingContext2D,
  imgElement: HTMLImageElement,
  state: EditorState,
  s: number
): boolean {
  const canvases = getFeatherCanvases(s);
  if (!canvases) return false;

  const [photoCanvas, coreMaskCanvas, blurMaskCanvas] = canvases;
  const photoCtx = photoCanvas.getContext("2d");
  const coreCtx = coreMaskCanvas.getContext("2d");
  const blurCtx = blurMaskCanvas.getContext("2d");
  if (!photoCtx || !coreCtx || !blurCtx) return false;

  const feather = Math.min(state.borderWidth, s * 0.35);

  // 1. Render clipped photo layer into offscreen buffer
  photoCtx.save();
  photoCtx.globalCompositeOperation = "source-over";
  photoCtx.filter = "none";
  photoCtx.clearRect(0, 0, s, s);
  drawClippedPhotoLayer(photoCtx, imgElement, state, s);
  photoCtx.restore();

  // 2. Build uniformly inset core mask for ANY of the 18 shapes via destination-out stroke
  coreCtx.save();
  coreCtx.globalCompositeOperation = "source-over";
  coreCtx.filter = "none";
  coreCtx.clearRect(0, 0, s, s);
  createShapePath(coreCtx, state.shape, s);
  coreCtx.fillStyle = "#ffffff";
  coreCtx.fill();

  coreCtx.globalCompositeOperation = "destination-out";
  coreCtx.lineWidth = feather * 1.16;
  coreCtx.lineJoin = "round";
  coreCtx.strokeStyle = "#ffffff";
  createShapePath(coreCtx, state.shape, s);
  coreCtx.stroke();
  coreCtx.restore();

  // 3. Softly blur the inset core mask so alpha reaches ~0 right at the outer shape perimeter
  blurCtx.save();
  blurCtx.globalCompositeOperation = "source-over";
  blurCtx.clearRect(0, 0, s, s);
  blurCtx.filter = `blur(${Math.max(1, feather * 0.28).toFixed(2)}px)`;
  blurCtx.drawImage(coreMaskCanvas, 0, 0);
  blurCtx.restore();

  // 4. Mask the photo buffer and composite onto the main canvas
  photoCtx.save();
  photoCtx.filter = "none";
  photoCtx.globalCompositeOperation = "destination-in";
  photoCtx.drawImage(blurMaskCanvas, 0, 0);
  photoCtx.restore();

  ctx.drawImage(photoCanvas, 0, 0);
  return true;
}

let cachedPixelCanvases: [HTMLCanvasElement, HTMLCanvasElement] | null = null;

function getPixelLowResCanvases(
  grid: number
): [HTMLCanvasElement, HTMLCanvasElement] | null {
  if (typeof document === "undefined") return null;

  if (!cachedPixelCanvases) {
    cachedPixelCanvases = [
      document.createElement("canvas"),
      document.createElement("canvas"),
    ];
  }

  for (const c of cachedPixelCanvases) {
    if (c.width !== grid) c.width = grid;
    if (c.height !== grid) c.height = grid;
  }

  return cachedPixelCanvases;
}

function snapCanvasAlphaHard(
  ctx: CanvasRenderingContext2D,
  grid: number,
  threshold = 100
): void {
  if (
    typeof ctx.getImageData !== "function" ||
    typeof ctx.putImageData !== "function"
  ) {
    return;
  }
  const imgData = ctx.getImageData(0, 0, grid, grid);
  const data = imgData.data;
  for (let i = 3; i < data.length; i += 4) {
    data[i] = data[i] >= threshold ? 255 : 0;
  }
  ctx.putImageData(imgData, 0, 0);
}

function renderPixelatedPhotoLayer(
  ctx: CanvasRenderingContext2D,
  imgElement: HTMLImageElement,
  state: EditorState,
  s: number
): boolean {
  const fullCanvases = getFeatherCanvases(s);
  if (!fullCanvases) return false;

  const pixelBlock = Math.max(4, Math.round(s / 56));
  const grid = Math.max(24, Math.round(s / pixelBlock));
  const lowCanvases = getPixelLowResCanvases(grid);
  if (!lowCanvases) return false;

  const [photoCanvas] = fullCanvases;
  const [maskLow] = lowCanvases;
  const photoCtx = photoCanvas.getContext("2d");
  const maskCtx = maskLow.getContext("2d");
  if (!photoCtx || !maskCtx) return false;

  // 1. Render unclipped full-res photo into offscreen buffer
  photoCtx.save();
  photoCtx.globalCompositeOperation = "source-over";
  photoCtx.filter = "none";
  photoCtx.clearRect(0, 0, s, s);

  if (state.backgroundMode === "solid") {
    photoCtx.fillStyle = state.backgroundColor;
    photoCtx.fillRect(0, 0, s, s);
  }
  photoCtx.filter = buildCanvasFilter(state.adjustments);

  const imgWidth = imgElement.naturalWidth || imgElement.width || 1;
  const imgHeight = imgElement.naturalHeight || imgElement.height || 1;
  const ratio = imgWidth / imgHeight;
  let baseW = s;
  let baseH = s;
  if (ratio > 1) baseW = s * ratio;
  else baseH = s / ratio;
  const finalW = baseW * state.zoom;
  const finalH = baseH * state.zoom;

  photoCtx.translate(s / 2 + state.position.x, s / 2 + state.position.y);
  if (state.rotation !== 0) {
    photoCtx.rotate((state.rotation * Math.PI) / 180);
  }
  const scaleX = state.isMirrored ? -1 : 1;
  const scaleY = state.isFlippedV ? -1 : 1;
  if (scaleX !== 1 || scaleY !== 1) {
    photoCtx.scale(scaleX, scaleY);
  }
  photoCtx.drawImage(imgElement, -finalW / 2, -finalH / 2, finalW, finalH);
  photoCtx.restore();

  // 2. Build crisp 8-bit stepped shape mask on low-res grid
  maskCtx.save();
  maskCtx.globalCompositeOperation = "source-over";
  maskCtx.filter = "none";
  maskCtx.clearRect(0, 0, grid, grid);
  createShapePath(maskCtx, state.shape, grid);
  maskCtx.fillStyle = "#ffffff";
  maskCtx.fill();
  maskCtx.restore();
  snapCanvasAlphaHard(maskCtx, grid, 110);

  // 3. Mask the photo with crisp nearest-neighbor scaling
  photoCtx.save();
  photoCtx.filter = "none";
  photoCtx.globalCompositeOperation = "destination-in";
  photoCtx.imageSmoothingEnabled = false;
  photoCtx.drawImage(maskLow, 0, 0, s, s);
  photoCtx.restore();

  ctx.drawImage(photoCanvas, 0, 0);
  return true;
}

function renderPixelBorderLayer(
  ctx: CanvasRenderingContext2D,
  state: EditorState,
  s: number
): boolean {
  const pixelBlock = Math.max(4, Math.round(s / 56));
  const grid = Math.max(24, Math.round(s / pixelBlock));
  const lowCanvases = getPixelLowResCanvases(grid);
  if (!lowCanvases) return false;

  const [, borderLow] = lowCanvases;
  const bCtx = borderLow.getContext("2d");
  if (!bCtx) return false;

  const lowBorderWidth = Math.max(1.15, (state.borderWidth / s) * grid);

  bCtx.save();
  bCtx.globalCompositeOperation = "source-over";
  bCtx.filter = "none";
  bCtx.clearRect(0, 0, grid, grid);
  createShapePath(bCtx, state.shape, grid);
  bCtx.clip();

  if (createShapeInnerLinesPath(bCtx, state.shape, grid)) {
    bCtx.strokeStyle = createBorderStrokeStyle(
      bCtx,
      grid,
      state.colors,
      0.85,
      state.gradientAngle,
      state.borderColorMode,
      state.borderPatternRepeat
    );
    bCtx.lineWidth = Math.max(1, lowBorderWidth * 0.28);
    bCtx.stroke();
  }

  bCtx.strokeStyle = createBorderStrokeStyle(
    bCtx,
    grid,
    state.colors,
    1,
    state.gradientAngle,
    state.borderColorMode,
    state.borderPatternRepeat
  );
  bCtx.lineWidth = lowBorderWidth * 2;
  bCtx.lineJoin = "round";
  createShapePath(bCtx, state.shape, grid);
  bCtx.stroke();
  bCtx.restore();

  snapCanvasAlphaHard(bCtx, grid, 100);

  ctx.save();
  ctx.globalAlpha = state.borderOpacity;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(borderLow, 0, 0, s, s);
  ctx.restore();
  return true;
}

function renderDoubleBorderLayer(
  ctx: CanvasRenderingContext2D,
  state: EditorState,
  s: number
): boolean {
  const fullCanvases = getFeatherCanvases(s);
  if (!fullCanvases) return false;

  const [, bufCanvas] = fullCanvases;
  const bufCtx = bufCanvas.getContext("2d");
  if (!bufCtx) return false;

  const strokeStyle = createBorderStrokeStyle(
    bufCtx,
    s,
    state.colors,
    state.borderOpacity,
    state.gradientAngle,
    state.borderColorMode,
    state.borderPatternRepeat
  );

  const outerRing = Math.max(1.5, state.borderWidth * 0.36);
  const gapOuter = state.borderWidth * 0.66;

  bufCtx.save();
  bufCtx.globalCompositeOperation = "source-over";
  bufCtx.filter = "none";
  bufCtx.clearRect(0, 0, s, s);
  createShapePath(bufCtx, state.shape, s);
  bufCtx.clip();

  // Fill full band [0..W]
  bufCtx.strokeStyle = strokeStyle;
  bufCtx.lineWidth = state.borderWidth * 2;
  bufCtx.lineJoin = "round";
  createShapePath(bufCtx, state.shape, s);
  bufCtx.stroke();

  // Punch out [0..0.66*W] so only inner ring [0.66*W..W] remains
  bufCtx.globalCompositeOperation = "destination-out";
  bufCtx.strokeStyle = "#ffffff";
  bufCtx.lineWidth = gapOuter * 2;
  createShapePath(bufCtx, state.shape, s);
  bufCtx.stroke();

  // Paint crisp outer ring [0..0.36*W] on top
  bufCtx.globalCompositeOperation = "source-over";
  bufCtx.strokeStyle = strokeStyle;
  bufCtx.lineWidth = outerRing * 2;
  createShapePath(bufCtx, state.shape, s);
  bufCtx.stroke();
  bufCtx.restore();

  ctx.drawImage(bufCanvas, 0, 0);
  return true;
}

export function renderAvatar(
  canvas: HTMLCanvasElement,
  imgElement: HTMLImageElement,
  state: EditorState,
  options?: {
    forceOpaqueBackground?: boolean;
    badgeImages?: ReadonlyMap<string, HTMLImageElement>;
  }
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const s = state.exportSize;
  if (canvas.width !== s) canvas.width = s;
  if (canvas.height !== s) canvas.height = s;
  ctx.clearRect(0, 0, s, s);

  // Optional full-canvas opaque backdrop for JPEG exports (never scaled down)
  if (options?.forceOpaqueBackground) {
    ctx.save();
    ctx.fillStyle = state.backgroundColor;
    ctx.fillRect(0, 0, s, s);
    ctx.restore();
  }

  // Auto-fit scene transform when protruding border badges or outer soft-glow halos need breathing room
  const activeBadges = state.badges.filter((b) =>
    b.kind === "emoji"
      ? Boolean(b.emoji)
      : Boolean(b.imageId && options?.badgeImages?.has(b.imageId))
  );
  const isSoftGlow = state.borderStyle === "soft" && state.borderWidth > 0;
  const sceneLayout = computeAvatarSceneLayout(
    activeBadges,
    state.shape,
    s,
    state.borderWidth,
    isSoftGlow
  );
  const needsSceneFit = sceneLayout.scale < 0.9999;

  if (needsSceneFit) {
    ctx.save();
    ctx.translate(sceneLayout.offset, sceneLayout.offset);
    ctx.scale(sceneLayout.scale, sceneLayout.scale);
  }

  // 1. Clipped background + image layer (feathered for "fade", stepped for "pixel", smooth otherwise)
  const useFadeBorder =
    state.borderStyle === "fade" && state.borderWidth > 0;
  const usePixelBorder = state.borderStyle === "pixel";
  if (useFadeBorder) {
    if (!renderFeatheredPhotoLayer(ctx, imgElement, state, s)) {
      drawClippedPhotoLayer(ctx, imgElement, state, s);
    }
  } else if (usePixelBorder) {
    if (!renderPixelatedPhotoLayer(ctx, imgElement, state, s)) {
      drawClippedPhotoLayer(ctx, imgElement, state, s);
    }
  } else {
    drawClippedPhotoLayer(ctx, imgElement, state, s);
  }

  // 2. Border layer (+ decorative interior facet lines if applicable)
  if (
    state.borderStyle !== "fade" &&
    state.borderWidth > 0 &&
    state.colors.length > 0
  ) {
    if (state.borderStyle === "pixel") {
      if (!renderPixelBorderLayer(ctx, state, s)) {
        // Fallback for non-DOM test contexts
        ctx.save();
        createShapePath(ctx, state.shape, s);
        ctx.clip();
        ctx.strokeStyle = createBorderStrokeStyle(
          ctx,
          s,
          state.colors,
          state.borderOpacity,
          state.gradientAngle,
          state.borderColorMode,
          state.borderPatternRepeat
        );
        ctx.lineWidth = state.borderWidth * 2;
        createShapePath(ctx, state.shape, s);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // 2a. Interior decorative lines stay clipped inside the shape
      ctx.save();
      createShapePath(ctx, state.shape, s);
      ctx.clip();
      if (createShapeInnerLinesPath(ctx, state.shape, s)) {
        ctx.strokeStyle = createBorderStrokeStyle(
          ctx,
          s,
          state.colors,
          state.borderOpacity * 0.85,
          state.gradientAngle,
          state.borderColorMode,
          state.borderPatternRepeat
        );
        ctx.lineWidth = Math.max(
          1.5,
          Math.min(state.borderWidth * 0.22, s * 0.02)
        );
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();
      }

      // 2b. Outer border frame by style
      if (state.borderStyle === "solid") {
        ctx.strokeStyle = createBorderStrokeStyle(
          ctx,
          s,
          state.colors,
          state.borderOpacity,
          state.gradientAngle,
          state.borderColorMode,
          state.borderPatternRepeat
        );
        ctx.lineWidth = state.borderWidth * 2;
        ctx.lineJoin = "round";
        createShapePath(ctx, state.shape, s);
        ctx.stroke();
        ctx.restore();
      } else if (state.borderStyle === "dashed") {
        const dashLen = Math.max(8, Math.min(state.borderWidth * 1.15, s * 0.14));
        const gapLen = Math.max(6, Math.min(state.borderWidth * 0.75, s * 0.09));
        if (typeof ctx.setLineDash === "function") {
          ctx.setLineDash([dashLen, gapLen]);
        }
        ctx.strokeStyle = createBorderStrokeStyle(
          ctx,
          s,
          state.colors,
          state.borderOpacity,
          state.gradientAngle,
          state.borderColorMode,
          state.borderPatternRepeat
        );
        ctx.lineWidth = state.borderWidth * 2;
        ctx.lineCap = "butt";
        ctx.lineJoin = "miter";
        createShapePath(ctx, state.shape, s);
        ctx.stroke();
        ctx.restore();
      } else if (state.borderStyle === "double") {
        ctx.restore();
        if (!renderDoubleBorderLayer(ctx, state, s)) {
          ctx.save();
          createShapePath(ctx, state.shape, s);
          ctx.clip();
          ctx.strokeStyle = createBorderStrokeStyle(
            ctx,
            s,
            state.colors,
            state.borderOpacity,
            state.gradientAngle,
            state.borderColorMode,
            state.borderPatternRepeat
          );
          ctx.lineWidth = Math.max(1.5, state.borderWidth * 0.36) * 2;
          ctx.lineJoin = "round";
          createShapePath(ctx, state.shape, s);
          ctx.stroke();
          ctx.restore();
        }
      } else {
        // "soft": unclipped bidirectional glow radiating both inward and outward
        ctx.restore();
        const { strokeWidth, blurPx } = getSoftBorderGlowMetrics(
          s,
          state.borderWidth
        );
        const strokeStyle = createBorderStrokeStyle(
          ctx,
          s,
          state.colors,
          state.borderOpacity,
          state.gradientAngle,
          state.borderColorMode,
          state.borderPatternRepeat
        );
        const scaledBlur = Math.max(1.5, blurPx * sceneLayout.scale);
        const intensity = Math.min(
          1,
          Math.max(0, state.borderGlowIntensity / 100)
        );

        // Pass 1: Wide bidirectional soft halo (inward + outward)
        ctx.save();
        ctx.filter = `blur(${scaledBlur.toFixed(1)}px)`;
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = strokeWidth;
        ctx.lineJoin = "round";
        createShapePath(ctx, state.shape, s);
        ctx.stroke();
        ctx.restore();

        // Pass 2: Progressive center-core density
        if (intensity > 0) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, intensity * 1.15);
          ctx.filter = `blur(${Math.max(1, scaledBlur * 0.35).toFixed(1)}px)`;
          ctx.strokeStyle = strokeStyle;
          ctx.lineWidth = strokeWidth * (0.45 + 0.25 * intensity);
          ctx.lineJoin = "round";
          createShapePath(ctx, state.shape, s);
          ctx.stroke();
          ctx.restore();

          if (intensity > 0.35) {
            ctx.save();
            ctx.globalAlpha = Math.min(1, (intensity - 0.35) / 0.65);
            ctx.filter = `blur(${Math.max(0.8, scaledBlur * 0.14).toFixed(1)}px)`;
            ctx.strokeStyle = strokeStyle;
            ctx.lineWidth = strokeWidth * (0.28 + 0.22 * intensity);
            ctx.lineJoin = "round";
            createShapePath(ctx, state.shape, s);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    }
  }

  // 3. Text layer
  if (state.textTop || state.textBottom) {
    ctx.save();
    ctx.translate(s / 2, s / 2);

    ctx.font = buildCanvasFont(
      state.fontFamily,
      state.fontSize,
      state.isBold,
      state.isItalic
    );
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const margin =
      state.borderWidth > 0
        ? state.borderWidth / 2
        : Math.max(state.fontSize * 0.75, 16);

    drawShapeTexts(ctx, state.shape, s, margin, state.textTop, state.textBottom, {
      fillStyle: hexToRGBA(state.textColor, state.textOpacity),
      strokeStyle: hexToRGBA(state.textOutlineColor, state.textOpacity),
      outlineWidth: state.textOutlineWidth,
      fontSize: state.fontSize,
    });

    ctx.restore();
  }

  // 4. Optional border badges / decorations layer (unclipped by shape)
  renderBorderBadges(
    ctx,
    state,
    activeBadges,
    sceneLayout.scale,
    options?.badgeImages
  );

  if (needsSceneFit) {
    ctx.restore();
  }
}
