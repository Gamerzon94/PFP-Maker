import React, { useState, type ChangeEvent, type DragEvent } from "react";
import { useTranslation } from "react-i18next";
import type {
  EditorAction,
  ExportFormat,
  FilterPresetId,
  ImageAdjustments,
  Shape,
} from "@/state/editorReducer";
import { ALLOWED_IMAGE_ACCEPT } from "@/utils/fileValidation";
import { ShapePicker } from "./ShapePicker";

interface UploadAndStylePanelProps {
  hasImage: boolean;
  shape: Shape;
  exportSize: number;
  exportFormat: ExportFormat;
  filterPreset: FilterPresetId;
  adjustments: ImageAdjustments;
  isMirrored: boolean;
  isFlippedV: boolean;
  onFileSelected: (file: File) => void;
  dispatch: (action: EditorAction) => void;
}

const EXPORT_SIZES = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];

const FILTER_OPTIONS: ReadonlyArray<{
  id: FilterPresetId;
  labelKey:
    | "no_filter"
    | "gray_scale"
    | "sepia"
    | "vivid"
    | "vintage"
    | "cool"
    | "warm"
    | "contrast"
    | "invert"
    | "blur";
}> = [
  { id: "none", labelKey: "no_filter" },
  { id: "bw", labelKey: "gray_scale" },
  { id: "sepia", labelKey: "sepia" },
  { id: "vivid", labelKey: "vivid" },
  { id: "vintage", labelKey: "vintage" },
  { id: "cool", labelKey: "cool" },
  { id: "warm", labelKey: "warm" },
  { id: "contrast", labelKey: "contrast" },
  { id: "invert", labelKey: "invert" },
  { id: "blur", labelKey: "blur" },
];

