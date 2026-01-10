import { ImageEditor } from "@/components/ImageEditor";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";

const EditorPage = () => {
  const { t } = useTranslation();
  return (
    <>
      <Helmet>
        <title>{t("title")}</title>
        <meta name="google-site-verification" content="1z1DlFwNHJgMvJKJmos7Y0vR9R_Ox8SkQpIP1W2w4bU" />
        <meta name="description" content={t("subtitle")} />
        <meta name="description" content={t("seo_description")} />
        {/* Open Graph (Facebook/WhatsApp/Discord) */}
        <meta property="og:title" content={t("title")} />
        <meta property="og:description" content={t("seo_description")} />
        <meta
          property="og:image"
          content="https://pfp-maker-phi.vercel.app/og-image.jpg"
        />{" "}
        {/* Crea una imagen de 1200x630px */}
        <meta property="og:url" content="https://pfp-maker-phi.vercel.app/" />
        {/* Twitter */}
        <meta
          name="twitter:image"
          content="https://pfp-maker-phi.vercel.app/og-image.jpg"
        />
        {/* Canonical Link: Evita contenido duplicado para Google */}
        <link rel="canonical" href="https://pfp-maker-phi.vercel.app/" />
      </Helmet>
      <div className="min-h-screen bg-slate-900 py-8 px-4 sm:px-6 lg:px-8 text-slate-100">
        <div className="max-w-7xl mx-auto">
          {/* Top Header con Selector */}
          <div className="flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
            <div className="text-left">
              <h1 className="text-3xl font-black tracking-tighter text-white uppercase italic">
                {t("title1")}{" "}
                <span className="text-indigo-500">{t("title2")}</span>
              </h1>
              <p className="text-slate-400 text-sm">{t("subtitle")}</p>
            </div>
            <LanguageSelector />
          </div>

          <main className="w-full">
            <ImageEditor initialSize={400} />
          </main>

          {/* SECCIÓN SEO ADICIONAL */}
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

          <footer className="mt-12 text-center text-slate-500 text-xs border-t border-slate-800 pt-6">
            {t("footer")}
          </footer>
        </div>
      </div>
    </>
  );
};

export default EditorPage;
