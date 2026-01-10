import { ImageEditor } from "@/components/ImageEditor";
import { useTranslation } from "react-i18next";


const EditorPage = () => {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-slate-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">
            {t('title')}
          </h1>
          <h2 className="text-xl font-black border-b border-gray-700 pb-2">{t('subtitle')}</h2>
        </header>
        
        <main className="bg-white p-6 md:p-10 rounded-2xl shadow-xl">
          <ImageEditor initialSize={400} />
        </main>
        
        <footer className="mt-8 text-center text-slate-400 text-sm">
          {t('footer')}
        </footer>
      </div>
    </div>
  );
};

export default EditorPage;