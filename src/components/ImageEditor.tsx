import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  type ChangeEvent,
} from "react";
import { useTranslation } from "react-i18next";

type Shape =
  | "circle"
  | "square"
  | "triangle"
  | "triangleInverted"
  | "pentagon"
  | "hexagon"
  | "star";
type Filter =
  | "none"
  | "grayscale(100%)"
  | "sepia(100%)"
  | "invert(100%)"
  | "blur(5px)"
  | "contrast(150%)";

export const ImageEditor: React.FC<{ initialSize?: number }> = ({
  initialSize = 400,
}) => {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [imgElement, setImgElement] = useState<HTMLImageElement | null>(null);

  const [shape, setShape] = useState<Shape>("circle");
  const [colors, setColors] = useState<string[]>([
    "#6366f1",
    "#a855f7",
    "#ec4899",
  ]);
  const [exportSize, setExportSize] = useState<number>(initialSize);
  const [borderWidth, setBorderWidth] = useState<number>(40);
  const [filter, setFilter] = useState<Filter>("none");

  const [zoom, setZoom] = useState<number>(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isMirrored, setIsMirrored] = useState(false);

  const [textTop, setTextTop] = useState("");
  const [textBottom, setTextBottom] = useState("");
  const [fontSize, setFontSize] = useState(24);
  const [fontFamily, setFontFamily] = useState("Arial");
  const [textColor, setTextColor] = useState("#ffffff");
  const [textOutlineColor, setTextOutlineColor] = useState("#000000");
  const [textOutlineWidth, setTextOutlineWidth] = useState(0);
  const [textOpacity, setTextOpacity] = useState(1);
  const [isBold, setIsBold] = useState(true);
  const [isItalic, setIsItalic] = useState(false);

  const [gradientAngle, setGradientAngle] = useState<number>(45);
  const [borderOpacity, setBorderOpacity] = useState<number>(1);

  const AVAILABLE_FONTS = [
    "Arial",
    "Impact",
    "Roboto",
    "Montserrat",
    "Poppins",
    "Open Sans",
    "Oswald",
    "Anton",
    "Bangers",
    "Lobster",
    "Pacifico",
    "Dancing Script",
    "Courier New",
    "Pixelify Sans",
    "VT323",
  ];

  const hexToRGBA = (hex: string, alpha: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const autoCenter = () => {
    setPosition({ x: 0, y: 0 });
    setZoom(1);
  };

  const resetAll = () => {
    setShape("circle");
    setColors(["#6366f1", "#a855f7", "#ec4899"]);
    setBorderWidth(40);
    setFilter("none");
    setExportSize(initialSize);
    setIsMirrored(false);
    setTextTop("");
    setTextBottom("");
    setFontSize(24);
    setFontFamily("Arial");
    setTextColor("#ffffff");
    setTextOutlineColor("#000000");
    setIsBold(true);
    setIsItalic(false);
    setTextOutlineWidth(0);
    setTextOpacity(1);
    setBorderOpacity(1);
    setGradientAngle(45);
    autoCenter();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      if (!file.type.startsWith("image/")) {
        alert(t("error_invalid_file"));
        e.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          setImgElement(img);
          setImage(img.src);
          autoCenter();
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgElement) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const s = exportSize;
    canvas.width = s;
    canvas.height = s;
    ctx.clearRect(0, 0, s, s);

    const createPath = (c: CanvasRenderingContext2D) => {
      c.beginPath();
      if (shape === "circle") c.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2);
      else if (shape === "square") c.rect(0, 0, s, s);
      else if (shape === "triangle") {
        c.moveTo(s / 2, 0);
        c.lineTo(s, s);
        c.lineTo(0, s);
        c.closePath();
      } else if (shape === "triangleInverted") {
        c.moveTo(0, 0);
        c.lineTo(s, 0);
        c.lineTo(s / 2, s);
        c.closePath();
      } else if (shape === "pentagon") {
        const sides = 5;
        const step = (Math.PI * 2) / sides;
        const shift = (Math.PI / 180) * -18;
        for (let i = 0; i <= sides; i++) {
          const curStep = i * step + shift;
          const x = s / 2 + (s / 2) * Math.cos(curStep);
          const y = s / 2 + (s / 2) * Math.sin(curStep);
          if (i === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.closePath();
      } else if (shape === "hexagon") {
        const sides = 6;
        const step = (Math.PI * 2) / sides;
        for (let i = 0; i <= sides; i++) {
          const x = s / 2 + (s / 2) * Math.cos(i * step);
          const y = s / 2 + (s / 2) * Math.sin(i * step);
          if (i === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.closePath();
      } else if (shape === "star") {
        const spikes = 5;
        const outerRadius = s / 2;
        const innerRadius = s / 4;
        const cx = s / 2;
        const cy = s / 2;

        let rot = (Math.PI / 2) * 3;
        let x = cx;
        let y = cy;
        const step = Math.PI / spikes;

        c.moveTo(cx, cy - outerRadius);

        for (let i = 0; i < spikes; i++) {
          x = cx + Math.cos(rot) * outerRadius;
          y = cy + Math.sin(rot) * outerRadius;
          c.lineTo(x, y);
          rot += step;

          x = cx + Math.cos(rot) * innerRadius;
          y = cy + Math.sin(rot) * innerRadius;
          c.lineTo(x, y);
          rot += step;
        }
        c.closePath();
      }
    };

    ctx.save();
    createPath(ctx);
    ctx.clip();
    ctx.filter = filter;

    const ratio = imgElement.width / imgElement.height;
    let bW = s,
      bH = s;
    if (ratio > 1) bW = s * ratio;
    else bH = s / ratio;

    const fW = bW * zoom;
    const fH = bH * zoom;

    ctx.translate(s / 2 + position.x, s / 2 + position.y);
    if (isMirrored) ctx.scale(-1, 1);
    ctx.drawImage(imgElement, -fW / 2, -fH / 2, fW, fH);
    ctx.restore();

    if (borderWidth > 0 && colors.length > 0) {
      ctx.save();
      createPath(ctx);
      ctx.clip();

      const angleRad = (gradientAngle * Math.PI) / 180;
      const x1 = s / 2 - (s / 2) * Math.cos(angleRad);
      const y1 = s / 2 - (s / 2) * Math.sin(angleRad);
      const x2 = s / 2 + (s / 2) * Math.cos(angleRad);
      const y2 = s / 2 + (s / 2) * Math.sin(angleRad);

      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      if (colors.length === 1) {
        ctx.strokeStyle = hexToRGBA(colors[0], borderOpacity);
      } else {
        colors.forEach((col, i) => {
          grad.addColorStop(
            i / (colors.length - 1),
            hexToRGBA(col, borderOpacity)
          );
        });
        ctx.strokeStyle = grad;
      }

      ctx.lineWidth = borderWidth * 2;
      ctx.lineJoin = "round";
      createPath(ctx);
      ctx.stroke();
      ctx.restore();
    }

    if (borderWidth > 0 && (textTop || textBottom)) {
      ctx.save();
      ctx.translate(s / 2, s / 2);

      ctx.font = `${isItalic ? "italic " : ""}${
        isBold ? "bold " : ""
      }${fontSize}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const margin = borderWidth / 2;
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

        if (textOutlineWidth > 0) {
          ctx.strokeStyle = hexToRGBA(textOutlineColor, textOpacity);
          ctx.lineWidth = textOutlineWidth;
          ctx.lineJoin = "round";
          ctx.strokeText(txt, 0, 0);
        }

        ctx.fillStyle = hexToRGBA(textColor, textOpacity);
        ctx.fillText(txt, 0, 0);
        ctx.restore();
      };

      if (shape === "circle") {
        const textRadius = s / 2 - margin;
        const drawCircular = (txt: string, isTop: boolean) => {
          if (!txt) return;
          const chars = isTop ? txt.split("") : txt.split("").reverse();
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
            if (textOutlineWidth > 0) {
              ctx.strokeStyle = hexToRGBA(textOutlineColor, textOpacity);
              ctx.lineWidth = textOutlineWidth;
              ctx.strokeText(char, 0, 0);
            }
            ctx.fillStyle = hexToRGBA(textColor, textOpacity);
            ctx.fillText(char, 0, 0);
            ctx.restore();
            ctx.rotate(anglePerChar);
          });
          ctx.restore();
        };
        drawCircular(textTop, true);
        drawCircular(textBottom, false);
      } else if (shape === "square") {
        drawStyledTextFlat(textTop, 0, -dist, 0);
        drawStyledTextFlat(textBottom, 0, dist, 0);
      } else if (shape === "triangle") {
        drawStyledTextFlat(textTop, -dist * 0.6, dist * 0.35, -Math.PI / 3);
        drawStyledTextFlat(textBottom, dist * 0.6, dist * 0.35, Math.PI / 3);
      } else if (shape === "triangleInverted") {
        drawStyledTextFlat(textTop, -dist * 0.6, -dist * 0.35, Math.PI / 3);
        drawStyledTextFlat(textBottom, dist * 0.6, -dist * 0.35, -Math.PI / 3);
      } else if (shape === "pentagon") {
        drawStyledTextFlat(textTop, -dist * 0.55, -dist * 0.5, -Math.PI / 5);
        drawStyledTextFlat(textBottom, dist * 0.55, -dist * 0.5, Math.PI / 5);
      } else if (shape === "hexagon") {
        const apothem = (s / 2) * (Math.sqrt(3) / 2);
        drawStyledTextFlat(textTop, 0, -apothem + margin, 0);
        drawStyledTextFlat(textBottom, 0, apothem - margin, 0);
      } else if (shape === "star") {
        const r = s / 2;
        drawStyledTextFlat(textTop, -r * 0.17, -r * 0.47, -1.1);
        drawStyledTextFlat(textBottom, r * 0.17, -r * 0.47, 1.1);
      }

      ctx.restore();
    }
  }, [
    imgElement,
    shape,
    colors,
    exportSize,
    borderWidth,
    zoom,
    position,
    textTop,
    textBottom,
    fontSize,
    fontFamily,
    textColor,
    textOutlineColor,
    textOutlineWidth,
    textOpacity,
    isBold,
    isItalic,
    filter,
    gradientAngle,
    borderOpacity,
    isMirrored,
  ]);

  useEffect(() => {
    const loadFontAndDraw = async () => {
      const fontString = `${isItalic ? "italic " : ""}${
        isBold ? "bold " : ""
      }${fontSize}px "${fontFamily}"`;
      try {
        await document.fonts.load(fontString);
      } catch (e) {
        console.error("Error cargando fuente", e);
      }
      draw();
    };
    loadFontAndDraw();
  }, [draw, fontFamily, isBold, isItalic, fontSize]);

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6 max-w-7xl mx-auto bg-gray-900 text-white rounded-3xl shadow-2xl">
      {/* SECCIÓN IZQUIERDA: CONTROLES */}
      <div className="w-full lg:w-96 space-y-4 overflow-y-auto max-h-[85vh] pr-2 custom-scrollbar">
        <div className="flex justify-between items-center border-b border-gray-700 pb-2">
          <p className="text-xl font-black italic">{t("editor_title")}</p>
          <button
            onClick={resetAll}
            className="text-[10px] bg-red-600 px-2 py-1 rounded hover:bg-red-700 transition-colors uppercase font-bold"
          >
            {t("reset_btn")}
          </button>
        </div>

        {/* Grupo: Archivo y Forma */}
        <div className="bg-gray-800 p-4 rounded-xl space-y-4 border border-gray-700/50">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-yellow-400 uppercase tracking-widest block">
              {t("upload_btn")}
            </label>

            <div className="relative group">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
              />

              <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-600 rounded-xl bg-gray-900/50 group-hover:border-yellow-400 group-hover:bg-yellow-400/5 transition-all duration-300">
                <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">
                  📸
                </span>
                <span className="text-[11px] font-medium text-gray-400 group-hover:text-yellow-400 uppercase">
                  {image ? t("change_image") : t("select_file")}
                </span>
                {image && (
                  <span className="text-[9px] text-emerald-400 mt-1 font-mono">
                    ✓ {t("status_loaded")}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={shape}
              onChange={(e) => setShape(e.target.value as Shape)}
              className="w-full bg-gray-900 p-2 rounded text-xs border border-gray-700"
            >
              <option value="circle">{t("circle")}</option>
              <option value="square">{t("square")}</option>
              <option value="triangle">{t("triangle")}</option>
              <option value="triangleInverted">{t("triangleInverted")}</option>
              <option value="pentagon">{t("pentagon")}</option>
              <option value="hexagon">{t("hexagon")}</option>
              <option value="star">{t("star")}</option>
            </select>
            <select
              value={exportSize}
              onChange={(e) => setExportSize(Number(e.target.value))}
              className="w-full bg-gray-900 p-2 rounded text-xs border border-gray-700"
            >
              <option value={100}>100x100</option>
              <option value={200}>200x200</option>
              <option value={300}>300x300</option>
              <option value={400}>400x400</option>
              <option value={500}>500x500</option>
              <option value={600}>600x600</option>
              <option value={700}>700x700</option>
              <option value={800}>800x800</option>
              <option value={900}>900x900</option>
              <option value={1000}>1000x1000</option>
            </select>
          </div>
          <div className="flex gap-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as Filter)}
              className="flex-1 bg-gray-900 p-2 rounded text-xs border border-gray-700"
            >
              <option value="none">{t("no_filter")}</option>
              <option value="grayscale(100%)">{t("gray_scale")}</option>
              <option value="sepia(100%)">{t("sepia")}</option>
              <option value="invert(100%)">{t("invert")}</option>
              <option value="contrast(150%)">{t("contrast")}</option>
              <option value="blur(5px)">{t("blur")}</option>
            </select>
            <button
              onClick={() => setIsMirrored(!isMirrored)}
              className={`px-3 rounded text-[10px] font-bold transition-colors ${
                isMirrored ? "bg-indigo-600" : "bg-gray-700"
              }`}
            >
              {t("mirror")} ↔
            </button>
          </div>
        </div>

        {/* Grupo: Transformación */}
        <div className="bg-gray-800 p-3 rounded-xl space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
              {t("transformation")}
            </label>
            <button
              onClick={autoCenter}
              className="text-[9px] text-indigo-300 hover:underline italic"
            >
              {t("auto_center")}
            </button>
          </div>
          <div className="flex justify-between text-xs">
            <span>{t("zoom")}</span>
            <span>{Math.round(zoom * 100)}%</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="4"
            step="0.01"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full h-1"
          />
          <div className="grid grid-cols-2 gap-2">
            <span className="text-[9px] text-gray-400 tracking-tighter">
              {t("pos_h")}
            </span>
            <input
              type="range"
              min="-400"
              max="400"
              value={position.x}
              onChange={(e) =>
                setPosition((p) => ({ ...p, x: Number(e.target.value) }))
              }
              className="w-full h-1"
            />
            <span className="text-[9px] text-gray-400 tracking-tighter">
              {t("pos_v")}
            </span>
            <input
              type="range"
              min="-400"
              max="400"
              value={position.y}
              onChange={(e) =>
                setPosition((p) => ({ ...p, y: Number(e.target.value) }))
              }
              className="w-full h-1"
            />
          </div>
        </div>

        {/* Grupo: Borde */}
        <div className="bg-gray-800 p-3 rounded-xl space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px]">
                <span>{t("border")}</span>
                <span>{borderWidth}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="120"
                value={borderWidth}
                onChange={(e) => setBorderWidth(Number(e.target.value))}
                className="w-full h-1"
              />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px]">
                <span>{t("opacity")}</span>
                <span>{Math.round(borderOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={borderOpacity}
                onChange={(e) => setBorderOpacity(Number(e.target.value))}
                className="w-full h-1"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1"></div>
          <label className="text-[10px] font-bold tracking-widest">
            {t("rotate_border")}: {Math.round(gradientAngle)}°
          </label>
          <input
            type="range"
            min="0"
            max="360"
            value={gradientAngle}
            onChange={(e) => setGradientAngle(Number(e.target.value))}
            className="w-full h-1"
          />
          <div className="flex flex-wrap gap-2">
            {colors.map((c, i) => (
              <div key={i} className="relative group">
                <input
                  type="color"
                  value={c}
                  onChange={(e) => {
                    const n = [...colors];
                    n[i] = e.target.value;
                    setColors(n);
                  }}
                  className="w-7 h-7 rounded-lg border-2 border-gray-700"
                />
                <button
                  onClick={() =>
                    setColors(colors.filter((_, idx) => idx !== i))
                  }
                  className="absolute -top-1 -right-1 bg-red-500 text-[8px] w-3 h-3 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              onClick={() => setColors([...colors, "#ffffff"])}
              className="w-7 h-7 rounded-lg border-2 border-dashed border-gray-600 text-gray-500"
            >
              +
            </button>
          </div>
        </div>

        {/* Grupo: Mensajes */}
        <div className="bg-gray-800 p-3 rounded-xl space-y-3">
          <label className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
            {t("messages")}
          </label>
          <input
            type="text"
            placeholder={t("text_top_placeholder")}
            value={textTop}
            onChange={(e) => setTextTop(e.target.value)}
            className="w-full bg-gray-900 p-2 rounded text-xs border border-gray-700 focus:border-emerald-500 outline-none"
          />
          <input
            type="text"
            placeholder={t("text_bottom_placeholder")}
            value={textBottom}
            onChange={(e) => setTextBottom(e.target.value)}
            className="w-full bg-gray-900 p-2 rounded text-xs border border-gray-700 focus:border-emerald-500 outline-none"
          />
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px]">
                <span>{t("font_size")}</span>
                <span>{fontSize}px</span>
              </div>
              <input
                type="range"
                min="8"
                max="120"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full h-1"
              />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px]">
                <span>{t("text_opacity")}</span>
                <span>{Math.round(textOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={textOpacity}
                onChange={(e) => setTextOpacity(Number(e.target.value))}
                className="w-full h-1"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsBold(!isBold)}
              className={`flex-1 p-2 rounded text-xs font-bold ${
                isBold ? "bg-emerald-600" : "bg-gray-900"
              }`}
            >
              B
            </button>
            <button
              onClick={() => setIsItalic(!isItalic)}
              className={`flex-1 p-2 rounded text-xs italic ${
                isItalic ? "bg-emerald-600" : "bg-gray-900"
              }`}
            >
              I
            </button>
            <select
              title={t("select_font")}
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="flex-[2] bg-gray-900 p-2 rounded text-xs border border-gray-700"
              style={{ fontFamily: fontFamily }}
            >
              {AVAILABLE_FONTS.map((font) => (
                <option key={font} value={font} style={{ fontFamily: font }}>
                  {font}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px]">
                <span>{t("font_color")}</span>
              </div>
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="w-full h-7 rounded border-0"
                title="Color Letra"
              />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px]">
                <span>{t("text_outline_color")}</span>
              </div>
              <input
                type="color"
                value={textOutlineColor}
                onChange={(e) => setTextOutlineColor(e.target.value)}
                className="w-full h-7 rounded border-0"
                title="Color Borde Letra"
              />
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[9px] text-gray-400">
              {t("outline_width")}: {textOutlineWidth}px
            </span>
            <input
              type="range"
              min="0"
              max="15"
              step="0.5"
              value={textOutlineWidth}
              onChange={(e) => setTextOutlineWidth(Number(e.target.value))}
              className="w-full h-1"
            />
          </div>
        </div>
      </div>

      {/* SECCIÓN DERECHA: PREVISUALIZACIÓN Y DESCARGA */}
      <div className="flex-1 flex flex-col gap-6 min-w-0">
        {/* Contenedor del Canvas */}
        <div className="flex-1 flex items-center justify-center bg-black/40 rounded-3xl relative overflow-hidden min-h-[450px] lg:max-h-[600px] border border-gray-800">
          <div className="absolute inset-0 bg-[url('/assets/carbon-fibre.png')] opacity-20"></div>
          {!image ? (
            <div className="text-gray-600 text-center z-10 font-mono text-xs tracking-widest animate-pulse">
              {t("system_ready")}
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              className="w-[300px] h-[300px] md:w-[400px] md:h-[400px] object-contain drop-shadow-[0_0_50px_rgba(99,102,241,0.25)] z-10"
            />
          )}
        </div>

        {/* Botón de Descarga al pie de la previsualización */}
        <button
          onClick={() => {
            const link = document.createElement("a");
            link.download = t("file_name");
            link.href = canvasRef.current?.toDataURL("image/png") || "";
            link.click();
          }}
          className="w-full py-5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl font-black uppercase shadow-xl hover:scale-[1.01] transition-all active:scale-95 flex items-center justify-center gap-3"
        >
          <span className="text-xl">💾</span>
          {t("download")}
        </button>
      </div>
    </div>
  );
};
