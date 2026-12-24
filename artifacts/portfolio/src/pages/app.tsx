import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useRoute } from "wouter";
import { FiMail, FiShield, FiSmartphone, FiWifi } from "react-icons/fi";
import { SiGoogleplay } from "react-icons/si";
import SiteHeader from "@/components/SiteHeader";
import SEO from "@/components/SEO";
import { SiteFooter } from "@/components/SiteFooter";
import { Matrix } from "@/components/apps/Matrix";
import { projects } from "@/constants";
import { apps, type AppPage } from "@/constants/apps";
import { ContactLinks } from "@/constants/contacts";
import { useTheme } from "@/hooks/useTheme";
import { appSeo } from "@/lib/seo";
import NotFound from "./not-found";
import "@/components/apps/app.css";

/** One app: something of it to try, what it does, what it does with data and where to get help. */
function App({ app }: { app: AppPage }) {
  const { t, i18n } = useTranslation("apps");
  const lang = i18n.language?.split("-")[0] === "en" ? "en" : "pt";
  const { isDark, toggleTheme } = useTheme();
  const [mode, setMode] = useState(1);
  const store = projects.find(({ id }) => id === app.project)!.storeUrl!;
  const most = Math.max(...app.modes.map(({ questions }) => questions));

  return (
    <>
      <SEO {...appSeo(app, lang)} />
      <div className="app" style={{ ["--app" as string]: app.color }}>
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} />
        <main>
          <section className="app-top">
            <div className="app-words">
              <img src={`/apps/${app.slug}/icon.webp`} alt="" width={192} height={192} className="app-icon" />
              <h1>{app.name[lang]}</h1>
              <p>{app.line[lang]}</p>
              <a href={store} target="_blank" rel="noreferrer" className="app-store">
                <SiGoogleplay size={20} aria-hidden />
                {t("store")}
              </a>
              <nav aria-label={t("sections")}>
                <a href="#privacy">{t("privacy.title")}</a>
                <a href="#help">{t("help.title")}</a>
              </nav>
            </div>
            <Matrix />
          </section>

          <section className="app-shots" aria-label={t("shots")}>
            <ul>
              {app.shots.map((shot, i) => (
                <li key={shot.pt}>
                  <img src={`/apps/${app.slug}/${lang}-${i + 1}.webp`} alt={shot[lang]} width={540} height={960} loading="lazy" />
                </li>
              ))}
            </ul>
          </section>

          <section className="app-modes">
            <h2>{t("modes")}</h2>
            <div role="group" aria-label={t("modes")} className="app-mode-picks">
              {app.modes.map(({ name, questions }, i) => (
                <button key={questions} type="button" aria-pressed={i === mode} onClick={() => setMode(i)}>
                  <b>{questions}</b>
                  {name[lang]}
                </button>
              ))}
            </div>
            <div className="app-dots" aria-hidden="true">
              {Array.from({ length: most }, (_, i) => <i key={i} data-on={i < app.modes[mode].questions || undefined} style={{ ["--i" as string]: i }} />)}
            </div>
            <p aria-live="polite">{app.modes[mode].gives[lang]}</p>
          </section>

          <section id="privacy" className="app-privacy">
            <h2><FiShield aria-hidden /> {t("privacy.title")}</h2>
            <div className="app-data">
              <div>
                <h3><FiSmartphone aria-hidden /> {t("privacy.stays")}</h3>
                <ul>{app.stays.map((item) => <li key={item.pt}>{item[lang]}</li>)}</ul>
              </div>
              <div>
                <h3><FiWifi aria-hidden /> {t("privacy.leaves")}</h3>
                <ul>{app.leaves.map((item) => <li key={item.pt}>{item[lang]}</li>)}</ul>
              </div>
            </div>
            <p className="app-links">
              <a href={app.privacy}>{t("privacy.whole")}</a>
              <a href={app.terms}>{t("privacy.terms")}</a>
            </p>
          </section>

          <section id="help" className="app-help">
            <h2>{t("help.title")}</h2>
            {app.help.map(({ asks, answers }) => (
              <details key={asks.pt}>
                <summary>{asks[lang]}</summary>
                <p>{answers[lang]}</p>
              </details>
            ))}
            <a href={`mailto:${ContactLinks.email}?subject=${encodeURIComponent(app.name[lang])}`} className="app-mail">
              <FiMail size={18} aria-hidden />
              {t("help.write")}
            </a>
          </section>
          <p className="app-notice">{app.notice[lang]}</p>
        </main>
        <SiteFooter className="pb-4 text-sub" />
      </div>
    </>
  );
}

export default function AppPageRoute() {
  const [, params] = useRoute<{ app: string }>("/apps/:app");
  const app = apps.find(({ slug }) => slug === params?.app);
  return app ? <App app={app} /> : <NotFound />;
}
