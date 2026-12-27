import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { useTranslation } from "react-i18next";
import type {
  BorderBadge,
  BorderStyle,
  ExportFormat,
  Shape,
} from "@/state/editorReducer";
import {
  computeAvatarSceneLayout,
  getShapePerimeterPoints,
  projectPointOntoShapePerimeter,
} from "@/utils/shapes";

interface CanvasPreviewProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  hasImage: boolean;
  shape?: Shape;
  borderStyle?: BorderStyle;
  borderWidth?: number;
  badges?: BorderBadge[];
  selectedBadgeId?: string | null;
  exportSize: number;
  exportFormat: ExportFormat;
  zoom: number;
  canUndo: boolean;
  canRedo: boolean;
  renderVersion: number;
  copiedFeedback: boolean;
  errorMessage: string | null;
  onDismissError: () => void;
  onPanDelta: (dx: number, dy: number) => void;
  onZoomAtPoint: (
    nextZoom: number,
    cursorOffsetX: number,
    cursorOffsetY: number
  ) => void;
  onZoomBy: (delta: number) => void;
  onRotateBy: (delta: number) => void;
  onAutoCenter: () => void;
  onSelectBadge?: (id: string | null) => void;
  onMoveBadge?: (id: string, progress: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onCopy: () => void;
  onDownload: () => void;
}

const SOCIAL_PREVIEW_SIZES = [36, 56, 80] as const;

