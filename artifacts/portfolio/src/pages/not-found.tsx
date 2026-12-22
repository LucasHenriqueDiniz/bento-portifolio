import { AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import SEO from "@/components/SEO";
import SiteHeader from "@/components/SiteHeader";
import { useTheme } from "@/hooks/useTheme";

/** Any address without a page, and also a project that does not exist (project-detail.tsx). */
export default function NotFound() {
  const { t } = useTranslation("common");
  const { isDark, toggleTheme } = useTheme();

  return (
    <>
      <SEO title={t("seo.notFound.title")} url={null} noindex />
      <div className="min-h-screen bg-canvas text-main transition-colors duration-300">
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} />

        <main className="flex min-h-screen items-center justify-center px-4 pt-14">
          <div className="w-full max-w-md rounded-2xl border border-base bg-panel p-6">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-8 w-8 shrink-0 text-brand" aria-hidden />
              <h1 className="text-2xl font-bold">{t("notFound.title")}</h1>
            </div>
            <p className="mt-4 text-sm text-sub">{t("notFound.message")}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/"
                className="rounded-lg border border-transparent bg-brand px-4 py-2 text-[13px] font-bold text-on-brand transition-colors hover:bg-brand-hover"
              >
                {t("notFound.home")}
              </Link>
              <Link
                href="/projects"
                className="rounded-lg border border-base px-4 py-2 text-[13px] font-bold transition-colors hover:bg-panel-hover"
              >
                {t("notFound.projects")}
              </Link>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
