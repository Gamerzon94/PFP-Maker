import React from "react";
import { useTranslation } from "react-i18next";
import type { EditorAction } from "@/state/editorReducer";
import { AVAILABLE_FONTS } from "@/utils/fontLoader";

interface TextPanelProps {
  textTop: string;
  textBottom: string;
  fontSize: number;
  textOpacity: number;
  isBold: boolean;
  isItalic: boolean;
  fontFamily: string;
  textColor: string;
  textOutlineColor: string;
  textOutlineWidth: number;
  dispatch: (action: EditorAction) => void;
}

export const TextPanel: React.FC<TextPanelProps> = ({
  textTop,
  textBottom,
  fontSize,
  textOpacity,
  isBold,
  isItalic,
  fontFamily,
  textColor,
  textOutlineColor,
  textOutlineWidth,
  dispatch,
}) => {
  const { t } = useTranslation();

  return (
    <div className="bg-gray-800 p-3 rounded-xl space-y-3 border border-gray-700/50">
      <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest block">
        {t("messages")}
      </span>

      <input
        type="text"
        aria-label={t("text_top_label")}
        placeholder={t("text_top_placeholder")}
        value={textTop}
        onChange={(e) =>
          dispatch({
            type: "SET_FIELD",
            field: "textTop",
            value: e.target.value,
          })
        }
        className="w-full bg-gray-900 p-2 rounded text-xs border border-gray-700 focus:border-emerald-500 outline-none"
      />

      <input
        type="text"
        aria-label={t("text_bottom_label")}
        placeholder={t("text_bottom_placeholder")}
        value={textBottom}
        onChange={(e) =>
          dispatch({
            type: "SET_FIELD",
            field: "textBottom",
            value: e.target.value,
          })
        }
        className="w-full bg-gray-900 p-2 rounded text-xs border border-gray-700 focus:border-emerald-500 outline-none"
      />

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[11px]">
            <label htmlFor="pfp-font-size">{t("font_size")}</label>
            <span>{fontSize}px</span>
          </div>
          <input
            id="pfp-font-size"
            type="range"
            min="8"
            max="120"
            value={fontSize}
            onChange={(e) =>
              dispatch({
                type: "SET_FIELD",
                field: "fontSize",
                value: Number(e.target.value),
              })
            }
            className="w-full h-1.5"
          />
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[11px]">
            <label htmlFor="pfp-text-opacity">{t("text_opacity")}</label>
            <span>{Math.round(textOpacity * 100)}%</span>
          </div>
          <input
            id="pfp-text-opacity"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={textOpacity}
            onChange={(e) =>
              dispatch({
                type: "SET_FIELD",
                field: "textOpacity",
                value: Number(e.target.value),
              })
            }
            className="w-full h-1.5"
          />
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          aria-label={t("bold")}
          aria-pressed={isBold}
          onClick={() => dispatch({ type: "TOGGLE_BOLD" })}
          className={`flex-1 p-2 rounded text-xs font-bold transition-colors cursor-pointer ${
            isBold ? "bg-emerald-600 text-white" : "bg-gray-900 text-gray-300"
          }`}
        >
          B
        </button>
        <button
          type="button"
          aria-label={t("italic")}
          aria-pressed={isItalic}
          onClick={() => dispatch({ type: "TOGGLE_ITALIC" })}
          className={`flex-1 p-2 rounded text-xs italic transition-colors cursor-pointer ${
            isItalic ? "bg-emerald-600 text-white" : "bg-gray-900 text-gray-300"
          }`}
        >
          I
        </button>
        <select
          aria-label={t("select_font")}
          title={t("select_font")}
          value={fontFamily}
          onChange={(e) =>
            dispatch({
              type: "SET_FIELD",
              field: "fontFamily",
              value: e.target.value,
            })
          }
          className="flex-[2] bg-gray-900 p-2 rounded text-xs border border-gray-700"
          style={{ fontFamily }}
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
          <label htmlFor="pfp-text-color" className="text-[11px]">
            {t("font_color")}
          </label>
          <input
            id="pfp-text-color"
            type="color"
            value={textColor}
            onChange={(e) =>
              dispatch({
                type: "SET_FIELD",
                field: "textColor",
                value: e.target.value,
              })
            }
            className="w-full h-7 rounded border-0 cursor-pointer"
            title={t("font_color")}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="pfp-text-outline-color" className="text-[11px]">
            {t("text_outline_color")}
          </label>
          <input
            id="pfp-text-outline-color"
            type="color"
            value={textOutlineColor}
            onChange={(e) =>
              dispatch({
                type: "SET_FIELD",
                field: "textOutlineColor",
                value: e.target.value,
              })
            }
            className="w-full h-7 rounded border-0 cursor-pointer"
            title={t("text_outline_color")}
          />
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="pfp-outline-width"
          className="text-[11px] text-gray-300 block"
        >
          {t("outline_width")}: {textOutlineWidth}px
        </label>
        <input
          id="pfp-outline-width"
          type="range"
          min="0"
          max="15"
          step="0.5"
          value={textOutlineWidth}
          onChange={(e) =>
            dispatch({
              type: "SET_FIELD",
              field: "textOutlineWidth",
              value: Number(e.target.value),
            })
          }
          className="w-full h-1.5"
        />
      </div>
    </div>
  );
};
