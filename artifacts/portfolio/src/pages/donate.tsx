import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { FiArrowUpRight, FiCheck, FiCoffee, FiCopy, FiCreditCard, FiSmartphone } from "react-icons/fi";
import SiteHeader from "@/components/SiteHeader";
import SEO from "@/components/SEO";
import RotatingText from "@/components/RotatingText";
import { Decor } from "@/components/beach/Decor";
import { Scene } from "@/components/beach/Scene";
import { Crab } from "@/components/crab/Crab";
import { useCopy } from "@/hooks/useCopy";
import { useTheme } from "@/hooks/useTheme";
import "@/components/beach/stand.css";

interface DonateMethod {
  id: string;
  name: string;
  description: string;
  descriptionEn: string;
  url: string;
  icon: typeof FiCoffee;
  color: string;
  /** What reads on that color. */
  onColor: string;
}

const methods: DonateMethod[] = [
  {
    id: "kofi",
    name: "Ko-fi",
    description: "Apoie com um café virtual. Rápido, fácil e sem taxas.",
    descriptionEn: "Support with a virtual coffee. Quick, easy, and fee-free.",
    url: "https://ko-fi.com/lucashenriquediniz",
    icon: FiCoffee,
    color: "#FF5E5B",
    onColor: "#111111",
  },
  {
    id: "buymeacoffee",
    name: "Buy Me a Coffee",
    description: "Uma forma simples de apoiar meu trabalho mensalmente.",
    descriptionEn: "A simple way to support my work monthly.",
    url: "https://buymeacoffee.com/lucashenriquediniz",
    icon: FiCreditCard,
    color: "#FFAC04",
    onColor: "#111111",
  },
  {
    id: "paypal",
    name: "PayPal",
    description: "Doe via PayPal. Aceita cartões e saldo internacional.",
    descriptionEn: "Donate via PayPal. Accepts cards and international balance.",
    url: "https://www.paypal.com/donate/?hosted_button_id=QSRGBPBHH3XQU",
    icon: FiSmartphone,
    color: "#0070BA",
    onColor: "#ffffff",
  },
];

const PIX_KEY = "lucas.diniz.hdo@gmail.com";

const PROJECT_NAMES = ["Heartopia Guide", "Weeb Profile", "Instagram Enhancer", "Mannco Enhancer", "Context Tools"];

/** What the crab serves. */
function Coconut() {
  return (
    <svg viewBox="0 0 60 78" className="stand-coconut" focusable="false">
      <path d="M36 34L48 4" stroke="#ff6542" strokeWidth="5" strokeLinecap="round" />
      <path d="M4 40c0 22 11 36 26 36s26-14 26-36z" fill="#3a9b62" />
      <ellipse cx="30" cy="40" rx="26" ry="9" fill="#fffaf0" />
      <ellipse cx="30" cy="41" rx="17" ry="5" fill="#cfe9ee" />
    </svg>
  );
}

export default function DonatePage() {
  const { t, i18n } = useTranslation("common");
  const currentLang = i18n.language?.split("-")[0] || "pt";
  const isEn = currentLang === "en";
  const { isDark, toggleTheme } = useTheme();
  const { copied, copy } = useCopy(PIX_KEY);

  const forcedProject = useMemo(() => {
    if (typeof window === "undefined") return "";
    const value = new URLSearchParams(window.location.search).get("project") ?? "";
    return value.replace(/["']/g, "").trim();
  }, []);

  const isLikelyBrazil = useMemo(() => {
    if (typeof window === "undefined") return currentLang === "pt";
    const lang = (navigator.language || "").toLowerCase();
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return lang.includes("pt-br") || timeZone.includes("America/Sao_Paulo");
  }, [currentLang]);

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

          <div className="stand">
            <div className="stand-awning" aria-hidden="true" />
            <div className="stand-window" aria-hidden="true">
              <Crab alive mood={copied ? "happy" : "wave"} />
              <Coconut />
              <Coconut />
            </div>
            <div className="stand-counter">
              {isLikelyBrazil && (
                <section className="stand-pix">
                  <div>
                    <h2>Pix</h2>
                    <p>{isEn ? "The fastest way in Brazil, with no fee." : "O jeito mais rápido no Brasil, e sem taxa."}</p>
                    <p className="stand-key">{PIX_KEY}</p>
                  </div>
                  <button type="button" onClick={copy} className="beach-button">
                    {copied ? <FiCheck size={16} aria-hidden /> : <FiCopy size={16} aria-hidden />}
                    <span aria-live="polite">{copied ? (isEn ? "Copied" : "Copiado") : isEn ? "Copy the Pix key" : "Copiar a chave Pix"}</span>
                  </button>
                </section>
              )}
              <ul>
                {methods.map(({ id, name, description, descriptionEn, url, icon: Icon, color, onColor }) => (
                  <li key={id}>
                    <a href={url} target="_blank" rel="noreferrer">
                      <span className="stand-icon" style={{ backgroundColor: color, color: onColor }}>
                        <Icon size={20} aria-hidden />
                      </span>
                      <span>
                        <b>{name}</b>
                        {isEn ? descriptionEn : description}
                      </span>
                      <FiArrowUpRight size={18} aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
