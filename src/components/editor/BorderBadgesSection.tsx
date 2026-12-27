import React, {
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { useTranslation } from "react-i18next";
import {
  MAX_BADGE_OFFSET,
  MAX_BADGE_SIZE,
  MAX_BADGES,
  MIN_BADGE_OFFSET,
  MIN_BADGE_SIZE,
  type BadgeFrameStyle,
  type BadgeKind,
  type BorderBadge,
  type EditorAction,
} from "@/state/editorReducer";
import { ALLOWED_IMAGE_ACCEPT } from "@/utils/fileValidation";

interface BorderBadgesSectionProps {
  badges: BorderBadge[];
  selectedBadgeId: string | null;
  badgeThumbnails: Record<string, string>;
  onBadgeFilesSelected: (files: File[]) => void;
  dispatch: (action: EditorAction) => void;
}

const QUICK_EMOJIS = [
  "⭐",
  "🔥",
  "👑",
  "💎",
  "❤️",
  "⚡",
  "✨",
  "🎮",
  "🎵",
  "🚀",
  "🏆",
  "🎯",
  "🌸",
  "🦋",
  "🌙",
  "☀️",
  "🍀",
  "🌈",
  "💀",
  "👻",
  "🐱",
  "🐾",
  "✅",
  "💫",
] as const;

const QUICK_POSITIONS = [
  { progress: 0.875, icon: "↖", labelKey: "badges_pos_top_left" },
  { progress: 0, icon: "↑", labelKey: "badges_pos_top" },
  { progress: 0.125, icon: "↗", labelKey: "badges_pos_top_right" },
  { progress: 0.25, icon: "→", labelKey: "badges_pos_right" },
  { progress: 0.375, icon: "↘", labelKey: "badges_pos_bottom_right" },
  { progress: 0.5, icon: "↓", labelKey: "badges_pos_bottom" },
  { progress: 0.625, icon: "↙", labelKey: "badges_pos_bottom_left" },
  { progress: 0.75, icon: "←", labelKey: "badges_pos_left" },
] as const;

const FRAME_STYLES: ReadonlyArray<{
  id: BadgeFrameStyle;
  labelKey:
    | "badges_style_none"
    | "badges_style_circle"
    | "badges_style_border_match";
}> = [
  { id: "none", labelKey: "badges_style_none" },
  { id: "circle", labelKey: "badges_style_circle" },
  { id: "borderMatch", labelKey: "badges_style_border_match" },
];

const DEPTH_PRESETS = [
  { offset: -100, labelKey: "badges_depth_inside" },
  { offset: 0, labelKey: "badges_depth_centered" },
  { offset: 100, labelKey: "badges_depth_outside" },
] as const;

function isNearProgress(a: number, b: number): boolean {
  const diff = Math.abs(a - b);
  return Math.min(diff, 1 - diff) < 0.025;
}

export const BorderBadgesSection: React.FC<BorderBadgesSectionProps> = ({
  badges,
  selectedBadgeId,
  badgeThumbnails,
  onBadgeFilesSelected,
  dispatch,
}) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [addTab, setAddTab] = useState<BadgeKind>("image");
  const [customEmoji, setCustomEmoji] = useState("");
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const selectedBadge =
    badges.find((b) => b.id === selectedBadgeId) ?? badges[0] ?? null;
  const selectedIndex = selectedBadge
    ? badges.findIndex((b) => b.id === selectedBadge.id)
    : -1;
  const isAtLimit = badges.length >= MAX_BADGES;

  const handleAddCustomEmoji = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isAtLimit || !customEmoji.trim()) return;
    dispatch({ type: "ADD_EMOJI_BADGE", emoji: customEmoji });
    setCustomEmoji("");
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (fileList && fileList.length > 0) {
      onBadgeFilesSelected(Array.from(fileList));
    }
    e.target.value = "";
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isAtLimit && !isDraggingFile) {
      setIsDraggingFile(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (isAtLimit) return;
    const files = Array.from(e.dataTransfer.files ?? []);
    if (files.length > 0) {
      onBadgeFilesSelected(files);
    }
  };

  const updateSelected = (
    changes: Partial<Omit<BorderBadge, "id" | "kind" | "imageId">>
  ) => {
    if (!selectedBadge) return;
    dispatch({
      type: "UPDATE_BADGE",
      id: selectedBadge.id,
      changes,
    });
  };

  return (
    <div className="pt-2.5 border-t border-gray-700/60">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex-1 min-h-[36px] py-1 text-left text-[11px] font-semibold text-indigo-300 hover:text-indigo-200 cursor-pointer flex items-center gap-1.5"
        >
          <span aria-hidden="true">{isOpen ? "▾" : "▸"}</span>
          <span>{t("badges_section_title")}</span>
          {badges.length > 0 ? (
            <span className="ml-1 px-1.5 py-0.5 text-[10px] font-mono rounded-full bg-indigo-600/80 text-white">
              {badges.length}/{MAX_BADGES}
            </span>
          ) : (
            <span className="ml-1 text-[10px] font-normal text-gray-400">
              ({t("badges_optional")})
            </span>
          )}
        </button>

        {isOpen && badges.length > 0 && (
          <button
            type="button"
            onClick={() => dispatch({ type: "CLEAR_BADGES" })}
            className="text-[11px] text-gray-400 hover:text-red-300 underline px-1.5 py-1 cursor-pointer shrink-0"
          >
            {t("badges_clear_all")}
          </button>
        )}
      </div>

      {isOpen && (
        <div className="mt-2.5 space-y-3 bg-gray-900/60 p-3 rounded-xl border border-gray-700/60">
          {/* Mode Switcher: Image vs Emoji */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              aria-pressed={addTab === "image"}
              onClick={() => setAddTab("image")}
              className={`min-h-[34px] px-2 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                addTab === "image"
                  ? "bg-indigo-600 border-indigo-400 text-white"
                  : "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700"
              }`}
            >
              <span aria-hidden="true">🖼️</span>
              <span>{t("badges_tab_image")}</span>
            </button>
            <button
              type="button"
              aria-pressed={addTab === "emoji"}
              onClick={() => setAddTab("emoji")}
              className={`min-h-[34px] px-2 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                addTab === "emoji"
                  ? "bg-indigo-600 border-indigo-400 text-white"
                  : "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700"
              }`}
            >
              <span aria-hidden="true">😀</span>
              <span>{t("badges_tab_emoji")}</span>
            </button>
          </div>

          {addTab === "image" ? (
            /* Upload / Drop Zone for Image Badges */
            <div
              className="relative group"
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                id="pfp-badge-file-input"
                type="file"
                multiple
                disabled={isAtLimit}
                accept={ALLOWED_IMAGE_ACCEPT}
                aria-label={t("badges_add_btn")}
                onChange={handleFileInputChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
              />
              <div
                className={`flex flex-col items-center justify-center px-3 py-2.5 min-h-[54px] border-2 border-dashed rounded-lg text-center transition-colors ${
                  isAtLimit
                    ? "border-gray-700 bg-gray-900/40 text-gray-500"
                    : isDraggingFile
                      ? "border-indigo-400 bg-indigo-500/15 text-indigo-200"
                      : "border-gray-600 bg-gray-900/70 text-gray-300 group-hover:border-indigo-400 group-hover:text-indigo-200"
                }`}
              >
                <span className="text-xs font-semibold">
                  {isAtLimit
                    ? t("badges_limit_reached", { max: MAX_BADGES })
                    : `+ ${t("badges_add_btn")}`}
                </span>
                {!isAtLimit && (
                  <span className="text-[10px] text-gray-400 mt-0.5">
                    {t("badges_add_hint")}
                  </span>
                )}
              </div>
            </div>
          ) : (
            /* Emoji Input + Quick-Pick Palette */
            <div className="space-y-2.5">
              <form onSubmit={handleAddCustomEmoji} className="flex gap-1.5">
                <input
                  type="text"
                  disabled={isAtLimit}
                  aria-label={t("badges_emoji_placeholder")}
                  placeholder={t("badges_emoji_placeholder")}
                  value={customEmoji}
                  onChange={(e) => setCustomEmoji(e.target.value)}
                  className="flex-1 min-w-0 bg-gray-950/80 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs border border-gray-700 focus:border-indigo-400 outline-none disabled:opacity-40"
                />
                <button
                  type="submit"
                  disabled={isAtLimit || !customEmoji.trim()}
                  className="min-h-[36px] px-3 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
                >
                  {t("badges_emoji_add")}
                </button>
              </form>

              <div className="space-y-1">
                <span className="text-[10px] text-gray-400 block">
                  {isAtLimit
                    ? t("badges_limit_reached", { max: MAX_BADGES })
                    : t("badges_emoji_quick_pick")}
                </span>
                <div className="grid grid-cols-6 sm:grid-cols-8 gap-1">
                  {QUICK_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      disabled={isAtLimit}
                      aria-label={`${t("badges_emoji_add")} ${emoji}`}
                      title={emoji}
                      onClick={() =>
                        dispatch({ type: "ADD_EMOJI_BADGE", emoji })
                      }
                      className="min-h-[36px] rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700/80 text-base flex items-center justify-center transition-transform active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Active Badges Thumbnails Strip */}
          {badges.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {badges.map((badge, index) => {
                  const isSelected = selectedBadge?.id === badge.id;
                  const thumbUrl = badge.imageId
                    ? badgeThumbnails[badge.imageId]
                    : undefined;
                  return (
                    <button
                      key={badge.id}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`${t("badges_select_item")} ${index + 1}: ${badge.name}`}
                      title={badge.name}
                      onClick={() =>
                        dispatch({ type: "SELECT_BADGE", id: badge.id })
                      }
                      className={`w-11 h-11 p-1 rounded-lg border-2 bg-gray-950/80 flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                        isSelected
                          ? "border-indigo-400 ring-2 ring-indigo-500/40 scale-105"
                          : "border-gray-700 hover:border-gray-500"
                      }`}
                    >
                      {badge.kind === "emoji" ? (
                        <span className="text-xl leading-none select-none pointer-events-none">
                          {badge.emoji}
                        </span>
                      ) : thumbUrl ? (
                        <img
                          src={thumbUrl}
                          alt=""
                          className="w-full h-full object-contain pointer-events-none"
                        />
                      ) : (
                        <span className="text-[10px] font-mono text-gray-400">
                          #{index + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Selected Badge Inspector */}
              {selectedBadge && (
                <div className="space-y-3 pt-2 border-t border-gray-800">
                  {/* Action Bar (touch-friendly on mobile/tablet) */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[11px] font-medium text-gray-200 truncate max-w-[140px]">
                      {selectedBadge.name}
                    </span>
                    <div className="flex items-center gap-1">
                      {badges.length > 1 && (
                        <>
                          <button
                            type="button"
                            disabled={selectedIndex <= 0}
                            title={t("badges_move_down")}
                            aria-label={t("badges_move_down")}
                            onClick={() =>
                              dispatch({
                                type: "REORDER_BADGE",
                                id: selectedBadge.id,
                                direction: "down",
                              })
                            }
                            className="min-w-[32px] min-h-[32px] px-2 text-xs bg-gray-800 hover:bg-gray-700 disabled:opacity-35 rounded border border-gray-700 cursor-pointer"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            disabled={selectedIndex >= badges.length - 1}
                            title={t("badges_move_up")}
                            aria-label={t("badges_move_up")}
                            onClick={() =>
                              dispatch({
                                type: "REORDER_BADGE",
                                id: selectedBadge.id,
                                direction: "up",
                              })
                            }
                            className="min-w-[32px] min-h-[32px] px-2 text-xs bg-gray-800 hover:bg-gray-700 disabled:opacity-35 rounded border border-gray-700 cursor-pointer"
                          >
                            ↑
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        disabled={isAtLimit}
                        title={t("badges_duplicate")}
                        aria-label={t("badges_duplicate")}
                        onClick={() =>
                          dispatch({
                            type: "DUPLICATE_BADGE",
                            id: selectedBadge.id,
                          })
                        }
                        className="min-w-[32px] min-h-[32px] px-2 text-xs bg-gray-800 hover:bg-gray-700 disabled:opacity-35 rounded border border-gray-700 cursor-pointer"
                      >
                        ⧉
                      </button>
                      <button
                        type="button"
                        title={t("badges_delete")}
                        aria-label={t("badges_delete")}
                        onClick={() =>
                          dispatch({
                            type: "REMOVE_BADGE",
                            id: selectedBadge.id,
                          })
                        }
                        className="min-w-[32px] min-h-[32px] px-2 text-xs bg-red-900/70 hover:bg-red-700 text-red-100 rounded border border-red-700/60 cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  </div>

                  {/* Quick Position Presets */}
                  <div className="space-y-1">
                    <span className="text-[11px] text-gray-300 block">
                      {t("badges_quick_positions")}
                    </span>
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-1">
                      {QUICK_POSITIONS.map((preset) => {
                        const active = isNearProgress(
                          selectedBadge.progress,
                          preset.progress
                        );
                        return (
                          <button
                            key={preset.labelKey}
                            type="button"
                            title={t(preset.labelKey)}
                            aria-label={t(preset.labelKey)}
                            aria-pressed={active}
                            onClick={() =>
                              updateSelected({ progress: preset.progress })
                            }
                            className={`min-h-[34px] rounded text-xs font-bold border transition-colors cursor-pointer ${
                              active
                                ? "bg-indigo-600 border-indigo-400 text-white"
                                : "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700"
                            }`}
                          >
                            {preset.icon}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Position Slider */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-gray-300">
                      <label htmlFor="pfp-badge-progress">
                        {t("badges_position_label")}
                      </label>
                      <span className="font-mono">
                        {Math.round(selectedBadge.progress * 100)}%
                      </span>
                    </div>
                    <input
                      id="pfp-badge-progress"
                      type="range"
                      min="0"
                      max="100"
                      step="0.5"
                      value={Number((selectedBadge.progress * 100).toFixed(1))}
                      onChange={(e) =>
                        updateSelected({
                          progress: Number(e.target.value) / 100,
                        })
                      }
                      className="w-full h-2"
                    />
                    <p className="text-[10px] text-gray-400 italic">
                      {t("badges_drag_hint")}
                    </p>
                  </div>

                  {/* Border Depth Presets (Inside / Centered / Outside) + Fine Slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-gray-300">
                      <label htmlFor="pfp-badge-offset">
                        {t("badges_offset")}
                      </label>
                      <span className="font-mono">
                        {selectedBadge.radialOffset > 0
                          ? `+${selectedBadge.radialOffset}%`
                          : `${selectedBadge.radialOffset}%`}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {DEPTH_PRESETS.map((preset) => {
                        const active =
                          Math.abs(selectedBadge.radialOffset - preset.offset) <=
                          5;
                        return (
                          <button
                            key={preset.labelKey}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              updateSelected({ radialOffset: preset.offset })
                            }
                            className={`min-h-[32px] px-1.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                              active
                                ? "bg-indigo-600 border-indigo-400 text-white"
                                : "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700"
                            }`}
                          >
                            {t(preset.labelKey)}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      id="pfp-badge-offset"
                      type="range"
                      min={MIN_BADGE_OFFSET}
                      max={MAX_BADGE_OFFSET}
                      step="5"
                      value={selectedBadge.radialOffset}
                      onChange={(e) =>
                        updateSelected({
                          radialOffset: Number(e.target.value),
                        })
                      }
                      className="w-full h-2"
                    />
                  </div>

                  {/* Size, Rotation & Opacity */}
                  <div className="space-y-2.5">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-gray-300">
                        <label htmlFor="pfp-badge-size">
                          {t("badges_size")}
                        </label>
                        <span>{selectedBadge.size}%</span>
                      </div>
                      <input
                        id="pfp-badge-size"
                        type="range"
                        min={MIN_BADGE_SIZE}
                        max={MAX_BADGE_SIZE}
                        step="1"
                        value={selectedBadge.size}
                        onChange={(e) =>
                          updateSelected({ size: Number(e.target.value) })
                        }
                        className="w-full h-2"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-gray-300">
                          <label htmlFor="pfp-badge-rotation">
                            {t("badges_rotation")}
                          </label>
                          <span>{selectedBadge.rotation}°</span>
                        </div>
                        <input
                          id="pfp-badge-rotation"
                          type="range"
                          min="-180"
                          max="180"
                          step="1"
                          value={selectedBadge.rotation}
                          onChange={(e) =>
                            updateSelected({ rotation: Number(e.target.value) })
                          }
                          className="w-full h-2"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-gray-300">
                          <label htmlFor="pfp-badge-opacity">
                            {t("badges_opacity")}
                          </label>
                          <span>{Math.round(selectedBadge.opacity * 100)}%</span>
                        </div>
                        <input
                          id="pfp-badge-opacity"
                          type="range"
                          min="0"
                          max="1"
                          step="0.01"
                          value={selectedBadge.opacity}
                          onChange={(e) =>
                            updateSelected({ opacity: Number(e.target.value) })
                          }
                          className="w-full h-2"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Badge Style Selector */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-gray-300 block">
                      {t("badges_style_label")}
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {FRAME_STYLES.map((styleOpt) => {
                        const active = selectedBadge.frameStyle === styleOpt.id;
                        const label =
                          styleOpt.id === "none" &&
                          selectedBadge.kind === "emoji"
                            ? t("badges_style_none_emoji")
                            : t(styleOpt.labelKey);
                        return (
                          <button
                            key={styleOpt.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              updateSelected({ frameStyle: styleOpt.id })
                            }
                            className={`min-h-[34px] px-1.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                              active
                                ? "bg-indigo-600 border-indigo-400 text-white"
                                : "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>

                    {selectedBadge.frameStyle !== "none" && (
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <div className="flex flex-col gap-1 shrink-0">
                          <label
                            htmlFor="pfp-badge-frame-bg"
                            className="text-[10px] text-gray-400"
                          >
                            {t("badges_frame_bg")}
                          </label>
                          <input
                            id="pfp-badge-frame-bg"
                            type="color"
                            value={selectedBadge.frameBgColor}
                            onChange={(e) =>
                              updateSelected({ frameBgColor: e.target.value })
                            }
                            className="w-9 h-8 rounded border border-gray-700 cursor-pointer"
                          />
                        </div>
                        {selectedBadge.frameStyle === "circle" && (
                          <div className="flex flex-col gap-1 shrink-0">
                            <label
                              htmlFor="pfp-badge-frame-color"
                              className="text-[10px] text-gray-400"
                            >
                              {t("badges_frame_color")}
                            </label>
                            <input
                              id="pfp-badge-frame-color"
                              type="color"
                              value={selectedBadge.frameColor}
                              onChange={(e) =>
                                updateSelected({ frameColor: e.target.value })
                              }
                              className="w-9 h-8 rounded border border-gray-700 cursor-pointer"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-[120px] space-y-1">
                          <div className="flex justify-between text-[11px] text-gray-300">
                            <label htmlFor="pfp-badge-frame-width">
                              {t("badges_frame_width")}
                            </label>
                            <span>{selectedBadge.frameWidth}px</span>
                          </div>
                          <input
                            id="pfp-badge-frame-width"
                            type="range"
                            min="0"
                            max="12"
                            step="0.5"
                            value={selectedBadge.frameWidth}
                            onChange={(e) =>
                              updateSelected({
                                frameWidth: Number(e.target.value),
                              })
                            }
                            className="w-full h-2"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Option Pill Toggles */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    <button
                      type="button"
                      aria-pressed={selectedBadge.shadow}
                      onClick={() =>
                        updateSelected({ shadow: !selectedBadge.shadow })
                      }
                      className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                        selectedBadge.shadow
                          ? "bg-indigo-600/90 border-indigo-400 text-white"
                          : "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700"
                      }`}
                    >
                      {t("badges_shadow")}
                    </button>

                    <button
                      type="button"
                      aria-pressed={selectedBadge.followBorderAngle}
                      onClick={() =>
                        updateSelected({
                          followBorderAngle: !selectedBadge.followBorderAngle,
                        })
                      }
                      className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                        selectedBadge.followBorderAngle
                          ? "bg-indigo-600/90 border-indigo-400 text-white"
                          : "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700"
                      }`}
                    >
                      {t("badges_follow_border")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
