import React from "react";
import { useTranslation } from "react-i18next";
import type {
  BackgroundMode,
  EditorAction,
  Position,
} from "@/state/editorReducer";

interface TransformPanelProps {
  zoom: number;
  rotation: number;
  position: Position;
  maxPositionOffset: number;
  backgroundMode: BackgroundMode;
  backgroundColor: string;
  dispatch: (action: EditorAction) => void;
}

export const TransformPanel: React.FC<TransformPanelProps> = ({
  zoom,
  rotation,
  position,
  maxPositionOffset,
  backgroundMode,
  backgroundColor,
  dispatch,
}) => {
  const { t } = useTranslation();

  return (
    <div className="bg-gray-800 p-3 rounded-xl space-y-3 border border-gray-700/50">
      <div className="flex justify-between items-center">
        <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
          {t("transformation")}
        </span>
        <button
          type="button"
          onClick={() => dispatch({ type: "AUTO_CENTER" })}
          className="text-xs text-indigo-300 hover:underline italic cursor-pointer"
        >
          {t("auto_center")}
        </button>
      </div>

      {/* Zoom */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <label htmlFor="pfp-zoom-range">{t("zoom")}</label>
          <span>{Math.round(zoom * 100)}%</span>
        </div>
        <input
          id="pfp-zoom-range"
          type="range"
          min="0.1"
          max="4"
          step="0.01"
          value={zoom}
          onChange={(e) =>
            dispatch({
              type: "SET_FIELD",
              field: "zoom",
              value: Number(e.target.value),
            })
          }
          className="w-full h-1.5"
        />
      </div>

      {/* Rotation */}
      <div className="space-y-1">
        <div className="flex justify-between items-center text-xs">
          <label htmlFor="pfp-rotation-range">{t("rotation")}</label>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              title={t("rotate_left_90")}
              aria-label={t("rotate_left_90")}
              onClick={() => dispatch({ type: "ROTATE_BY", delta: -90 })}
              className="px-1.5 py-0.5 text-[11px] bg-gray-900 hover:bg-gray-700 rounded border border-gray-700 cursor-pointer"
            >
              -90°
            </button>
            <span className="w-10 text-center font-mono text-[11px]">
              {rotation}°
            </span>
            <button
              type="button"
              title={t("rotate_right_90")}
              aria-label={t("rotate_right_90")}
              onClick={() => dispatch({ type: "ROTATE_BY", delta: 90 })}
              className="px-1.5 py-0.5 text-[11px] bg-gray-900 hover:bg-gray-700 rounded border border-gray-700 cursor-pointer"
            >
              +90°
            </button>
          </div>
        </div>
        <input
          id="pfp-rotation-range"
          type="range"
          min="-180"
          max="180"
          step="1"
          value={rotation}
          onChange={(e) =>
            dispatch({
              type: "SET_FIELD",
              field: "rotation",
              value: Number(e.target.value),
            })
          }
          className="w-full h-1.5"
        />
      </div>

      {/* Position Sliders */}
      <div className="space-y-2">
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-gray-300">
            <label htmlFor="pfp-pos-x">{t("pos_h")}</label>
            <span>{position.x}px</span>
          </div>
          <input
            id="pfp-pos-x"
            type="range"
            min={-maxPositionOffset}
            max={maxPositionOffset}
            value={position.x}
            onChange={(e) =>
              dispatch({ type: "SET_POSITION", x: Number(e.target.value) })
            }
            className="w-full h-1.5"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-gray-300">
            <label htmlFor="pfp-pos-y">{t("pos_v")}</label>
            <span>{position.y}px</span>
          </div>
          <input
            id="pfp-pos-y"
            type="range"
            min={-maxPositionOffset}
            max={maxPositionOffset}
            value={position.y}
            onChange={(e) =>
              dispatch({ type: "SET_POSITION", y: Number(e.target.value) })
            }
            className="w-full h-1.5"
          />
        </div>
      </div>

      {/* Inner Background */}
      <div className="pt-2 border-t border-gray-700/60 space-y-1.5">
        <span className="text-[11px] text-gray-300 block">
          {t("background_label")}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={backgroundMode === "transparent"}
            onClick={() =>
              dispatch({
                type: "SET_FIELD",
                field: "backgroundMode",
                value: "transparent",
              })
            }
            className={`flex-1 py-1.5 px-2 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
              backgroundMode === "transparent"
                ? "bg-indigo-600 border-indigo-400 text-white"
                : "bg-gray-900 border-gray-700 text-gray-300"
            }`}
          >
            {t("background_transparent")}
          </button>
          <button
            type="button"
            aria-pressed={backgroundMode === "solid"}
            onClick={() =>
              dispatch({
                type: "SET_FIELD",
                field: "backgroundMode",
                value: "solid",
              })
            }
            className={`flex-1 py-1.5 px-2 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
              backgroundMode === "solid"
                ? "bg-indigo-600 border-indigo-400 text-white"
                : "bg-gray-900 border-gray-700 text-gray-300"
            }`}
          >
            {t("background_solid")}
          </button>
          {backgroundMode === "solid" && (
            <input
              type="color"
              aria-label={t("background_color")}
              title={t("background_color")}
              value={backgroundColor}
              onChange={(e) =>
                dispatch({
                  type: "SET_FIELD",
                  field: "backgroundColor",
                  value: e.target.value,
                })
              }
              className="w-8 h-8 rounded border border-gray-700 cursor-pointer shrink-0"
            />
          )}
        </div>
      </div>

      <p className="text-[11px] text-gray-400 italic">
        {t("drag_to_pan_hint")}
      </p>
    </div>
  );
};
