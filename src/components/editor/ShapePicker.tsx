import React, { useId } from "react";
import { useTranslation } from "react-i18next";
import { SHAPE_LIST, type Shape } from "@/utils/shapes";

interface ShapePickerProps {
  value: Shape;
  onChange: (shape: Shape) => void;
}

export const ShapePicker: React.FC<ShapePickerProps> = ({ value, onChange }) => {
  const { t } = useTranslation();
  const maskPrefix = useId();

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center text-[11px] text-gray-300">
        <span>{t("shape")}</span>
        <span className="text-indigo-300 font-medium">{t(value)}</span>
      </div>

      <div
        role="radiogroup"
        aria-label={t("shape")}
        className="grid grid-cols-6 gap-1.5"
      >
        {SHAPE_LIST.map((item) => {
          const isSelected = value === item.id;
          const label = t(item.id);
          const maskId = `${maskPrefix}-${item.id}`;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={label}
              title={label}
              onClick={() => onChange(item.id)}
              className={`aspect-square flex items-center justify-center rounded-lg border transition-all cursor-pointer ${
                isSelected
                  ? "bg-indigo-600/30 border-indigo-400 text-indigo-200 ring-1 ring-indigo-400/60"
                  : "bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-200"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill="currentColor"
                aria-hidden="true"
              >
                {item.innerSvgPath ? (
                  <>
                    <defs>
                      <mask id={maskId}>
                        <rect width="24" height="24" fill="white" />
                        <path
                          d={item.innerSvgPath}
                          fill="none"
                          stroke="black"
                          strokeWidth="1.35"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </mask>
                    </defs>
                    <path d={item.svgPath} mask={`url(#${maskId})`} />
                  </>
                ) : (
                  <path d={item.svgPath} />
                )}
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
};
