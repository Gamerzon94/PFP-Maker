import { ImageEditor } from "@/components/ImageEditor";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useTranslation } from "react-i18next";

const EditorPage = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-slate-900 py-8 px-4 sm:px-6 lg:px-8 text-slate-100">
      <div className="max-w-7xl mx-auto">
        {/* Top Header con Selector */}
        <div className="flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
          <div className="text-left">
            <h1 className="text-3xl font-black tracking-tighter text-white uppercase italic">
              PhotoFrame <span className="text-indigo-500">Studio</span>
            </h1>
            <p className="text-slate-400 text-sm">{t('subtitle')}</p>
          </div>
          <LanguageSelector />
        </div>
        
        <main className="w-full">
          <ImageEditor initialSize={400} />
        </main>
        
        <footer className="mt-12 text-center text-slate-500 text-xs border-t border-slate-800 pt-6">
          {t('footer')}
        </footer>
      </div>
    </div>
  );
};

export default EditorPage;