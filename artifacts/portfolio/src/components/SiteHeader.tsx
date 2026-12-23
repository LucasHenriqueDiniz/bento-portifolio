import { useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/i18n/LanguageSwitcher";
import StaggeredMenu from "@/components/StaggeredMenu";
import { Crab } from "@/components/crab/Crab";
import { ContactLinks } from "@/constants";

interface SiteHeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  /** Lets the sky through, on the pages that have one (components/beach). */
  onBeach?: boolean;
  /** The page is at night whatever the theme is, as some projects are. */
  atNight?: boolean;
}

export default function SiteHeader({ isDark, onToggleTheme, onBeach = false, atNight = false }: SiteHeaderProps) {
  const { t } = useTranslation("common");
  const [location] = useLocation();
  const header = useRef<HTMLElement>(null);

  // With nothing behind it, the header is only the sky; over what was scrolled, it needs a color.
  useEffect(() => {
    if (!onBeach) return;
    const onScroll = () => header.current?.toggleAttribute("data-scrolled", window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [onBeach]);

  const links = [
    { href: "/", label: t("nav.home") },
    { href: "/projects", label: t("nav.projects") },
    { href: "/resume", label: t("nav.resume") },
    { href: "/contact", label: t("nav.contact") },
  ];

  return (
    <header ref={header} className={`fixed top-0 left-0 right-0 z-50 h-14 px-4 sm:px-6 ${onBeach ? "beach-header" : "border-b border-base bg-header backdrop-blur-xl"}`}>
      <div className="mx-auto flex h-full w-full max-w-[1200px] items-center justify-between gap-3">
        <Link href="/" className="crab-host inline-flex min-h-11 items-center gap-2 rounded-xl px-1.5 py-1 transition-colors hover:bg-(--bg-panel)/70">
          <Crab small className="w-9" />
          <span className="font-bold text-[15px] tracking-tight text-main">
            lucas<span className="text-brand">hdo</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1.5 rounded-2xl border border-base bg-(--bg-panel)/75 px-1.5 py-1 shadow-sm">
          {links.map((item) => {
            const active = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 text-[12px] font-semibold rounded-xl border transition-all ${
                  active
                    ? "text-main border-base bg-canvas shadow-sm"
                    : "text-faint border-transparent hover:text-main hover:border-(--border-base)/70 hover:bg-panel"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2 rounded-2xl border border-base bg-(--bg-panel)/75 px-1.5 py-1 shadow-sm">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={t(isDark ? "buttons.themeLight" : "buttons.themeDark")}
            title={t(isDark ? "buttons.themeLight" : "buttons.themeDark")}
            className="w-8 h-8 rounded-lg flex items-center justify-center border border-base bg-panel text-faint transition-colors hover:text-main hover:bg-panel-hover"
          >
            {/* By class, not by isDark: the server's HTML comes before the theme is known. */}
            <Sun size={14} className="hidden dark:block" />
            <Moon size={14} className="dark:hidden" />
          </button>
        </div>

        <div className="md:hidden flex items-center">
          <StaggeredMenu
            isFixed
            isDark={isDark}
            closedColor={atNight ? "text-[#fff3e0]" : undefined}
            onToggleTheme={onToggleTheme}
            items={links.map((l) => ({ label: l.label, ariaLabel: t("menu.goTo", { page: l.label }), link: l.href }))}
            socialItems={[
              { label: "GitHub", link: ContactLinks.github },
              { label: "LinkedIn", link: ContactLinks.linkedin },
              { label: "Instagram", link: ContactLinks.instagram },
            ]}
            displaySocials
            displayItemNumbering
            colors={isDark ? ["#2a2a2a", "#1f1f1f"] : ["#F2E9E2", "#D8C8B9"]}
            accentColor="var(--accent-text)"
          />
        </div>
      </div>
    </header>
  );
}
