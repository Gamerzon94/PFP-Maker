import type { EditorState, Shape } from "@/state/editorReducer";

const HEX_6_REGEX = /^#([0-9a-fA-F]{6})$/;
const HEX_3_REGEX = /^#([0-9a-fA-F]{3})$/;

export function hexToRGBA(hex: string, alpha: number): string {
  const safeAlpha = Number.isFinite(alpha) ? Math.min(1, Math.max(0, alpha)) : 1;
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

export function splitGraphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, {
      granularity: "grapheme",
    });
    return Array.from(segmenter.segment(text), (seg) => seg.segment);
  }
  return Array.from(text);
}

export function createShapePath(
  c: CanvasRenderingContext2D,
  shape: Shape,
  size: number
): void {
  c.beginPath();
  if (shape === "circle") {
    c.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  } else if (shape === "square") {
    c.rect(0, 0, size, size);
  } else if (shape === "triangle") {
    c.moveTo(size / 2, 0);
    c.lineTo(size, size);
    c.lineTo(0, size);
    c.closePath();
  } else if (shape === "triangleInverted") {
    c.moveTo(0, 0);
    c.lineTo(size, 0);
    c.lineTo(size / 2, size);
    c.closePath();
  } else if (shape === "pentagon") {
    const sides = 5;
    const step = (Math.PI * 2) / sides;
    const shift = (Math.PI / 180) * -18;
    for (let i = 0; i <= sides; i++) {
      const curStep = i * step + shift;
      const x = size / 2 + (size / 2) * Math.cos(curStep);
      const y = size / 2 + (size / 2) * Math.sin(curStep);
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.closePath();
  } else if (shape === "hexagon") {
    const sides = 6;
    const step = (Math.PI * 2) / sides;
    for (let i = 0; i <= sides; i++) {
      const x = size / 2 + (size / 2) * Math.cos(i * step);
      const y = size / 2 + (size / 2) * Math.sin(i * step);
      if (i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.closePath();
  } else if (shape === "star") {
    const spikes = 5;
    const outerRadius = size / 2;
    const innerRadius = size / 4;
    const cx = size / 2;
    const cy = size / 2;

    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;

    c.moveTo(cx, cy - outerRadius);

    for (let i = 0; i < spikes; i++) {
      c.lineTo(
        cx + Math.cos(rot) * outerRadius,
        cy + Math.sin(rot) * outerRadius
      );
      rot += step;

      c.lineTo(
        cx + Math.cos(rot) * innerRadius,
        cy + Math.sin(rot) * innerRadius
      );
      rot += step;
    }
    c.closePath();
  }
}

export function renderAvatar(
  canvas: HTMLCanvasElement,
  imgElement: HTMLImageElement,
  state: EditorState
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const s = state.exportSize;
  if (canvas.width !== s) canvas.width = s;
  if (canvas.height !== s) canvas.height = s;
  ctx.clearRect(0, 0, s, s);

  // 1. Clipped image layer
  ctx.save();
  createShapePath(ctx, state.shape, s);
  ctx.clip();
  ctx.filter = state.filter;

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
  if (state.isMirrored) ctx.scale(-1, 1);
  ctx.drawImage(imgElement, -finalW / 2, -finalH / 2, finalW, finalH);
  ctx.restore();

  // 2. Border layer
  if (state.borderWidth > 0 && state.colors.length > 0) {
    ctx.save();
    createShapePath(ctx, state.shape, s);
    ctx.clip();

    if (state.colors.length === 1) {
      ctx.strokeStyle = hexToRGBA(state.colors[0].hex, state.borderOpacity);
    } else {
      const angleRad = (state.gradientAngle * Math.PI) / 180;
      const x1 = s / 2 - (s / 2) * Math.cos(angleRad);
      const y1 = s / 2 - (s / 2) * Math.sin(angleRad);
      const x2 = s / 2 + (s / 2) * Math.cos(angleRad);
      const y2 = s / 2 + (s / 2) * Math.sin(angleRad);

      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      state.colors.forEach((stop, i) => {
        grad.addColorStop(
          i / (state.colors.length - 1),
          hexToRGBA(stop.hex, state.borderOpacity)
        );
      });
      ctx.strokeStyle = grad;
    }

    ctx.lineWidth = state.borderWidth * 2;
    ctx.lineJoin = "round";
    createShapePath(ctx, state.shape, s);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Text layer (renders even when borderWidth === 0 using a safe margin)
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
      state.borderWidth > 0 ? state.borderWidth / 2 : Math.max(state.fontSize * 0.75, 16);
    const dist = s / 2 - margin;

    const drawStyledTextFlat = (
      txt: string,
      x: number,
      y: number,
      angle: number
    ) => {
      if (!txt) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      if (state.textOutlineWidth > 0) {
        ctx.strokeStyle = hexToRGBA(state.textOutlineColor, state.textOpacity);
        ctx.lineWidth = state.textOutlineWidth;
        ctx.lineJoin = "round";
        ctx.strokeText(txt, 0, 0);
      }

      ctx.fillStyle = hexToRGBA(state.textColor, state.textOpacity);
      ctx.fillText(txt, 0, 0);
      ctx.restore();
    };

    if (state.shape === "circle") {
      const textRadius = s / 2 - margin;
      const drawCircular = (txt: string, isTop: boolean) => {
        if (!txt) return;
        const graphemes = splitGraphemes(txt);
        const chars = isTop ? graphemes : graphemes.reverse();
        const anglePerChar = (Math.PI * 0.8) / Math.max(chars.length, 1);

        ctx.save();
        ctx.rotate(
          isTop
            ? (-anglePerChar * (chars.length - 1)) / 2
            : Math.PI - (anglePerChar * (chars.length - 1)) / 2
        );
        chars.forEach((char) => {
          ctx.save();
          ctx.translate(0, -textRadius);
          if (!isTop) ctx.rotate(Math.PI);
          if (state.textOutlineWidth > 0) {
            ctx.strokeStyle = hexToRGBA(
              state.textOutlineColor,
              state.textOpacity
            );
            ctx.lineWidth = state.textOutlineWidth;
            ctx.lineJoin = "round";
            ctx.strokeText(char, 0, 0);
          }
          ctx.fillStyle = hexToRGBA(state.textColor, state.textOpacity);
          ctx.fillText(char, 0, 0);
          ctx.restore();
          ctx.rotate(anglePerChar);
        });
        ctx.restore();
      };
      drawCircular(state.textTop, true);
      drawCircular(state.textBottom, false);
    } else if (state.shape === "square") {
      drawStyledTextFlat(state.textTop, 0, -dist, 0);
      drawStyledTextFlat(state.textBottom, 0, dist, 0);
    } else if (state.shape === "triangle") {
      drawStyledTextFlat(state.textTop, -dist * 0.6, dist * 0.35, -Math.PI / 3);
      drawStyledTextFlat(
        state.textBottom,
        dist * 0.6,
        dist * 0.35,
        Math.PI / 3
      );
    } else if (state.shape === "triangleInverted") {
      drawStyledTextFlat(state.textTop, -dist * 0.6, -dist * 0.35, Math.PI / 3);
      drawStyledTextFlat(
        state.textBottom,
        dist * 0.6,
        -dist * 0.35,
        -Math.PI / 3
      );
    } else if (state.shape === "pentagon") {
      drawStyledTextFlat(
        state.textTop,
        -dist * 0.55,
        -dist * 0.5,
        -Math.PI / 5
      );
      drawStyledTextFlat(
        state.textBottom,
        dist * 0.55,
        -dist * 0.5,
        Math.PI / 5
      );
    } else if (state.shape === "hexagon") {
      const apothem = (s / 2) * (Math.sqrt(3) / 2);
      drawStyledTextFlat(state.textTop, 0, -apothem + margin, 0);
      drawStyledTextFlat(state.textBottom, 0, apothem - margin, 0);
    } else if (state.shape === "star") {
      const r = s / 2;
      drawStyledTextFlat(state.textTop, -r * 0.17, -r * 0.47, -1.1);
      drawStyledTextFlat(state.textBottom, r * 0.17, -r * 0.47, 1.1);
    }

    ctx.restore();
  }
}
