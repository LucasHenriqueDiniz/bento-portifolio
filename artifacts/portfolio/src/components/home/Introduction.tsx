import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { SiDiscord, SiGithub, SiInstagram } from "react-icons/si";
import { FiMail } from "react-icons/fi";
import { Linkedin } from "lucide-react";
import { useIsOnScreenAlready } from "@/components/FirstPage";
import { ContactLinks } from "@/constants/contacts";

const PROFILES = [
  { name: "GitHub", href: ContactLinks.github, icon: SiGithub },
  { name: "LinkedIn", href: ContactLinks.linkedin, icon: Linkedin },
  { name: "Instagram", href: ContactLinks.instagram, icon: SiInstagram },
  { name: "Discord", href: ContactLinks.discord, icon: SiDiscord },
  { name: "Email", href: `mailto:${ContactLinks.email}`, icon: FiMail },
];

/** Types `text` out one character at a time; shows it whole when `still`. */
function useTyped(text: string, still: boolean, startDelayMs = 500, stepMs = 34) {
  const [shown, setShown] = useState(still ? text.length : 0);
  useEffect(() => {
    if (still) {
      setShown(text.length);
      return;
    }
    setShown(0);
    let step: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      step = setInterval(() => setShown((n) => (n >= text.length ? n : n + 1)), stepMs);
    }, startDelayMs);
    return () => {
      clearTimeout(start);
      if (step) clearInterval(step);
    };
  }, [text, still, startDelayMs, stepMs]);
  return { typed: text.slice(0, shown), done: shown >= text.length };
}

/** What Lucas does, typed out once; whole from the start for screen readers. */
export function Role({ className = "" }: { className?: string }) {
  const { t } = useTranslation("home");
  const still = useReducedMotion() ?? false;
  const [typedAlready] = useState(useIsOnScreenAlready());
  const { typed, done } = useTyped(t("about.role"), still || typedAlready);
  return (
    <p className={`relative h-[1.4em] whitespace-nowrap ${className}`}>
      <span className="sr-only">{t("about.role")}</span>
      <span aria-hidden>{typed}</span>
      {!done && <span aria-hidden className="ml-px inline-block h-[0.9em] w-px animate-pulse bg-current align-middle" />}
    </p>
  );
}

/** The introduction itself, with the two pages it talks about linked in it. */
export function Story({ className = "", linkClassName }: { className?: string; linkClassName: string }) {
  const { t } = useTranslation("home");
  return (
    <p className={className}>
      {t("about.descriptionPrefix")}
      <Link href="/projects" className={linkClassName}>{t("about.codingLabel")}</Link>
      {t("about.descriptionMiddle")}
      <Link href="/gallery" className={linkClassName}>{t("about.drawingLabel")}</Link>
      {t("about.descriptionSuffix")}
    </p>
  );
}

/** Where else to find him. */
export function Profiles({ className = "", linkClassName }: { className?: string; linkClassName: string }) {
  return (
    <ul className={`flex gap-1.5 ${className}`}>
      {PROFILES.map(({ name, href, icon: Icon }, i) => (
        <motion.li
          key={name}
          initial={{ opacity: 0, scale: 0.4, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.4 + i * 0.06, type: "spring", stiffness: 300, damping: 18 }}
          className="flex-1"
        >
          <a
            href={href}
            target={href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noreferrer"
            aria-label={name}
            title={name}
            className={`flex h-8 items-center justify-center rounded-[10px] transition-all duration-200 hover:-translate-y-0.5 pointer-coarse:h-11 ${linkClassName}`}
          >
            <Icon size={15} aria-hidden />
          </a>
        </motion.li>
      ))}
    </ul>
  );
}
