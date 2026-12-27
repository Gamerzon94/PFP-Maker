import React, { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  createBadgeId,
  MAX_BADGES,
  type EditorAction,
} from "@/state/editorReducer";
import {
  createInitialHistoryState,
  historyReducer,
} from "@/state/historyReducer";
import { renderAvatar } from "@/utils/canvasRenderer";
import { validateImageFile } from "@/utils/fileValidation";
import { ensureFontLoaded } from "@/utils/fontLoader";
import { UploadAndStylePanel } from "./UploadAndStylePanel";
import { TransformPanel } from "./TransformPanel";
import { BorderPanel } from "./BorderPanel";
import { TextPanel } from "./TextPanel";
import { CanvasPreview } from "./CanvasPreview";

function isTextInputElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export const ImageEditor: React.FC<{ initialSize?: number }> = ({
  initialSize = 400,
}) => {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const badgeAssetsRef = useRef<
    Map<string, { img: HTMLImageElement; url: string }>
  >(new Map());
  const copiedTimerRef = useRef<number | null>(null);

  const [imgElement, setImgElement] = useState<HTMLImageElement | null>(null);
  const [badgeThumbnails, setBadgeThumbnails] = useState<
    Record<string, string>
  >({});
  const [badgeAssetVersion, setBadgeAssetVersion] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fontVersion, setFontVersion] = useState(0);
  const [renderVersion, setRenderVersion] = useState(0);
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const [history, dispatchHistory] = useReducer(
    historyReducer,
    initialSize,
    createInitialHistoryState
  );

  const state = history.present;
  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const dispatchEditor = useCallback((action: EditorAction) => {
    dispatchHistory({ type: "EDITOR", action });
  }, []);

  const maxPositionOffset = Math.round(
    state.exportSize * Math.max(1, state.zoom)
  );

  // Clean up object URLs & timers on unmount
  useEffect(() => {
    const assetsMap = badgeAssetsRef.current;
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      for (const asset of assetsMap.values()) {
        URL.revokeObjectURL(asset.url);
      }
      assetsMap.clear();
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const handleFileSelected = useCallback(
    (file: File) => {
      const validation = validateImageFile(file);
      if (!validation.ok) {
        setErrorMessage(
          validation.reason === "too_large"
            ? t("error_file_too_large")
            : t("error_invalid_file")
        );
        return;
      }

      setErrorMessage(null);
      const nextUrl = URL.createObjectURL(file);
      const img = new Image();

      img.onload = () => {
        if (objectUrlRef.current) {
          URL.revokeObjectURL(objectUrlRef.current);
        }
        objectUrlRef.current = nextUrl;
        setImgElement(img);
        dispatchEditor({ type: "AUTO_CENTER" });
      };

      img.onerror = () => {
        URL.revokeObjectURL(nextUrl);
        setErrorMessage(t("error_load_failed"));
      };

      img.src = nextUrl;
    },
    [dispatchEditor, t]
  );

  const handleBadgeFilesSelected = useCallback(
    (files: File[]) => {
      const remainingSlots = Math.max(0, MAX_BADGES - state.badges.length);
      if (remainingSlots === 0) return;

      const acceptedFiles = files.slice(0, remainingSlots);
      for (const file of acceptedFiles) {
        const validation = validateImageFile(file);
        if (!validation.ok) {
          setErrorMessage(
            validation.reason === "too_large"
              ? t("error_file_too_large")
              : t("error_invalid_file")
          );
          continue;
        }

        setErrorMessage(null);
        const nextUrl = URL.createObjectURL(file);
        const badgeImg = new Image();
        const imageId = createBadgeId();
        const cleanName = file.name.replace(/\.[^.]+$/, "") || "badge";

        badgeImg.onload = () => {
          badgeAssetsRef.current.set(imageId, { img: badgeImg, url: nextUrl });
          setBadgeThumbnails((prev) => ({ ...prev, [imageId]: nextUrl }));
          setBadgeAssetVersion((v) => v + 1);
          dispatchEditor({ type: "ADD_BADGE", imageId, name: cleanName });
        };

        badgeImg.onerror = () => {
          URL.revokeObjectURL(nextUrl);
          setErrorMessage(t("error_load_failed"));
        };

        badgeImg.src = nextUrl;
      }
    },
    [dispatchEditor, state.badges.length, t]
  );

  // Global paste (Ctrl+V) to load an image directly from clipboard
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of Array.from(items)) {
        if (item.kind === "file" && item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            handleFileSelected(file);
            return;
          }
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [handleFileSelected]);

  // Global Undo/Redo keyboard shortcuts (Ctrl/Cmd + Z / Y)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || isTextInputElement(e.target)) return;

      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        dispatchHistory({ type: "UNDO" });
      } else if (key === "y" || (key === "z" && e.shiftKey)) {
        e.preventDefault();
        dispatchHistory({ type: "REDO" });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Effect 1: Load self-hosted font ONLY when font-related state changes
  const hasText = Boolean(state.textTop || state.textBottom);
  useEffect(() => {
    if (!hasText) return;

    let cancelled = false;

    const load = async () => {
      try {
        await ensureFontLoaded(state.fontFamily, {
          fontSize: state.fontSize,
          isBold: state.isBold,
          isItalic: state.isItalic,
        });
        if (!cancelled) {
          setFontVersion((v) => v + 1);
        }
      } catch {
        // Fallback font will be used by canvas automatically
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [hasText, state.fontFamily, state.fontSize, state.isBold, state.isItalic]);

  // Effect 2: Redraw canvas via requestAnimationFrame when visual state, font, or badge assets change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgElement) return;

    const rafId = window.requestAnimationFrame(() => {
      const badgeImages = new Map<string, HTMLImageElement>();
      for (const [id, asset] of badgeAssetsRef.current.entries()) {
        badgeImages.set(id, asset.img);
      }
      renderAvatar(canvas, imgElement, state, { badgeImages });
      setRenderVersion((v) => v + 1);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [imgElement, state, fontVersion, badgeAssetVersion]);

  const handlePanDelta = useCallback(
    (dx: number, dy: number) => {
      dispatchEditor({ type: "PAN_BY", dx, dy, maxOffset: maxPositionOffset });
    },
    [dispatchEditor, maxPositionOffset]
  );

  const handleZoomAtPoint = useCallback(
    (nextZoom: number, cursorOffsetX: number, cursorOffsetY: number) => {
      dispatchEditor({
        type: "ZOOM_AT_POINT",
        nextZoom,
        cursorOffsetX,
        cursorOffsetY,
      });
    },
    [dispatchEditor]
  );

  const handleZoomBy = useCallback(
    (delta: number) => {
      dispatchEditor({ type: "ZOOM_BY", delta });
    },
    [dispatchEditor]
  );

  const handleRotateBy = useCallback(
    (delta: number) => {
      dispatchEditor({ type: "ROTATE_BY", delta });
    },
    [dispatchEditor]
  );

  const handleAutoCenter = useCallback(() => {
    dispatchEditor({ type: "AUTO_CENTER" });
  }, [dispatchEditor]);

  const handleSelectBadge = useCallback(
    (id: string | null) => {
      dispatchEditor({ type: "SELECT_BADGE", id });
    },
    [dispatchEditor]
  );

  const handleMoveBadge = useCallback(
    (id: string, progress: number) => {
      dispatchEditor({
        type: "UPDATE_BADGE",
        id,
        changes: { progress },
      });
    },
    [dispatchEditor]
  );

  const createExportCanvas = useCallback((): HTMLCanvasElement | null => {
    if (!imgElement) return null;
    if (state.exportFormat !== "jpeg") {
      return canvasRef.current;
    }
    const offscreen = document.createElement("canvas");
    const badgeImages = new Map<string, HTMLImageElement>();
    for (const [id, asset] of badgeAssetsRef.current.entries()) {
      badgeImages.set(id, asset.img);
    }
    renderAvatar(offscreen, imgElement, state, {
      forceOpaqueBackground: true,
      badgeImages,
    });
    return offscreen;
  }, [imgElement, state]);

  const handleDownload = useCallback(() => {
    const targetCanvas = createExportCanvas();
    if (!targetCanvas || !imgElement) return;

    const mimeType = `image/${state.exportFormat}`;
    const ext = state.exportFormat === "jpeg" ? "jpg" : state.exportFormat;
    const fileName = `${t("file_name")}.${ext}`;
    const quality = state.exportFormat === "png" ? undefined : 0.92;

    if (typeof targetCanvas.toBlob === "function") {
      targetCanvas.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.download = fileName;
          link.href = url;
          link.click();
          window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        },
        mimeType,
        quality
      );
      return;
    }

    const link = document.createElement("a");
    link.download = fileName;
    link.href = targetCanvas.toDataURL(mimeType, quality);
    link.click();
  }, [createExportCanvas, imgElement, state.exportFormat, t]);

  const handleCopyToClipboard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgElement) return;

    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard?.write ||
      typeof ClipboardItem === "undefined"
    ) {
      setErrorMessage(t("error_clipboard_unsupported"));
      return;
    }

    canvas.toBlob(async (blob) => {
      if (!blob) {
        setErrorMessage(t("error_clipboard_failed"));
        return;
      }
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob }),
        ]);
        setErrorMessage(null);
        setCopiedFeedback(true);
        if (copiedTimerRef.current !== null) {
          window.clearTimeout(copiedTimerRef.current);
        }
        copiedTimerRef.current = window.setTimeout(
          () => setCopiedFeedback(false),
          2000
        );
      } catch {
        setErrorMessage(t("error_clipboard_failed"));
      }
    }, "image/png");
  }, [imgElement, t]);

  return (
    <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 p-4 sm:p-6 max-w-7xl mx-auto bg-gray-900 text-white rounded-2xl sm:rounded-3xl shadow-2xl">
      {/* Left Column: Controls */}
      <div className="w-full lg:w-96 space-y-4 lg:overflow-y-auto lg:max-h-[85vh] lg:pr-2 custom-scrollbar">
        <div className="flex justify-between items-center gap-2 border-b border-gray-700 pb-2">
          <p className="text-lg font-black italic">{t("editor_title")}</p>
          <button
            type="button"
            onClick={() => dispatchEditor({ type: "RESET_ALL", initialSize })}
            className="text-[11px] shrink-0 bg-red-600 px-2.5 py-1.5 rounded hover:bg-red-700 transition-colors uppercase font-bold cursor-pointer"
          >
            {t("reset_btn")}
          </button>
        </div>

        <UploadAndStylePanel
          hasImage={Boolean(imgElement)}
          shape={state.shape}
          exportSize={state.exportSize}
          exportFormat={state.exportFormat}
          filterPreset={state.filterPreset}
          adjustments={state.adjustments}
          isMirrored={state.isMirrored}
          isFlippedV={state.isFlippedV}
          onFileSelected={handleFileSelected}
          dispatch={dispatchEditor}
        />

        <TransformPanel
          zoom={state.zoom}
          rotation={state.rotation}
          position={state.position}
          maxPositionOffset={maxPositionOffset}
          backgroundMode={state.backgroundMode}
          backgroundColor={state.backgroundColor}
          dispatch={dispatchEditor}
        />

        <BorderPanel
          borderStyle={state.borderStyle}
          borderColorMode={state.borderColorMode}
          borderPatternRepeat={state.borderPatternRepeat}
          borderWidth={state.borderWidth}
          borderGlowIntensity={state.borderGlowIntensity}
          borderOpacity={state.borderOpacity}
          gradientAngle={state.gradientAngle}
          colors={state.colors}
          badges={state.badges}
          selectedBadgeId={state.selectedBadgeId}
          badgeThumbnails={badgeThumbnails}
          onBadgeFilesSelected={handleBadgeFilesSelected}
          dispatch={dispatchEditor}
        />

        <TextPanel
          textTop={state.textTop}
          textBottom={state.textBottom}
          fontSize={state.fontSize}
          textOpacity={state.textOpacity}
          isBold={state.isBold}
          isItalic={state.isItalic}
          fontFamily={state.fontFamily}
          textColor={state.textColor}
          textOutlineColor={state.textOutlineColor}
          textOutlineWidth={state.textOutlineWidth}
          dispatch={dispatchEditor}
        />
      </div>

      {/* Right Column: Interactive Preview & Export */}
      <CanvasPreview
        canvasRef={canvasRef}
        hasImage={Boolean(imgElement)}
        shape={state.shape}
        borderStyle={state.borderStyle}
        borderWidth={state.borderWidth}
        badges={state.badges}
        selectedBadgeId={state.selectedBadgeId}
        exportSize={state.exportSize}
        exportFormat={state.exportFormat}
        zoom={state.zoom}
        canUndo={canUndo}
        canRedo={canRedo}
        renderVersion={renderVersion}
        copiedFeedback={copiedFeedback}
        errorMessage={errorMessage}
        onDismissError={() => setErrorMessage(null)}
        onPanDelta={handlePanDelta}
        onZoomAtPoint={handleZoomAtPoint}
        onZoomBy={handleZoomBy}
        onRotateBy={handleRotateBy}
        onAutoCenter={handleAutoCenter}
        onSelectBadge={handleSelectBadge}
        onMoveBadge={handleMoveBadge}
        onUndo={() => dispatchHistory({ type: "UNDO" })}
        onRedo={() => dispatchHistory({ type: "REDO" })}
        onCopy={handleCopyToClipboard}
        onDownload={handleDownload}
      />
    </div>
  );
};
