import React, { useState, type ChangeEvent, type DragEvent } from "react";
import { useTranslation } from "react-i18next";
import type { EditorAction, Filter, Shape } from "@/state/editorReducer";
import { ALLOWED_IMAGE_ACCEPT } from "@/utils/fileValidation";

interface UploadAndStylePanelProps {
  hasImage: boolean;
  shape: Shape;
  exportSize: number;
  filter: Filter;
  isMirrored: boolean;
  onFileSelected: (file: File) => void;
  dispatch: React.Dispatch<EditorAction>;
}

const EXPORT_SIZES = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];

export const UploadAndStylePanel: React.FC<UploadAndStylePanelProps> = ({
  hasImage,
  shape,
  exportSize,
  filter,
  isMirrored,
  onFileSelected,
  dispatch,
}) => {
  const { t } = useTranslation();
  const [isDragging, setIsDragging] = useState(false);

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
            className={`flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-xl bg-gray-900/50 transition-all duration-300 text-center ${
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

      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="pfp-shape-select"
            className="text-[11px] text-gray-300"
          >
            {t("shape")}
          </label>
          <select
            id="pfp-shape-select"
            value={shape}
            onChange={(e) =>
              dispatch({
                type: "SET_FIELD",
                field: "shape",
                value: e.target.value as Shape,
              })
            }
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
        </div>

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
      </div>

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
            value={filter}
            onChange={(e) =>
              dispatch({
                type: "SET_FIELD",
                field: "filter",
                value: e.target.value as Filter,
              })
            }
            className="w-full bg-gray-900 p-2 rounded text-xs border border-gray-700"
          >
            <option value="none">{t("no_filter")}</option>
            <option value="grayscale(100%)">{t("gray_scale")}</option>
            <option value="sepia(100%)">{t("sepia")}</option>
            <option value="invert(100%)">{t("invert")}</option>
            <option value="contrast(150%)">{t("contrast")}</option>
            <option value="blur(5px)">{t("blur")}</option>
          </select>
        </div>

        <button
          type="button"
          aria-pressed={isMirrored}
          onClick={() => dispatch({ type: "TOGGLE_MIRROR" })}
          className={`px-3 py-2 rounded text-xs font-bold transition-colors cursor-pointer ${
            isMirrored
              ? "bg-indigo-600 text-white"
              : "bg-gray-700 text-gray-200 hover:bg-gray-600"
          }`}
        >
          {t("mirror")} ↔
        </button>
      </div>
    </div>
  );
};
