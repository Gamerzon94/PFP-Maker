import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ImageEditor } from "@/components/ImageEditor";
import { LanguageSelector } from "@/components/LanguageSelector";

const EditorPage = () => {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const activeLang = (i18n.resolvedLanguage ?? i18n.language ?? "en").split(
      "-"
    )[0];
    document.documentElement.lang = activeLang;
  }, [i18n.resolvedLanguage, i18n.language]);

  return (
    <>
      <title>{t("title")}</title>
      <meta name="description" content={t("seo_description")} />
      <link rel="canonical" href="https://pfp-maker-phi.vercel.app/" />

      <div className="min-h-screen bg-slate-900 py-8 px-4 sm:px-6 lg:px-8 text-slate-100">
        <div className="max-w-7xl mx-auto">
          <header className="flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
            <div className="text-left">
              <h1 className="text-3xl font-black tracking-tighter text-white uppercase italic">
                {t("title1")}{" "}
                <span className="text-indigo-500">{t("title2")}</span>
              </h1>
              <p className="text-slate-400 text-sm">{t("subtitle")}</p>
            </div>
            <LanguageSelector />
          </header>

          <main className="w-full">
            <ImageEditor initialSize={400} />
          </main>

          <section className="mt-16 grid md:grid-cols-3 gap-8 text-slate-400 border-t border-slate-800 pt-10">
            <div>
              <h2 className="text-white font-bold mb-2">
                {t("seo_feature1_title")}
              </h2>
              <p className="text-sm">{t("seo_feature1_desc")}</p>
            </div>
            <div>
              <h2 className="text-white font-bold mb-2">
                {t("seo_feature2_title")}
              </h2>
              <p className="text-sm">{t("seo_feature2_desc")}</p>
            </div>
            <div>
              <h2 className="text-white font-bold mb-2">
                {t("seo_feature3_title")}
              </h2>
              <p className="text-sm">{t("seo_feature3_desc")}</p>
            </div>
          </section>

          <footer className="mt-12 text-center text-slate-400 text-xs border-t border-slate-800 pt-6">
            {t("footer")}
          </footer>
        </div>
      </div>
    </>
  );
};

export default EditorPage;
