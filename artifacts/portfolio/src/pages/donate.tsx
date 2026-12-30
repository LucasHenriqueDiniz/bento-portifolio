import { useMemo } from "react";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import SiteHeader from "@/components/SiteHeader";
import SEO from "@/components/SEO";
import RotatingText from "@/components/RotatingText";
import { Decor } from "@/components/beach/Decor";
import { Scene } from "@/components/beach/Scene";
import { Coconut, Stand } from "@/components/beach/Stand";
import { Crab } from "@/components/crab/Crab";
import { usePix, Ways } from "@/components/donate/Ways";
import { useTheme } from "@/hooks/useTheme";

const PROJECT_NAMES = ["Heartopia Guide", "Weeb Profile", "Instagram Enhancer", "Mannco Enhancer", "Context Tools"];

export default function DonatePage() {
  const { t, i18n } = useTranslation("common");
  const currentLang = i18n.language?.split("-")[0] || "pt";
  const isEn = currentLang === "en";
  const { isDark, toggleTheme } = useTheme();
  const pix = usePix("lucashdo.com");
  const still = useReducedMotion() === true;

  const forcedProject = useMemo(() => {
    if (typeof window === "undefined") return "";
    const value = new URLSearchParams(window.location.search).get("project") ?? "";
    return value.replace(/["']/g, "").trim();
  }, []);

  return (
    <>
      <SEO title={t("seo.donate.title")} description={t("seo.donate.description")} url="/donate" />
      <div className="beach donate">
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} onBeach />
        <Scene />
        <div className="beach-sand" aria-hidden="true">
          <Decor kind="palm" className="donate-palm" />
          <div className="beach-dune" />
        </div>

        <main>
          <div className="donate-text">
            <h1 className="beach-title">
              {isEn ? "Help" : "Ajude"}{" "}
              {forcedProject ? (
                <span className="donate-name">{forcedProject}</span>
              ) : (
                <RotatingText
                  texts={PROJECT_NAMES}
                  auto={!still}
                  mainClassName="donate-name"
                  splitLevelClassName="overflow-hidden"
                  staggerFrom="last"
                  staggerDuration={0.02}
                  rotationInterval={2200}
                  transition={{ type: "spring", damping: 24, stiffness: 340 }}
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  // All of it at once, for the name's place not to stay empty.
                  exit={{ y: "-120%", opacity: 0, transition: { duration: 0.16, ease: "easeIn" } }}
                />
              )}{" "}
              {isEn ? "stay alive" : "a continuar vivo"}
            </h1>
            <p>
              {isEn
                ? "If you enjoy what I build, consider supporting. Every contribution helps me keep creating open-source tools and content."
                : "Se você curte o que eu construo, considere apoiar. Cada contribuição me ajuda a continuar criando ferramentas e conteúdo open-source."}
            </p>
          </div>

          <Stand
            behind={
              <>
                <Crab alive mood={pix.copied ? "happy" : "wave"} />
                <Coconut />
                <Coconut />
              </>
            }
          >
            <Ways isEn={isEn} pix={pix} />
          </Stand>
        </main>
      </div>
    </>
  );
}
