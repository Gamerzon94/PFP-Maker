import React, {
  useRef,
  useEffect,
  useState,
  useCallback,
  type ChangeEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { LanguageSelector } from "./LanguageSelector";

type Shape = "circle" | "square" | "triangle";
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

  const [textTop, setTextTop] = useState("");
  const [textBottom, setTextBottom] = useState("");
  const [fontSize, setFontSize] = useState(24);
  const [fontFamily, setFontFamily] = useState("Arial");
  const [textColor, setTextColor] = useState("#ffffff");
  const [textOutlineColor, setTextOutlineColor] = useState("#000000");
  const [textOutlineWidth, setTextOutlineWidth] = useState(0);
  const [isBold, setIsBold] = useState(true);
  const [isItalic, setIsItalic] = useState(false);

  const [gradientAngle, setGradientAngle] = useState<number>(45);
  const [borderOpacity, setBorderOpacity] = useState<number>(1);

  const addColor = () => setColors([...colors, "#ffffff"]);
  const removeColor = (index: number) => {
    const newColors = colors.filter((_, i) => i !== index);
    setColors(newColors);
  };
  const updateColor = (index: number, value: string) => {
    const newColors = [...colors];
    newColors[index] = value;
    setColors(newColors);
  };

  const hexToRGBA = (hex: string, alpha: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          setImgElement(img);
          setImage(img.src);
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

    const margin = borderWidth / 2;
    const createPath = (c: CanvasRenderingContext2D) => {
      c.beginPath();
      if (shape === "circle")
        c.arc(s / 2, s / 2, s / 2 - margin, 0, Math.PI * 2);
      else if (shape === "square")
        c.rect(margin, margin, s - borderWidth, s - borderWidth);
      else if (shape === "triangle") {
        c.moveTo(s / 2, margin);
        c.lineTo(s - margin, s - margin);
        c.lineTo(margin, s - margin);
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
    const fW = bW * zoom,
      fH = bH * zoom;
    ctx.drawImage(
      imgElement,
      (s - fW) / 2 + position.x,
      (s - fH) / 2 + position.y,
      fW,
      fH
    );
    ctx.restore();

    if (borderWidth > 0 && colors.length > 0) {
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
          const rgbaColor = hexToRGBA(col, borderOpacity);
          grad.addColorStop(i / (colors.length - 1), rgbaColor);
        });
        ctx.strokeStyle = grad;
      }

      ctx.lineWidth = borderWidth;
      ctx.lineJoin = "round";
      createPath(ctx);
      ctx.stroke();
    }

    if (shape === "circle" && borderWidth > 0) {
      ctx.save();
      ctx.translate(s / 2, s / 2);
      const fontStyle = `${isItalic ? "italic " : ""}${
        isBold ? "bold " : ""
      }${fontSize}px ${fontFamily}`;
      ctx.font = fontStyle;
      ctx.textAlign = "center";
      const radius = s / 2 - margin;

      const drawStyledText = (txt: string, isTop: boolean) => {
        if (!txt) return;
        const chars = txt.split("");
        const anglePerChar = (Math.PI * 0.8) / Math.max(chars.length, 1);
        ctx.save();
        if (isTop) ctx.rotate((-anglePerChar * (chars.length - 1)) / 2);
        else ctx.rotate(Math.PI - (anglePerChar * (chars.length - 1)) / 2);

        chars.forEach((char) => {
          ctx.save();
          ctx.translate(0, -radius);
          if (!isTop) ctx.rotate(Math.PI);
          if (textOutlineWidth > 0) {
            ctx.strokeStyle = textOutlineColor;
            ctx.lineWidth = textOutlineWidth;
            ctx.strokeText(char, 0, fontSize / 3);
          }
          ctx.fillStyle = textColor;
          ctx.fillText(char, 0, fontSize / 3);
          ctx.restore();
          ctx.rotate(anglePerChar);
        });
        ctx.restore();
      };

      drawStyledText(textTop, true);
      drawStyledText(textBottom, false);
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
    isBold,
    isItalic,
    filter,
    gradientAngle,
    borderOpacity,
  ]);

  useEffect(() => {
    draw();
  }, [draw]);

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6 max-w-7xl mx-auto bg-gray-900 text-white rounded-3xl shadow-2xl">
      <div className="w-full lg:w-96 space-y-4 overflow-y-auto max-h-[85vh] pr-2 custom-scrollbar">
        <p>{t("editor_title")}</p>
        <LanguageSelector />

        <div className="bg-gray-800 p-3 rounded-xl space-y-3">
          <label className="text-[10px] font-bold text-yellow-400">
            {t("upload_btn")}
          </label>
          <input
            type="file"
            onChange={handleFileChange}
            className="w-full text-xs"
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            className="w-full bg-gray-900 p-2 rounded text-xs"
          >
            <option value="none">{t("no_filter")}</option>
            <option value="grayscale(100%)">{t("gray_scale")}</option>
            <option value="sepia(100%)">{t("sepia")}</option>
            <option value="invert(100%)">{t("invert")}</option>
            <option value="contrast(150%)">{t("contrast")}</option>
            <option value="blur(5px)">{t("blur")}</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[10px] font-bold text-yellow-400">
              {t("shape")}
            </label>
            <select
              value={shape}
              onChange={(e) => setShape(e.target.value as Shape)}
              className="bg-gray-900 p-2 rounded text-xs"
            >
              <option value="circle">Círculo</option>
              <option value="square">Cuadrado</option>
              <option value="triangle">Triángulo</option>
            </select>
            <select
              value={exportSize}
              onChange={(e) => setExportSize(Number(e.target.value))}
              className="bg-gray-900 p-2 rounded text-xs"
            >
              <option value={400}>400px</option>
              <option value={700}>700px</option>
              <option value={1000}>1000px</option>
            </select>
          </div>
        </div>

        <div className="bg-gray-800 p-3 rounded-xl space-y-3">
          <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
            Transformación
          </label>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px]">
              <span>Zoom</span>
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
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <span className="text-[9px] text-gray-400 uppercase tracking-tighter">
                Pos. Horizontal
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
            </div>
            <div className="space-y-1">
              <span className="text-[9px] text-gray-400 uppercase tracking-tighter">
                Pos. Vertical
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
        </div>

        <div className="bg-gray-800 p-3 rounded-xl space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-bold text-pink-400 uppercase tracking-widest">
              Borde ({borderWidth}px)
            </label>
            <button
              onClick={() => setColors([])}
              className="text-[8px] bg-red-900/40 text-red-300 px-2 py-1 rounded"
            >
              Limpiar Colores
            </button>
          </div>
          <input
            type="range"
            min="0"
            max="120"
            value={borderWidth}
            onChange={(e) => setBorderWidth(Number(e.target.value))}
            className="w-full h-1"
          />

          <div className="flex flex-wrap gap-3">
            {colors.map((c, i) => (
              <div key={i} className="relative group">
                <input
                  type="color"
                  value={c}
                  onChange={(e) => updateColor(i, e.target.value)}
                  className="w-8 h-8 rounded-lg cursor-pointer border-2 border-gray-700"
                />
                <button
                  onClick={() => removeColor(i)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center shadow-lg"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              onClick={addColor}
              className="w-8 h-8 rounded-lg border-2 border-dashed border-gray-600 text-gray-500 hover:border-indigo-400 hover:text-indigo-400 transition-colors"
            >
              +
            </button>
          </div>
        </div>

        <div className="bg-gray-800 p-3 rounded-xl space-y-3">
          <label className="text-[10px] font-bold text-pink-400 uppercase tracking-widest">
            Orientación del Color: {gradientAngle}°
          </label>
          <input
            type="range"
            min="0"
            max="360"
            value={gradientAngle}
            onChange={(e) => setGradientAngle(Number(e.target.value))}
            className="w-full h-1 accent-pink-500"
          />
        </div>

        <div className="bg-gray-800 p-3 rounded-xl space-y-3">
          <label className="text-[10px] font-bold text-pink-400 uppercase tracking-widest">
            Opacidad del Borde: {Math.round(borderOpacity * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={borderOpacity}
            onChange={(e) => setBorderOpacity(Number(e.target.value))}
            className="w-full h-1 accent-pink-500"
          />
        </div>

        <div className="bg-gray-800 p-3 rounded-xl space-y-3">
          <label className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
            Personalizar Mensajes
          </label>
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Arriba..."
              value={textTop}
              onChange={(e) => setTextTop(e.target.value)}
              className="w-full bg-gray-900 p-2 rounded text-xs outline-none border border-gray-700 focus:border-emerald-500"
            />
            <input
              type="text"
              placeholder="Abajo..."
              value={textBottom}
              onChange={(e) => setTextBottom(e.target.value)}
              className="w-full bg-gray-900 p-2 rounded text-xs outline-none border border-gray-700 focus:border-emerald-500"
            />
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[10px]">
              <span>Tamaño de Fuente</span>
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
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="flex-[2] bg-gray-900 p-2 rounded text-xs border border-gray-700"
            >
              <option value="Arial">Arial</option>
              <option value="Impact">Impact</option>
              <option value="Courier New">Courier</option>
              <option value="Georgia">Georgia</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-[9px] text-gray-400">Color Letra</span>
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="w-full h-8 rounded border-0"
              />
            </div>
            <div className="space-y-1">
              <span className="text-[9px] text-gray-400">Borde Letra</span>
              <input
                type="color"
                value={textOutlineColor}
                onChange={(e) => setTextOutlineColor(e.target.value)}
                className="w-full h-8 rounded border-0"
              />
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[9px] text-gray-400">
              Grosor Borde Letra: {textOutlineWidth}px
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

        <button
          onClick={() => {
            const link = document.createElement("a");
            link.download = "mi_avatar_custom.png";
            link.href = canvasRef.current?.toDataURL("image/png") || "";
            link.click();
          }}
          className="w-full py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-xl font-black uppercase shadow-xl hover:scale-[1.01] transition-transform"
        >
          DESCARGAR RESULTADO
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center bg-black/40 rounded-3xl relative overflow-hidden min-h-[500px] border border-gray-800">
        <div className="absolute inset-0 bg-[url('/assets/carbon-fibre.png')] opacity-20"></div>
        {!image ? (
          <div className="text-gray-600 text-center z-10 font-mono text-xs tracking-widest animate-pulse">
            SISTEMA LISTO: ESPERANDO IMAGEN
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            className="max-w-[90%] h-auto drop-shadow-[0_0_50px_rgba(99,102,241,0.25)] z-10"
          />
        )}
      </div>
    </div>
  );
};
