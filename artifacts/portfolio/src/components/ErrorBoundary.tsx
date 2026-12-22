import { Component, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { LoadingPage } from "@/components/LoadingPage";
import SEO from "@/components/SEO";
import { useTheme } from "@/hooks/useTheme";
import { isChunkLoadError, reloadForNewVersion, reloadPage } from "@/lib/staleChunk";

type Status = "ok" | "failed" | "reloading";

function ErrorScreen() {
  const { t } = useTranslation("common");
  useTheme(); // The page that would have applied the theme never mounted.

  return (
    <>
      {/* No noindex: a page that fails once for a crawler must not leave the index. */}
      <SEO title={t("errorScreen.title")} url={window.location.pathname} />
      <main className="min-h-screen flex items-center justify-center bg-canvas px-4 text-main">
        <div role="alert" className="w-full max-w-md rounded-2xl border border-base bg-panel p-6">
          <h1 className="text-xl font-black tracking-tight">{t("errorScreen.title")}</h1>
          <p className="mt-2 text-sm text-sub">{t("errorScreen.message")}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={reloadPage}
              className="cursor-pointer rounded-lg bg-brand px-4 py-2 text-[13px] font-bold text-on-brand transition-colors hover:bg-brand-hover"
            >
              {t("errorScreen.reload")}
            </button>
            {/* A plain link: it loads the site again, where a client-side one would keep what broke. */}
            <a
              href={import.meta.env.BASE_URL}
              className="rounded-lg border border-base px-4 py-2 text-[13px] font-bold transition-colors hover:bg-panel-hover"
            >
              {t("errorScreen.home")}
            </a>
          </div>
        </div>
      </main>
    </>
  );
}

/** Without it, an error in any part of a page takes the whole site down to a blank screen. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { status: Status }> {
  state = { status: "ok" as Status };

  static getDerivedStateFromError() {
    return { status: "failed" as Status };
  }

  componentDidCatch(error: unknown) {
    if (!isChunkLoadError(error)) return;
    this.setState({ status: "reloading" });
    void reloadForNewVersion().then((reloading) => {
      if (!reloading) this.setState({ status: "failed" });
    });
  }

  render() {
    if (this.state.status === "failed") return <ErrorScreen />;
    if (this.state.status === "reloading") return <LoadingPage />;
    return this.props.children;
  }
}
