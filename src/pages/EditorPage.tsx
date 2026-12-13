import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ImageEditor } from "@/components/ImageEditor";
import { LanguageSelector } from "@/components/LanguageSelector";

const GITHUB_REPO_URL = "https://github.com/Gamerzon94/PFP-Maker";
const GITHUB_ISSUES_URL = `${GITHUB_REPO_URL}/issues`;
const GITHUB_BUG_URL = `${GITHUB_REPO_URL}/issues/new?labels=bug`;
const GITHUB_FEATURE_URL = `${GITHUB_REPO_URL}/issues/new?labels=enhancement`;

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

          <footer className="mt-12 border-t border-slate-800 pt-8 text-center text-slate-400 text-xs space-y-4">
            <p className="text-slate-300 max-w-xl mx-auto">
              {t("footer_feedback_hint")}
            </p>

            <nav
              aria-label={t("footer_open_source")}
              className="flex flex-wrap items-center justify-center gap-3"
            >
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 fill-current"
                  aria-hidden="true"
                >
                  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.07 11.07 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                </svg>
                {t("footer_repo_link")}
              </a>

              <a
                href={GITHUB_BUG_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/70 border border-red-800/70 text-red-200 font-medium transition-colors"
              >
                <span aria-hidden="true">🐛</span>
                {t("footer_report_bug")}
              </a>

              <a
                href={GITHUB_FEATURE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-950/70 hover:bg-indigo-900/70 border border-indigo-700/70 text-indigo-200 font-medium transition-colors"
              >
                <span aria-hidden="true">💡</span>
                {t("footer_suggest_feature")}
              </a>

              <a
                href={GITHUB_ISSUES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/70 hover:bg-slate-700 border border-slate-700 text-slate-300 font-medium transition-colors"
              >
                {t("footer_view_issues")}
              </a>
            </nav>

            <p className="text-slate-500 pt-2">
              {t("title")} • {t("footer")}
            </p>
          </footer>
        </div>
      </div>
    </>
  );
};

export default EditorPage;
