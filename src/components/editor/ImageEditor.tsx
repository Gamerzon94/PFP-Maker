import React, { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  createInitialEditorState,
  editorReducer,
} from "@/state/editorReducer";
import { renderAvatar } from "@/utils/canvasRenderer";
import { validateImageFile } from "@/utils/fileValidation";
import { ensureFontLoaded } from "@/utils/fontLoader";
import { UploadAndStylePanel } from "./UploadAndStylePanel";
import { TransformPanel } from "./TransformPanel";
import { BorderPanel } from "./BorderPanel";
import { TextPanel } from "./TextPanel";
import { CanvasPreview } from "./CanvasPreview";

export const ImageEditor: React.FC<{ initialSize?: number }> = ({
  initialSize = 400,
}) => {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const [imgElement, setImgElement] = useState<HTMLImageElement | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fontVersion, setFontVersion] = useState(0);

  const [state, dispatch] = useReducer(
    editorReducer,
    initialSize,
    createInitialEditorState
  );

  const maxPositionOffset = Math.round(
    state.exportSize * Math.max(1, state.zoom)
  );

  // Clean up object URL on unmount
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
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
        dispatch({ type: "AUTO_CENTER" });
      };

      img.onerror = () => {
        URL.revokeObjectURL(nextUrl);
        setErrorMessage(t("error_load_failed"));
      };

      img.src = nextUrl;
    },
    [t]
  );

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

  // Effect 2: Redraw canvas via requestAnimationFrame when visual state or font changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgElement) return;

    const rafId = window.requestAnimationFrame(() => {
      renderAvatar(canvas, imgElement, state);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [imgElement, state, fontVersion]);

  const handlePanDelta = useCallback(
    (dx: number, dy: number) => {
      dispatch({ type: "PAN_BY", dx, dy, maxOffset: maxPositionOffset });
    },
    [maxPositionOffset]
  );

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgElement) return;

    const fileName = t("file_name");

    if (typeof canvas.toBlob === "function") {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.download = fileName;
        link.href = url;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, "image/png");
      return;
    }

    const link = document.createElement("a");
    link.download = fileName;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }, [imgElement, t]);

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6 max-w-7xl mx-auto bg-gray-900 text-white rounded-3xl shadow-2xl">
      {/* Left Column: Controls */}
      <div className="w-full lg:w-96 space-y-4 overflow-y-auto max-h-[85vh] pr-2 custom-scrollbar">
        <div className="flex justify-between items-center gap-2 border-b border-gray-700 pb-2">
          <p className="text-lg font-black italic">{t("editor_title")}</p>
          <button
            type="button"
            onClick={() => dispatch({ type: "RESET_ALL", initialSize })}
            className="text-[11px] shrink-0 bg-red-600 px-2.5 py-1.5 rounded hover:bg-red-700 transition-colors uppercase font-bold cursor-pointer"
          >
            {t("reset_btn")}
          </button>
        </div>

        <UploadAndStylePanel
          hasImage={Boolean(imgElement)}
          shape={state.shape}
          exportSize={state.exportSize}
          filter={state.filter}
          isMirrored={state.isMirrored}
          onFileSelected={handleFileSelected}
          dispatch={dispatch}
        />

        <TransformPanel
          zoom={state.zoom}
          position={state.position}
          maxPositionOffset={maxPositionOffset}
          dispatch={dispatch}
        />

        <BorderPanel
          borderWidth={state.borderWidth}
          borderOpacity={state.borderOpacity}
          gradientAngle={state.gradientAngle}
          colors={state.colors}
          dispatch={dispatch}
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
          dispatch={dispatch}
        />
      </div>

      {/* Right Column: Preview & Download */}
      <CanvasPreview
        canvasRef={canvasRef}
        hasImage={Boolean(imgElement)}
        exportSize={state.exportSize}
        errorMessage={errorMessage}
        onDismissError={() => setErrorMessage(null)}
        onPanDelta={handlePanDelta}
        onDownload={handleDownload}
      />
    </div>
  );
};
