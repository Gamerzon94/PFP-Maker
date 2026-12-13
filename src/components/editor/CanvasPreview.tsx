import React, { useRef, useState, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";

interface CanvasPreviewProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  hasImage: boolean;
  exportSize: number;
  errorMessage: string | null;
  onDismissError: () => void;
  onPanDelta: (dx: number, dy: number) => void;
  onDownload: () => void;
}

export const CanvasPreview: React.FC<CanvasPreviewProps> = ({
  canvasRef,
  hasImage,
  exportSize,
  errorMessage,
  onDismissError,
  onPanDelta,
  onDownload,
}) => {
  const { t } = useTranslation();
  const [isPanning, setIsPanning] = useState(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!hasImage) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    setIsPanning(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!isPanning || !lastPointerRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = rect.width > 0 ? exportSize / rect.width : 1;
    const scaleY = rect.height > 0 ? exportSize / rect.height : 1;

    const dx = (e.clientX - lastPointerRef.current.x) * scaleX;
    const dy = (e.clientY - lastPointerRef.current.y) * scaleY;

    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    onPanDelta(dx, dy);
  };

  const endPan = (e: PointerEvent<HTMLCanvasElement>) => {
    if (isPanning && e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    lastPointerRef.current = null;
    setIsPanning(false);
  };

  return (
    <div className="flex-1 flex flex-col gap-4 min-w-0">
      {errorMessage && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 bg-red-950/90 border border-red-500/70 text-red-100 px-4 py-3 rounded-xl text-xs"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            aria-label={t("dismiss_error")}
            onClick={onDismissError}
            className="text-red-200 hover:text-white font-bold px-1.5 py-0.5 rounded cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      <div className="flex-1 flex items-center justify-center bg-black/40 rounded-3xl relative overflow-hidden min-h-[450px] lg:max-h-[600px] border border-gray-800">
        <div className="absolute inset-0 bg-[url('/assets/carbon-fibre.png')] opacity-20" />
        {!hasImage ? (
          <div className="text-gray-400 text-center z-10 font-mono text-xs tracking-widest animate-pulse px-4">
            {t("system_ready")}
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={t("canvas_aria_label")}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endPan}
            onPointerCancel={endPan}
            className={`w-[300px] h-[300px] md:w-[400px] md:h-[400px] object-contain drop-shadow-[0_0_50px_rgba(99,102,241,0.25)] z-10 touch-none select-none ${
              isPanning ? "cursor-grabbing" : "cursor-grab"
            }`}
          />
        )}
      </div>

      <button
        type="button"
        disabled={!hasImage}
        onClick={onDownload}
        className="w-full py-5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl font-black uppercase shadow-xl hover:scale-[1.01] transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer flex items-center justify-center gap-3"
      >
        <span aria-hidden="true" className="text-xl">
          💾
        </span>
        {t("download")}
      </button>
    </div>
  );
};
