import React from "react";
import { useTranslation } from "react-i18next";
import type { EditorAction, Position } from "@/state/editorReducer";

interface TransformPanelProps {
  zoom: number;
  position: Position;
  maxPositionOffset: number;
  dispatch: React.Dispatch<EditorAction>;
}

export const TransformPanel: React.FC<TransformPanelProps> = ({
  zoom,
  position,
  maxPositionOffset,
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

      <p className="text-[11px] text-gray-400 italic">{t("drag_to_pan_hint")}</p>
    </div>
  );
};