export const UploadAndStylePanel: React.FC<UploadAndStylePanelProps> = ({
  hasImage,
  shape,
  exportSize,
  exportFormat,
  filterPreset,
  adjustments,
  isMirrored,
  isFlippedV,
  onFileSelected,
  dispatch,
}) => {
  const { t } = useTranslation();
  const [isDragging, setIsDragging] = useState(false);
  const [showFineTune, setShowFineTune] = useState(false);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    e.target.value = "";
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  return (
    <div className="bg-gray-800 p-4 rounded-xl space-y-4 border border-gray-700/50">
      <div className="space-y-2">
        <label
          htmlFor="pfp-file-input"
          className="text-xs font-bold text-yellow-400 uppercase tracking-widest block"
        >
          {t("upload_btn")}
        </label>

        <div
          className="relative group"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            id="pfp-file-input"
            type="file"
            accept={ALLOWED_IMAGE_ACCEPT}
            onChange={handleInputChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
          />

          <div
            className={`flex flex-col items-center justify-center p-3.5 border-2 border-dashed rounded-xl bg-gray-900/50 transition-all duration-300 text-center ${
              isDragging
                ? "border-yellow-400 bg-yellow-400/10"
                : "border-gray-600 group-hover:border-yellow-400 group-hover:bg-yellow-400/5"
            }`}
          >
            <span
              aria-hidden="true"
              className="text-2xl mb-1 group-hover:scale-110 transition-transform"
            >
              📸
            </span>
            <span className="text-xs font-medium text-gray-300 group-hover:text-yellow-400 uppercase">
              {hasImage ? t("change_image") : t("select_file")}
            </span>
            <span className="text-[11px] text-gray-400 mt-1">
              {t("drop_hint")}
            </span>
            {hasImage && (
              <span className="text-[11px] text-emerald-400 mt-1 font-mono">
                ✓ {t("status_loaded")}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Visual Shape Grid */}
      <ShapePicker
        value={shape}
        onChange={(nextShape) =>
          dispatch({ type: "SET_FIELD", field: "shape", value: nextShape })
        }
      />

      {/* Export Size & Format */}
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="pfp-size-select"
            className="text-[11px] text-gray-300"
          >
            {t("export_size")}
          </label>
          <select
            id="pfp-size-select"
            value={exportSize}
            onChange={(e) =>
              dispatch({
                type: "SET_FIELD",
                field: "exportSize",
                value: Number(e.target.value),
              })
            }
            className="w-full bg-gray-900 p-2 rounded text-xs border border-gray-700"
          >
            {EXPORT_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}x{size}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="pfp-format-select"
            className="text-[11px] text-gray-300"
          >
            {t("export_format")}
          </label>
          <select
            id="pfp-format-select"
            value={exportFormat}
            onChange={(e) =>
              dispatch({
                type: "SET_FIELD",
                field: "exportFormat",
                value: e.target.value as ExportFormat,
              })
            }
            className="w-full bg-gray-900 p-2 rounded text-xs border border-gray-700"
          >
            <option value="png">PNG</option>
            <option value="webp">WebP</option>
            <option value="jpeg">JPEG</option>
          </select>
        </div>
      </div>

      {/* Filter Preset + Flips */}
      <div className="space-y-2">
        <div className="flex gap-2 items-end">
          <div className="flex-1 flex flex-col gap-1">
            <label
              htmlFor="pfp-filter-select"
              className="text-[11px] text-gray-300"
            >
              {t("filter_label")}
            </label>
            <select
              id="pfp-filter-select"
              value={filterPreset}
              onChange={(e) =>
                dispatch({
                  type: "APPLY_FILTER_PRESET",
                  preset: e.target.value as FilterPresetId,
                })
              }
              className="w-full bg-gray-900 p-2 rounded text-xs border border-gray-700"
            >
              {FILTER_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {t(opt.labelKey)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            aria-pressed={isMirrored}
            title={t("mirror")}
            onClick={() => dispatch({ type: "TOGGLE_MIRROR" })}
            className={`px-2.5 py-2 rounded text-xs font-bold transition-colors cursor-pointer ${
              isMirrored
                ? "bg-indigo-600 text-white"
                : "bg-gray-700 text-gray-200 hover:bg-gray-600"
            }`}
          >
            ↔
          </button>

          <button
            type="button"
            aria-pressed={isFlippedV}
            title={t("flip_v")}
            onClick={() => dispatch({ type: "TOGGLE_FLIP_V" })}
            className={`px-2.5 py-2 rounded text-xs font-bold transition-colors cursor-pointer ${
              isFlippedV
                ? "bg-indigo-600 text-white"
                : "bg-gray-700 text-gray-200 hover:bg-gray-600"
            }`}
          >
            ↕
          </button>
        </div>

        {/* Fine-tune adjustments accordion */}
        <div className="pt-1">
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-expanded={showFineTune}
              onClick={() => setShowFineTune((prev) => !prev)}
              className="text-[11px] text-indigo-300 hover:text-indigo-200 font-medium cursor-pointer flex items-center gap-1"
            >
              <span>{showFineTune ? "▾" : "▸"}</span>
              <span>{t("fine_tune")}</span>
            </button>
            {showFineTune && (
              <button
                type="button"
                onClick={() => dispatch({ type: "RESET_ADJUSTMENTS" })}
                className="text-[11px] text-gray-400 hover:text-white underline cursor-pointer"
              >
                {t("reset_adjustments")}
              </button>
            )}
          </div>

          {showFineTune && (
            <div className="mt-2 space-y-2 bg-gray-900/60 p-2.5 rounded-lg border border-gray-700/60">
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-gray-300">
                  <label htmlFor="pfp-adj-brightness">{t("brightness")}</label>
                  <span>{adjustments.brightness}%</span>
                </div>
                <input
                  id="pfp-adj-brightness"
                  type="range"
                  min="50"
                  max="150"
                  value={adjustments.brightness}
                  onChange={(e) =>
                    dispatch({
                      type: "SET_ADJUSTMENT",
                      key: "brightness",
                      value: Number(e.target.value),
                    })
                  }
                  className="w-full h-1.5"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-gray-300">
                  <label htmlFor="pfp-adj-contrast">{t("contrast_adj")}</label>
                  <span>{adjustments.contrast}%</span>
                </div>
                <input
                  id="pfp-adj-contrast"
                  type="range"
                  min="50"
                  max="200"
                  value={adjustments.contrast}
                  onChange={(e) =>
                    dispatch({
                      type: "SET_ADJUSTMENT",
                      key: "contrast",
                      value: Number(e.target.value),
                    })
                  }
                  className="w-full h-1.5"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-gray-300">
                  <label htmlFor="pfp-adj-saturate">{t("saturation")}</label>
                  <span>{adjustments.saturate}%</span>
                </div>
                <input
                  id="pfp-adj-saturate"
                  type="range"
                  min="0"
                  max="200"
                  value={adjustments.saturate}
                  onChange={(e) =>
                    dispatch({
                      type: "SET_ADJUSTMENT",
                      key: "saturate",
                      value: Number(e.target.value),
                    })
                  }
                  className="w-full h-1.5"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-gray-300">
                  <label htmlFor="pfp-adj-blur">{t("blur_adj")}</label>
                  <span>{adjustments.blur}px</span>
                </div>
                <input
                  id="pfp-adj-blur"
                  type="range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={adjustments.blur}
                  onChange={(e) =>
                    dispatch({
                      type: "SET_ADJUSTMENT",
                      key: "blur",
                      value: Number(e.target.value),
                    })
                  }
                  className="w-full h-1.5"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
