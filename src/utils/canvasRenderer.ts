import type {
  BorderBadge,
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
  gradientAngle: number
): string | CanvasGradient {
  if (colors.length === 1) {
    return hexToRGBA(colors[0].hex, opacity);
  }

  const angleRad = (gradientAngle * Math.PI) / 180;
  const x1 = size / 2 - (size / 2) * Math.cos(angleRad);
  const y1 = size / 2 - (size / 2) * Math.sin(angleRad);
  const x2 = size / 2 + (size / 2) * Math.cos(angleRad);
  const y2 = size / 2 + (size / 2) * Math.sin(angleRad);

  const grad = ctx.createLinearGradient(x1, y1, x2, y2);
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
    if (state.colors.length === 1) {
      return hexToRGBA(state.colors[0].hex, state.borderOpacity);
    }
    const angleRad = (state.gradientAngle * Math.PI) / 180;
    const grad = ctx.createLinearGradient(
      -radius * Math.cos(angleRad),
      -radius * Math.sin(angleRad),
      radius * Math.cos(angleRad),
      radius * Math.sin(angleRad)
    );
    state.colors.forEach((stop, i) => {
      grad.addColorStop(
        i / (state.colors.length - 1),
        hexToRGBA(stop.hex, state.borderOpacity)
      );
    });
    return grad;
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

  // Auto-fit scene transform when protruding border badges need breathing room
  const activeBadges = state.badges.filter((b) =>
    b.kind === "emoji"
      ? Boolean(b.emoji)
      : Boolean(b.imageId && options?.badgeImages?.has(b.imageId))
  );
  const sceneLayout = computeAvatarSceneLayout(
    activeBadges,
    state.shape,
    s,
    state.borderWidth
  );
  const needsSceneFit = sceneLayout.scale < 0.9999;

  if (needsSceneFit) {
    ctx.save();
    ctx.translate(sceneLayout.offset, sceneLayout.offset);
    ctx.scale(sceneLayout.scale, sceneLayout.scale);
  }

  // 1. Clipped background + image layer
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

  // 2. Border layer (+ decorative interior facet lines if applicable)
  if (state.borderWidth > 0 && state.colors.length > 0) {
    ctx.save();
    createShapePath(ctx, state.shape, s);
    ctx.clip();

    // 2a. Interior decorative lines (drawn first so outer border joins cleanly on top)
    if (createShapeInnerLinesPath(ctx, state.shape, s)) {
      ctx.strokeStyle = createBorderStrokeStyle(
        ctx,
        s,
        state.colors,
        state.borderOpacity * 0.85,
        state.gradientAngle
      );
      ctx.lineWidth = Math.max(1.5, Math.min(state.borderWidth * 0.22, s * 0.02));
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.stroke();
    }

    // 2b. Outer border frame
    ctx.strokeStyle = createBorderStrokeStyle(
      ctx,
      s,
      state.colors,
      state.borderOpacity,
      state.gradientAngle
    );
    ctx.lineWidth = state.borderWidth * 2;
    ctx.lineJoin = "round";
    createShapePath(ctx, state.shape, s);
    ctx.stroke();
    ctx.restore();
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
