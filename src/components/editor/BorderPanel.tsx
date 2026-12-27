import React from "react";
import { useTranslation } from "react-i18next";
import type {
  BorderBadge,
  ColorStop,
  EditorAction,
} from "@/state/editorReducer";
import { GRADIENT_PRESETS } from "@/utils/presets";
import { BorderBadgesSection } from "./BorderBadgesSection";

interface BorderPanelProps {
  borderWidth: number;
  borderOpacity: number;
  gradientAngle: number;
  colors: ColorStop[];
  badges: BorderBadge[];
  selectedBadgeId: string | null;
  badgeThumbnails: Record<string, string>;
  onBadgeFilesSelected: (files: File[]) => void;
  dispatch: (action: EditorAction) => void;
}

const PRESET_LABEL_KEYS = {
  indigo_pulse: "preset_indigo_pulse",
  sunset: "preset_sunset",
  cyber_neon: "preset_cyber_neon",
  ocean: "preset_ocean",
  gold: "preset_gold",
  open_to_work: "preset_open_to_work",
  crimson: "preset_crimson",
  monochrome: "preset_monochrome",
} as const;

export const BorderPanel: React.FC<BorderPanelProps> = ({
  borderWidth,
  borderOpacity,
  gradientAngle,
  colors,
  badges,
  selectedBadgeId,
  badgeThumbnails,
  onBadgeFilesSelected,
  dispatch,
}) => {
  const { t } = useTranslation();

  return (
    <div className="bg-gray-800 p-3 rounded-xl space-y-3 border border-gray-700/50">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[11px]">
            <label htmlFor="pfp-border-width">{t("border")}</label>
            <span>{borderWidth}px</span>
          </div>
          <input
            id="pfp-border-width"
            type="range"
            min="0"
            max="120"
            value={borderWidth}
            onChange={(e) =>
              dispatch({
                type: "SET_FIELD",
                field: "borderWidth",
                value: Number(e.target.value),
              })
            }
            className="w-full h-1.5"
          />
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[11px]">
            <label htmlFor="pfp-border-opacity">{t("opacity")}</label>
            <span>{Math.round(borderOpacity * 100)}%</span>
          </div>
          <input
            id="pfp-border-opacity"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={borderOpacity}
            onChange={(e) =>
              dispatch({
                type: "SET_FIELD",
                field: "borderOpacity",
                value: Number(e.target.value),
              })
            }
            className="w-full h-1.5"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="pfp-gradient-angle"
          className="text-[11px] font-bold tracking-wider block"
        >
          {t("rotate_border")}: {Math.round(gradientAngle)}°
        </label>
        <input
          id="pfp-gradient-angle"
          type="range"
          min="0"
          max="360"
          value={gradientAngle}
          onChange={(e) =>
            dispatch({
              type: "SET_FIELD",
              field: "gradientAngle",
              value: Number(e.target.value),
            })
          }
          className="w-full h-1.5"
        />
      </div>

      {/* Quick Gradient Presets */}
      <div className="space-y-1.5">
        <span className="text-[11px] text-gray-300 block">
          {t("border_presets")}
        </span>
        <div className="grid grid-cols-8 gap-1.5">
          {GRADIENT_PRESETS.map((preset) => {
            const labelKey =
              PRESET_LABEL_KEYS[preset.id as keyof typeof PRESET_LABEL_KEYS];
            const label = labelKey ? t(labelKey) : preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                title={label}
                aria-label={label}
                onClick={() =>
                  dispatch({
                    type: "APPLY_GRADIENT_PRESET",
                    colors: preset.colors,
                    angle: preset.angle,
                  })
                }
                className="h-6 rounded-md border border-gray-600 hover:scale-110 hover:border-white transition-transform cursor-pointer"
                style={{
                  background: `linear-gradient(${preset.angle}deg, ${preset.colors.join(", ")})`,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Custom Color Stops */}
      <div className="space-y-1.5">
        <span className="text-[11px] text-gray-300 block">
          {t("border_colors")}
        </span>
        <div className="flex flex-wrap gap-2">
          {colors.map((stop, index) => (
            <div key={stop.id} className="relative group">
              <input
                type="color"
                aria-label={`${t("color_stop")} ${index + 1}`}
                value={stop.hex}
                onChange={(e) =>
                  dispatch({
                    type: "UPDATE_COLOR",
                    id: stop.id,
                    hex: e.target.value,
                  })
                }
                className="w-8 h-8 rounded-lg border-2 border-gray-700 cursor-pointer"
              />
              <button
                type="button"
                aria-label={`${t("remove_color")} ${index + 1}`}
                onClick={() => dispatch({ type: "REMOVE_COLOR", id: stop.id })}
                className="absolute -top-1.5 -right-1.5 bg-red-600 hover:bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity cursor-pointer"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            aria-label={t("add_color")}
            title={t("add_color")}
            onClick={() => dispatch({ type: "ADD_COLOR" })}
            className="w-8 h-8 rounded-lg border-2 border-dashed border-gray-500 text-gray-300 hover:border-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
          >
            +
          </button>
        </div>
      </div>

      {/* Collapsible Optional Border Badges / Decorations */}
      <BorderBadgesSection
        badges={badges}
        selectedBadgeId={selectedBadgeId}
        badgeThumbnails={badgeThumbnails}
        onBadgeFilesSelected={onBadgeFilesSelected}
        dispatch={dispatch}
      />
    </div>
  );
};
