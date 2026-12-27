import React from "react";
import { useTranslation } from "react-i18next";
import {
  MAX_BORDER_REPEAT,
  MIN_BORDER_REPEAT,
  type BorderBadge,
  type BorderColorMode,
  type BorderStyle,
  type ColorStop,
  type EditorAction,
} from "@/state/editorReducer";
import { GRADIENT_PRESETS } from "@/utils/presets";
import { BorderBadgesSection } from "./BorderBadgesSection";

interface BorderPanelProps {
  borderStyle: BorderStyle;
  borderColorMode: BorderColorMode;
  borderPatternRepeat: number;
  borderWidth: number;
  borderGlowIntensity: number;
  borderOpacity: number;
  gradientAngle: number;
  colors: ColorStop[];
  badges: BorderBadge[];
  selectedBadgeId: string | null;
  badgeThumbnails: Record<string, string>;
  onBadgeFilesSelected: (files: File[]) => void;
  dispatch: (action: EditorAction) => void;
}

const BORDER_STYLE_OPTIONS: ReadonlyArray<{
  id: BorderStyle;
  labelKey:
    | "border_style_solid"
    | "border_style_soft"
    | "border_style_fade"
    | "border_style_pixel"
    | "border_style_dashed"
    | "border_style_double";
}> = [
  { id: "solid", labelKey: "border_style_solid" },
  { id: "soft", labelKey: "border_style_soft" },
  { id: "fade", labelKey: "border_style_fade" },
  { id: "pixel", labelKey: "border_style_pixel" },
  { id: "dashed", labelKey: "border_style_dashed" },
  { id: "double", labelKey: "border_style_double" },
];

const BORDER_COLOR_MODES: ReadonlyArray<{
  id: BorderColorMode;
  labelKey:
    | "border_mode_gradient"
    | "border_mode_conic"
    | "border_mode_segments"
    | "border_mode_stripes";
}> = [
  { id: "gradient", labelKey: "border_mode_gradient" },
  { id: "conic", labelKey: "border_mode_conic" },
  { id: "segments", labelKey: "border_mode_segments" },
  { id: "stripes", labelKey: "border_mode_stripes" },
];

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
  borderStyle,
  borderColorMode,
  borderPatternRepeat,
  borderWidth,
  borderGlowIntensity,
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
  const isFade = borderStyle === "fade";
  const hasMultipleColors = colors.length > 1;
  const supportsRepeat =
    hasMultipleColors && borderColorMode !== "gradient";

  return (
    <div className="bg-gray-800 p-3 rounded-xl space-y-3 border border-gray-700/50">
      {/* Border Style Selector */}
      <div className="space-y-1.5">
        <span className="text-[11px] text-gray-300 block">
          {t("border_style_label")}
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {BORDER_STYLE_OPTIONS.map((opt) => {
            const active = borderStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  dispatch({
                    type: "SET_FIELD",
                    field: "borderStyle",
                    value: opt.id,
                  })
                }
                className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                  active
                    ? "bg-indigo-600 border-indigo-400 text-white"
                    : "bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-700"
                }`}
              >
                {t(opt.labelKey)}
              </button>
            );
          })}
        </div>
      </div>

      <div className={isFade ? "space-y-1" : "grid grid-cols-2 gap-4"}>
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[11px]">
            <label htmlFor="pfp-border-width">
              {isFade ? t("border_feather") : t("border")}
            </label>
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
          {isFade && (
            <p className="text-[10px] text-gray-400 italic pt-0.5">
              {t("border_fade_hint")}
            </p>
          )}
        </div>

        {!isFade && (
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
        )}
      </div>

      {borderStyle === "soft" && (
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-gray-300">
            <label htmlFor="pfp-border-glow-intensity">
              {t("border_glow_intensity")}
            </label>
            <span>{borderGlowIntensity}%</span>
          </div>
          <input
            id="pfp-border-glow-intensity"
            type="range"
            min="0"
            max="100"
            step="1"
            value={borderGlowIntensity}
            onChange={(e) =>
              dispatch({
                type: "SET_FIELD",
                field: "borderGlowIntensity",
                value: Number(e.target.value),
              })
            }
            className="w-full h-1.5"
          />
        </div>
      )}

      {!isFade && (
        <>
          {/* Color Pattern Selector (only when 2+ colors are configured) */}
          {hasMultipleColors && (
            <div className="space-y-2">
              <div className="space-y-1.5">
                <span className="text-[11px] text-gray-300 block">
                  {t("border_color_mode_label")}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {BORDER_COLOR_MODES.map((mode) => {
                    const active = borderColorMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          dispatch({
                            type: "SET_FIELD",
                            field: "borderColorMode",
                            value: mode.id,
                          })
                        }
                        className={`min-h-[32px] px-1.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                          active
                            ? "bg-indigo-600 border-indigo-400 text-white"
                            : "bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-700"
                        }`}
                      >
                        {t(mode.labelKey)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {supportsRepeat && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-gray-300">
                    <label htmlFor="pfp-border-repeat">
                      {t("border_pattern_repeat")}
                    </label>
                    <span className="font-mono">{borderPatternRepeat}×</span>
                  </div>
                  <input
                    id="pfp-border-repeat"
                    type="range"
                    min={MIN_BORDER_REPEAT}
                    max={MAX_BORDER_REPEAT}
                    step="1"
                    value={borderPatternRepeat}
                    onChange={(e) =>
                      dispatch({
                        type: "SET_FIELD",
                        field: "borderPatternRepeat",
                        value: Number(e.target.value),
                      })
                    }
                    className="w-full h-1.5"
                  />
                </div>
              )}
            </div>
          )}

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
                  PRESET_LABEL_KEYS[
                    preset.id as keyof typeof PRESET_LABEL_KEYS
                  ];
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
                    onClick={() =>
                      dispatch({ type: "REMOVE_COLOR", id: stop.id })
                    }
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
        </>
      )}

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
