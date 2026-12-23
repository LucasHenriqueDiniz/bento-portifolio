import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { FiArrowUpRight, FiCheck, FiCoffee, FiCopy, FiCreditCard, FiSmartphone } from "react-icons/fi";
import SiteHeader from "@/components/SiteHeader";
import SEO from "@/components/SEO";
import RotatingText from "@/components/RotatingText";
import { Crab } from "@/components/crab/Crab";
import { useCopy } from "@/hooks/useCopy";
import { useTheme } from "@/hooks/useTheme";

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
      <div className="flex min-h-screen flex-col bg-canvas text-main transition-colors duration-300">
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} />

        <main className="mx-auto w-full max-w-[720px] flex-1 px-4 pb-10 pt-24 sm:pt-28">
          <Crab alive mood={copied ? "happy" : "wave"} className="w-24" />
          <h1 className="mt-4 text-[clamp(2rem,6vw,3.25rem)] font-black leading-[1.08] tracking-tight">
            {isEn ? "Help" : "Ajude"}{" "}
            {forcedProject ? (
              <span className="inline-flex rounded-xl bg-brand px-3 py-1 text-on-brand">{forcedProject}</span>
            ) : (
              <RotatingText
                texts={PROJECT_NAMES}
                mainClassName="inline-flex rounded-xl bg-brand px-3 py-1 align-middle text-on-brand"
                splitLevelClassName="overflow-hidden"
                staggerFrom="last"
                staggerDuration={0.02}
                rotationInterval={2200}
                transition={{ type: "spring", damping: 24, stiffness: 340 }}
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "-120%", opacity: 0 }}
              />
            )}{" "}
            {isEn ? "stay alive" : "a continuar vivo"}
          </h1>
          <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-sub">
            {isEn
              ? "If you enjoy what I build, consider supporting. Every contribution helps me keep creating open-source tools and content."
              : "Se você curte o que eu construo, considere apoiar. Cada contribuição me ajuda a continuar criando ferramentas e conteúdo open-source."}
          </p>

          {isLikelyBrazil && (
            <section className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-2xl border border-base bg-panel p-5">
              <div className="min-w-0 flex-1 basis-60">
                <h2 className="text-[18px] font-extrabold">Pix</h2>
                <p className="mt-0.5 text-[14px] text-sub">{isEn ? "The fastest way in Brazil, with no fee." : "O jeito mais rápido no Brasil, e sem taxa."}</p>
                <p className="mt-2 break-all text-[15px] font-semibold">{PIX_KEY}</p>
              </div>
              <button
                type="button"
                onClick={copy}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[15px] font-bold text-on-brand transition-colors hover:bg-brand-hover sm:w-auto"
              >
                {copied ? <FiCheck size={16} aria-hidden /> : <FiCopy size={16} aria-hidden />}
                <span aria-live="polite">{copied ? (isEn ? "Copied" : "Copiado") : isEn ? "Copy the Pix key" : "Copiar a chave Pix"}</span>
              </button>
            </section>
          )}

          <ul className="mt-4 divide-y divide-(--border-base) overflow-hidden rounded-2xl border border-base bg-panel">
            {methods.map(({ id, name, description, descriptionEn, url, icon: Icon, color, onColor }) => (
              <li key={id}>
                <a href={url} target="_blank" rel="noreferrer" className="group flex items-center gap-4 p-4 transition-colors hover:bg-panel-hover sm:p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-105 motion-reduce:transition-none" style={{ backgroundColor: color, color: onColor }}>
                    <Icon size={20} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block text-[16px] font-bold">{name}</b>
                    <span className="block text-[14px] leading-snug text-sub">{isEn ? descriptionEn : description}</span>
                  </span>
                  <FiArrowUpRight size={18} aria-hidden className="shrink-0 text-faint transition-colors group-hover:text-main" />
                </a>
              </li>
            ))}
          </ul>
        </main>
      </div>
    </>
  );
}