export const CanvasPreview: React.FC<CanvasPreviewProps> = ({
  canvasRef,
  hasImage,
  shape = "circle",
  borderStyle = "solid",
  borderWidth = 40,
  badges = [],
  selectedBadgeId = null,
  exportSize,
  exportFormat,
  zoom,
  canUndo,
  canRedo,
  renderVersion,
  copiedFeedback,
  errorMessage,
  onDismissError,
  onPanDelta,
  onZoomAtPoint,
  onZoomBy,
  onRotateBy,
  onAutoCenter,
  onSelectBadge,
  onMoveBadge,
  onUndo,
  onRedo,
  onCopy,
  onDownload,
}) => {
  const { t } = useTranslation();
  const [isPanning, setIsPanning] = useState(false);
  const [isDraggingBadge, setIsDraggingBadge] = useState(false);
  const [hoveredBadgeId, setHoveredBadgeId] = useState<string | null>(null);
  const [socialTheme, setSocialTheme] = useState<"dark" | "light">("dark");

  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(
    new Map()
  );
  const draggingBadgeIdRef = useRef<string | null>(null);
  const lastPinchDistRef = useRef<number | null>(null);
  const zoomRef = useRef(zoom);
  const exportSizeRef = useRef(exportSize);
  const onZoomAtPointRef = useRef(onZoomAtPoint);

  const previewCanvasesRef = useRef<Array<HTMLCanvasElement | null>>([]);

  const sceneLayout = useMemo(
    () =>
      computeAvatarSceneLayout(
        badges,
        shape,
        exportSize,
        borderWidth,
        borderStyle === "soft" && borderWidth > 0
      ),
    [badges, shape, exportSize, borderWidth, borderStyle]
  );
  const sceneScaleRef = useRef(sceneLayout.scale);

  const badgeTransforms = useMemo(
    () =>
      badges.map((badge, idx) => ({
        badge,
        transform: sceneLayout.badgeTransforms[idx],
      })),
    [badges, sceneLayout]
  );

  const perimeterGuidePoints = useMemo(() => {
    if (!isDraggingBadge) return "";
    return getShapePerimeterPoints(shape, exportSize)
      .map((pt) => {
        const sx = sceneLayout.offset + pt.x * sceneLayout.scale;
        const sy = sceneLayout.offset + pt.y * sceneLayout.scale;
        return `${sx.toFixed(1)},${sy.toFixed(1)}`;
      })
      .join(" ");
  }, [isDraggingBadge, shape, exportSize, sceneLayout]);

  useEffect(() => {
    zoomRef.current = zoom;
    exportSizeRef.current = exportSize;
    onZoomAtPointRef.current = onZoomAtPoint;
    sceneScaleRef.current = sceneLayout.scale;
  }, [zoom, exportSize, onZoomAtPoint, sceneLayout.scale]);

  // Attach native non-passive wheel listener so mouse wheel zooms smoothly without scrolling page
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !hasImage) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const s = exportSizeRef.current;

      const scaleX = rect.width > 0 ? s / rect.width : 1;
      const scaleY = rect.height > 0 ? s / rect.height : 1;
      const sceneScale = sceneScaleRef.current || 1;

      const cursorOffsetX =
        ((e.clientX - (rect.left + rect.width / 2)) * scaleX) / sceneScale;
      const cursorOffsetY =
        ((e.clientY - (rect.top + rect.height / 2)) * scaleY) / sceneScale;

      const currentZoom = zoomRef.current;
      const factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
      const nextZoom = Number((currentZoom * factor).toFixed(2));

      onZoomAtPointRef.current(
        nextZoom === currentZoom
          ? currentZoom + (e.deltaY < 0 ? 0.05 : -0.05)
          : nextZoom,
        cursorOffsetX,
        cursorOffsetY
      );
    };

    canvas.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      canvas.removeEventListener("wheel", handleWheel);
    };
  }, [canvasRef, hasImage]);

  // Sync social mini previews from main canvas
  useEffect(() => {
    const source = canvasRef.current;
    if (!source || !hasImage) return;

    previewCanvasesRef.current.forEach((miniCanvas, idx) => {
      if (!miniCanvas) return;
      const px = SOCIAL_PREVIEW_SIZES[idx] * 2; // 2x retina crispness
      if (miniCanvas.width !== px) miniCanvas.width = px;
      if (miniCanvas.height !== px) miniCanvas.height = px;
      const ctx = miniCanvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, px, px);
      if (source.width > 0 && source.height > 0) {
        ctx.drawImage(source, 0, 0, px, px);
      }
    });
  }, [canvasRef, hasImage, renderVersion, socialTheme]);

  const getCanvasPoint = (
    canvas: HTMLCanvasElement,
    clientX: number,
    clientY: number
  ) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? exportSize / rect.width : 1;
    const scaleY = rect.height > 0 ? exportSize / rect.height : 1;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
      rect,
      scaleX,
      scaleY,
    };
  };

  const hitTestBadge = (
    canvasX: number,
    canvasY: number,
    isTouch: boolean
  ): string | null => {
    if (badgeTransforms.length === 0) return null;
    const minHitRadius = exportSize * (isTouch ? 0.085 : 0.045);

    for (let i = badgeTransforms.length - 1; i >= 0; i--) {
      const { badge, transform } = badgeTransforms[i];
      const hitRadius = Math.max(transform.radius, minHitRadius);
      if (
        Math.hypot(canvasX - transform.cx, canvasY - transform.cy) <= hitRadius
      ) {
        return badge.id;
      }
    }
    return null;
  };

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!hasImage) return;
    if (typeof e.currentTarget.setPointerCapture === "function") {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 1) {
      const { x, y } = getCanvasPoint(e.currentTarget, e.clientX, e.clientY);
      const hitId = hitTestBadge(x, y, e.pointerType === "touch");

      if (hitId) {
        draggingBadgeIdRef.current = hitId;
        setIsDraggingBadge(true);
        setIsPanning(false);
        onSelectBadge?.(hitId);
      } else {
        draggingBadgeIdRef.current = null;
        setIsDraggingBadge(false);
        setIsPanning(true);
      }
      lastPinchDistRef.current = null;
    } else if (activePointersRef.current.size === 2) {
      // Transition cleanly into pinch-zoom on touch devices
      draggingBadgeIdRef.current = null;
      setIsDraggingBadge(false);
      const [p1, p2] = Array.from(activePointersRef.current.values());
      lastPinchDistRef.current = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      setIsPanning(false);
    }
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const { x, y, rect, scaleX, scaleY } = getCanvasPoint(
      e.currentTarget,
      e.clientX,
      e.clientY
    );

    // Desktop hover feedback when no pointer is pressed
    if (!activePointersRef.current.has(e.pointerId)) {
      if (badges.length > 0 && e.pointerType !== "touch") {
        const hitId = hitTestBadge(x, y, false);
        if (hitId !== hoveredBadgeId) {
          setHoveredBadgeId(hitId);
        }
      }
      return;
    }

    const prev = activePointersRef.current.get(e.pointerId)!;
    const curr = { x: e.clientX, y: e.clientY };
    activePointersRef.current.set(e.pointerId, curr);

    if (activePointersRef.current.size === 1) {
      if (draggingBadgeIdRef.current) {
        const logicalX = (x - sceneLayout.offset) / sceneLayout.scale;
        const logicalY = (y - sceneLayout.offset) / sceneLayout.scale;
        const projected = projectPointOntoShapePerimeter(shape, exportSize, {
          x: logicalX,
          y: logicalY,
        });
        onMoveBadge?.(draggingBadgeIdRef.current, projected.progress);
      } else {
        const dx = ((curr.x - prev.x) * scaleX) / sceneLayout.scale;
        const dy = ((curr.y - prev.y) * scaleY) / sceneLayout.scale;
        onPanDelta(dx, dy);
      }
    } else if (activePointersRef.current.size === 2) {
      const [p1, p2] = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      if (lastPinchDistRef.current && lastPinchDistRef.current > 0) {
        const ratio = dist / lastPinchDistRef.current;
        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2;
        const offsetX =
          ((midX - (rect.left + rect.width / 2)) * scaleX) / sceneLayout.scale;
        const offsetY =
          ((midY - (rect.top + rect.height / 2)) * scaleY) / sceneLayout.scale;
        onZoomAtPoint(zoom * ratio, offsetX, offsetY);
      }
      lastPinchDistRef.current = dist;
    }
  };

  const endPointer = (e: PointerEvent<HTMLCanvasElement>) => {
    if (
      typeof e.currentTarget.hasPointerCapture === "function" &&
      e.currentTarget.hasPointerCapture(e.pointerId)
    ) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      lastPinchDistRef.current = null;
    }
    if (activePointersRef.current.size === 0) {
      draggingBadgeIdRef.current = null;
      setIsDraggingBadge(false);
      setIsPanning(false);
    }
  };

  const handleDoubleClick = (e: MouseEvent<HTMLCanvasElement>) => {
    if (!hasImage) return;
    const { x, y } = getCanvasPoint(e.currentTarget, e.clientX, e.clientY);
    if (hitTestBadge(x, y, false)) return;
    onAutoCenter();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (!hasImage) return;
    const step = e.shiftKey ? 20 : 5;
    switch (e.key) {
      case "ArrowUp":
        e.preventDefault();
        onPanDelta(0, -step);
        break;
      case "ArrowDown":
        e.preventDefault();
        onPanDelta(0, step);
        break;
      case "ArrowLeft":
        e.preventDefault();
        onPanDelta(-step, 0);
        break;
      case "ArrowRight":
        e.preventDefault();
        onPanDelta(step, 0);
        break;
      case "+":
      case "=":
        e.preventDefault();
        onZoomBy(0.1);
        break;
      case "-":
      case "_":
        e.preventDefault();
        onZoomBy(-0.1);
        break;
      case "0":
        e.preventDefault();
        onAutoCenter();
        break;
    }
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

      {/* Main Canvas Preview Container */}
      <div className="flex-1 flex flex-col items-center justify-center bg-black/40 rounded-3xl relative overflow-hidden min-h-[450px] lg:max-h-[600px] border border-gray-800 p-4">
        <div className="absolute inset-0 bg-[url('/assets/carbon-fibre.png')] opacity-20 pointer-events-none" />

        {/* Floating Quick Action Toolbar */}
        <div
          role="toolbar"
          aria-label={t("canvas_toolbar_label")}
          className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-0.5 sm:gap-1 max-w-[calc(100%-1.5rem)] overflow-x-auto bg-gray-900/90 backdrop-blur border border-gray-700/80 rounded-full px-2 sm:px-2.5 py-1 shadow-lg"
        >
          <button
            type="button"
            disabled={!canUndo}
            title={t("undo")}
            aria-label={t("undo")}
            onClick={onUndo}
            className="px-2 py-1 text-xs rounded-full hover:bg-gray-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            ↶
          </button>
          <button
            type="button"
            disabled={!canRedo}
            title={t("redo")}
            aria-label={t("redo")}
            onClick={onRedo}
            className="px-2 py-1 text-xs rounded-full hover:bg-gray-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            ↷
          </button>

          <span className="w-px h-4 bg-gray-700 mx-0.5" aria-hidden="true" />

          <button
            type="button"
            disabled={!hasImage}
            title={t("zoom_out")}
            aria-label={t("zoom_out")}
            onClick={() => onZoomBy(-0.15)}
            className="px-2 py-1 text-xs font-bold rounded-full hover:bg-gray-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            −
          </button>
          <span className="text-[11px] font-mono text-gray-200 w-11 text-center select-none">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            disabled={!hasImage}
            title={t("zoom_in")}
            aria-label={t("zoom_in")}
            onClick={() => onZoomBy(0.15)}
            className="px-2 py-1 text-xs font-bold rounded-full hover:bg-gray-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            +
          </button>

          <span className="w-px h-4 bg-gray-700 mx-0.5" aria-hidden="true" />

          <button
            type="button"
            disabled={!hasImage}
            title={t("rotate_left_90")}
            aria-label={t("rotate_left_90")}
            onClick={() => onRotateBy(-90)}
            className="px-2 py-1 text-xs rounded-full hover:bg-gray-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            ⟲
          </button>
          <button
            type="button"
            disabled={!hasImage}
            title={t("rotate_right_90")}
            aria-label={t("rotate_right_90")}
            onClick={() => onRotateBy(90)}
            className="px-2 py-1 text-xs rounded-full hover:bg-gray-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            ⟳
          </button>
          <button
            type="button"
            disabled={!hasImage}
            title={t("auto_center")}
            aria-label={t("auto_center")}
            onClick={onAutoCenter}
            className="px-2 py-1 text-xs rounded-full hover:bg-gray-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            ⌖
          </button>
        </div>

        {!hasImage ? (
          <div className="text-gray-400 text-center z-10 font-mono text-xs tracking-widest animate-pulse px-4 mt-8">
            {t("system_ready")}
          </div>
        ) : (
          <div className="relative mt-8 w-[min(300px,100%)] aspect-square md:w-[400px] md:h-[400px] z-10">
            <canvas
              ref={canvasRef}
              role="img"
              tabIndex={0}
              aria-label={t("canvas_aria_label")}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endPointer}
              onPointerCancel={endPointer}
              onPointerLeave={() => setHoveredBadgeId(null)}
              onDoubleClick={handleDoubleClick}
              onKeyDown={handleKeyDown}
              className={`w-full h-full block object-contain drop-shadow-[0_0_50px_rgba(99,102,241,0.25)] touch-none select-none focus:outline-none focus:ring-2 focus:ring-indigo-500/70 rounded-xl ${
                isDraggingBadge
                  ? "cursor-grabbing"
                  : hoveredBadgeId
                    ? "cursor-move"
                    : isPanning
                      ? "cursor-grabbing"
                      : "cursor-grab"
              }`}
            />

            {/* Non-exported interactive badge overlay (selection/hover & perimeter guide) */}
            {badgeTransforms.length > 0 && (
              <svg
                viewBox={`0 0 ${exportSize} ${exportSize}`}
                className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
                aria-hidden="true"
              >
                {isDraggingBadge && perimeterGuidePoints && (
                  <polyline
                    points={perimeterGuidePoints}
                    fill="none"
                    stroke="rgba(129, 140, 248, 0.55)"
                    strokeWidth={Math.max(1.5, exportSize * 0.005)}
                    strokeDasharray={`${exportSize * 0.018} ${exportSize * 0.014}`}
                  />
                )}
                {badgeTransforms.map(({ badge, transform }) => {
                  const isSelected = badge.id === selectedBadgeId;
                  const isHovered = badge.id === hoveredBadgeId;
                  if (!isSelected && !isHovered) return null;

                  const strokeW = Math.max(1.5, exportSize * 0.006);
                  const dash = `${exportSize * 0.016} ${exportSize * 0.012}`;
                  const ringRadius = transform.radius + strokeW * 1.2;

                  return (
                    <g key={badge.id}>
                      <circle
                        cx={transform.cx}
                        cy={transform.cy}
                        r={ringRadius}
                        fill="none"
                        stroke="rgba(0, 0, 0, 0.55)"
                        strokeWidth={strokeW * 1.8}
                      />
                      <circle
                        cx={transform.cx}
                        cy={transform.cy}
                        r={ringRadius}
                        fill="none"
                        stroke={isSelected ? "#818cf8" : "rgba(255,255,255,0.75)"}
                        strokeWidth={strokeW}
                        strokeDasharray={dash}
                      />
                    </g>
                  );
                })}
              </svg>
            )}
          </div>
        )}
      </div>

      {/* Live Social Size Preview Strip */}
      {hasImage && (
        <div className="bg-gray-800/80 border border-gray-700/60 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-gray-300 uppercase tracking-wider block">
              {t("social_preview_title")}
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                aria-pressed={socialTheme === "dark"}
                onClick={() => setSocialTheme("dark")}
                className={`px-2 py-0.5 text-[10px] rounded border cursor-pointer ${
                  socialTheme === "dark"
                    ? "bg-indigo-600 border-indigo-400 text-white"
                    : "bg-gray-900 border-gray-700 text-gray-400"
                }`}
              >
                {t("social_preview_dark")}
              </button>
              <button
                type="button"
                aria-pressed={socialTheme === "light"}
                onClick={() => setSocialTheme("light")}
                className={`px-2 py-0.5 text-[10px] rounded border cursor-pointer ${
                  socialTheme === "light"
                    ? "bg-indigo-600 border-indigo-400 text-white"
                    : "bg-gray-900 border-gray-700 text-gray-400"
                }`}
              >
                {t("social_preview_light")}
              </button>
            </div>
          </div>

          <div
            className={`flex items-end gap-4 px-4 py-2 rounded-xl border transition-colors ${
              socialTheme === "dark"
                ? "bg-slate-950 border-slate-800 text-slate-400"
                : "bg-slate-100 border-slate-300 text-slate-600"
            }`}
          >
            {SOCIAL_PREVIEW_SIZES.map((px, idx) => (
              <div key={px} className="flex flex-col items-center gap-1">
                <canvas
                  ref={(el) => {
                    previewCanvasesRef.current[idx] = el;
                  }}
                  style={{ width: px, height: px }}
                  aria-hidden="true"
                />
                <span className="text-[10px] font-mono">{px}px</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Export Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          disabled={!hasImage}
          onClick={onCopy}
          className="py-4 px-4 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-2xl font-bold uppercase text-xs shadow-lg transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
        >
          <span aria-hidden="true">{copiedFeedback ? "✓" : "📋"}</span>
          {copiedFeedback ? t("copied_clipboard") : t("copy_clipboard")}
        </button>

        <button
          type="button"
          disabled={!hasImage}
          onClick={onDownload}
          className="sm:col-span-2 py-4 px-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl font-black uppercase shadow-xl hover:scale-[1.01] transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer flex items-center justify-center gap-3"
        >
          <span aria-hidden="true" className="text-xl">
            💾
          </span>
          {t("download")} ({exportFormat.toUpperCase()})
        </button>
      </div>
    </div>
  );
};
