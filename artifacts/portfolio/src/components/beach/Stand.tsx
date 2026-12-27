import type { ReactNode } from "react";
import { FiArrowUpRight, FiCoffee, FiCreditCard, FiSmartphone } from "react-icons/fi";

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
    id: "buymeacoffee",
    name: "Buy Me a Coffee",
    description: "Uma forma simples de apoiar meu trabalho.",
    descriptionEn: "A simple way to support my work.",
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

/** Ko-fi has a page for each project, not one for all of them. */
const kofiOf = (page: string): DonateMethod => ({
  id: "kofi",
  name: "Ko-fi",
  description: "Apoie com um café virtual. Rápido, fácil e sem taxas.",
  descriptionEn: "Support with a virtual coffee. Quick, easy, and fee-free.",
  url: `https://ko-fi.com/${page}`,
  icon: FiCoffee,
  color: "#FF5E5B",
  onColor: "#111111",
});

/** What the crab serves. */
export function Coconut() {
  return (
    <svg viewBox="0 0 60 78" className="stand-coconut" focusable="false">
      <path d="M36 34L48 4" stroke="#ff6542" strokeWidth="5" strokeLinecap="round" />
      <path d="M4 40c0 22 11 36 26 36s26-14 26-36z" fill="#3a9b62" />
      <ellipse cx="30" cy="40" rx="26" ry="9" fill="#fffaf0" />
      <ellipse cx="30" cy="41" rx="17" ry="5" fill="#cfe9ee" />
    </svg>
  );
}

/** The ways to give, as links on the counter: all of them, or the ones asked for, after the project's own Ko-fi page. */
export function DonateMethods({ isEn, only, kofi }: { isEn: boolean; only?: string[]; kofi?: string }) {
  const shown = methods.filter(({ id }) => !only || only.includes(id));
  return (
    <ul>
      {(kofi ? [kofiOf(kofi), ...shown] : shown).map(({ id, name, description, descriptionEn, url, icon: Icon, color, onColor }) => (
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
  );
}

/** A stand on the sand: the awning, who is behind the counter, and what is on it. */
export function Stand({ behind, children }: { behind: ReactNode; children: ReactNode }) {
  return (
    <div className="stand">
      <div className="stand-awning" aria-hidden="true" />
      <div className="stand-window" aria-hidden="true">
        {behind}
      </div>
      <div className="stand-counter">{children}</div>
    </div>
  );
}
