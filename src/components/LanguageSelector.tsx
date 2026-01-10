import React from 'react';
import { useTranslation } from 'react-i18next';

export const LanguageSelector: React.FC = () => {
  const { i18n } = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className="flex gap-2 justify-end mb-2">
      <button 
        onClick={() => changeLanguage('en')}
        className={`px-2 py-1 text-[10px] rounded border ${i18n.language.startsWith('en') ? 'bg-indigo-600 border-indigo-400' : 'bg-gray-800 border-gray-700 opacity-60'}`}
      >
        EN 🇺🇸
      </button>
      <button 
        onClick={() => changeLanguage('es')}
        className={`px-2 py-1 text-[10px] rounded border ${i18n.language.startsWith('es') ? 'bg-indigo-600 border-indigo-400' : 'bg-gray-800 border-gray-700 opacity-60'}`}
      >
        ES 🇪🇸
      </button>
    </div>
  );
};