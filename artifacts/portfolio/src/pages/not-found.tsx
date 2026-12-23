import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import SEO from "@/components/SEO";
import SiteHeader from "@/components/SiteHeader";
import { Decor } from "@/components/beach/Decor";
import { Scene } from "@/components/beach/Scene";
import { Crab } from "@/components/crab/Crab";
import { useTheme } from "@/hooks/useTheme";

/** Any address without a page, and also a project that does not exist (project-detail.tsx). */
export default function NotFound() {
  const { t } = useTranslation("common");
  const { isDark, toggleTheme } = useTheme();

  return (
    <>
      <SEO title={t("seo.notFound.title")} url={null} noindex />
      <div className="beach beach-lost">
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} onBeach />

        <main>
          <Scene />
          <div className="beach-lost-text">
            <h1 className="beach-title">{t("notFound.title")}</h1>
            <p className="beach-line">{t("notFound.message")}</p>
            <div className="beach-actions">
              <Link href="/" className="beach-button">
                {t("notFound.home")}
              </Link>
              <Link href="/projects" className="beach-button beach-button-quiet">
                {t("notFound.projects")}
              </Link>
            </div>
          </div>
          <div className="beach-sand" aria-hidden="true">
            <Decor kind="palm" className="beach-lost-palm" />
            <div className="beach-dune" />
            <div className="beach-lost-crab">
              <Crab alive mood="lost" />
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
