import React from "react";
import { useTranslation } from "react-i18next";

export const LanguageSelector: React.FC = () => {
  const { i18n, t } = useTranslation();
  const activeLanguage = i18n.resolvedLanguage ?? i18n.language ?? "en";

  const changeLanguage = (lng: "en" | "es") => {
    void i18n.changeLanguage(lng);
  };

  const isEn = activeLanguage.startsWith("en");
  const isEs = activeLanguage.startsWith("es");

  return (
    <div
      role="group"
      aria-label={t("language_selector_label")}
      className="flex gap-2 justify-end mb-2"
    >
      <button
        type="button"
        aria-pressed={isEn}
        onClick={() => changeLanguage("en")}
        className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors cursor-pointer ${
          isEn
            ? "bg-indigo-600 border-indigo-400 text-white"
            : "bg-gray-800 border-gray-700 text-gray-300 opacity-75 hover:opacity-100"
        }`}
      >
        EN 🇺🇸
      </button>
      <button
        type="button"
        aria-pressed={isEs}
        onClick={() => changeLanguage("es")}
        className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors cursor-pointer ${
          isEs
            ? "bg-indigo-600 border-indigo-400 text-white"
            : "bg-gray-800 border-gray-700 text-gray-300 opacity-75 hover:opacity-100"
        }`}
      >
        ES 🇪🇸
      </button>
    </div>
  );
};
