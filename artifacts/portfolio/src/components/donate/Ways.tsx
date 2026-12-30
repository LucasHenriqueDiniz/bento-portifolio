import { useMemo } from "react";
import type { IconType } from "react-icons";
import { FiArrowUpRight, FiCheck, FiCopy } from "react-icons/fi";
import { SiBuymeacoffee, SiKofi, SiPaypal, SiPix } from "react-icons/si";
import { useCopy } from "@/hooks/useCopy";
import { PIX_KEY, pixCode } from "./pix";
import { Qr } from "./Qr";

export type WayId = "pix" | "kofi" | "paypal" | "buymeacoffee";

interface Way {
  id: WayId;
  name: string;
  url: string;
  icon: IconType;
  color: string;
  /** What reads on that color. */
  onColor: string;
  says: { pt: string; en: string };
}

const PAYPAL: Way = {
  id: "paypal",
  name: "PayPal",
  url: "https://www.paypal.com/donate/?hosted_button_id=QSRGBPBHH3XQU",
  icon: SiPaypal,
  color: "#0070ba",
  onColor: "#ffffff",
  says: { pt: "Com o saldo da conta ou com cartão.", en: "With your balance or with a card." },
};

const BUY_ME_A_COFFEE: Way = {
  id: "buymeacoffee",
  name: "Buy Me a Coffee",
  url: "https://buymeacoffee.com/lucashenriquediniz",
  icon: SiBuymeacoffee,
  color: "#ffdd00",
  onColor: "#111111",
  says: { pt: "Cartão, Apple Pay ou Google Pay.", en: "Card, Apple Pay or Google Pay." },
};

/** Ko-fi has a page for each project, not one for all of them. */
const kofiAt = (page: string): Way => ({
  id: "kofi",
  name: "Ko-fi",
  url: `https://ko-fi.com/${page}`,
  icon: SiKofi,
  color: "#ff5e5b",
  onColor: "#ffffff",
  says: { pt: "Cartão, Apple Pay ou Google Pay. Dá para ser todo mês.", en: "Card, Apple Pay or Google Pay. It can be monthly too." },
});

/** The most used ones first: who pays with a card finds it before PayPal, on Ko-fi or, without it, on the other one. */
const waysOf = (kofi?: string): Way[] => (kofi ? [kofiAt(kofi), PAYPAL, BUY_ME_A_COFFEE] : [BUY_ME_A_COFFEE, PAYPAL]);

const BRAZIL = /^America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Rio_Branco|Boa_Vista|Araguaina|Santarem|Eirunepe|Noronha)$/;

/** Pix only moves between Brazilian banks: in English it is for who reads the page from Brazil. */
function takesPix(isEn: boolean) {
  if (!isEn) return true;
  if (typeof window === "undefined") return false;
  return navigator.language.toLowerCase().startsWith("pt-br") || BRAZIL.test(Intl.DateTimeFormat().resolvedOptions().timeZone ?? "");
}

/** Long enough to read what to do with it. */
const SAID_FOR_MS = 5_000;

/** The Pix code of what is being helped, and whether it, or the key, was just copied. */
export function usePix(what: string) {
  const code = useMemo(() => pixCode(what), [what]);
  const whole = useCopy(code, SAID_FOR_MS);
  const key = useCopy(PIX_KEY, SAID_FOR_MS);
  return { code, whole, key, copied: whole.copied || key.copied };
}

/** Every way to give, as they are on a counter: Pix whole, ready to pay, and a link for each of the others. */
export function Ways({
  isEn,
  pix,
  kofi,
  kofiDoes,
  onPointed,
}: {
  isEn: boolean;
  pix: ReturnType<typeof usePix>;
  kofi?: string;
  /** What only Ko-fi does on the project's site. */
  kofiDoes?: string;
  /** Tells which one the reader has under the pointer or in focus. */
  onPointed?: (way: WayId | null) => void;
}) {
  const inBrazil = useMemo(() => takesPix(isEn), [isEn]);
  const pointing = (way: WayId) => ({
    onPointerEnter: () => onPointed?.(way),
    onPointerLeave: () => onPointed?.(null),
    onFocus: () => onPointed?.(way),
    onBlur: () => onPointed?.(null),
  });

  return (
    <>
      {inBrazil && (
        <section className="ways-pix" {...pointing("pix")}>
          <Qr code={pix.code} label={isEn ? "QR code to pay with Pix" : "QR code para pagar com Pix"} />
          <div className="ways-pix-text">
            <h2>
              <SiPix size={19} aria-hidden />
              Pix
            </h2>
            <p>
              <span className="ways-wide">{isEn ? "Scan it in your bank's app, or copy the code and paste it there." : "Leia o código no app do seu banco, ou copie e cole lá."}</span>
              <span className="ways-narrow">{isEn ? "Copy the code and paste it in your bank's app." : "Copie o código e cole no app do seu banco."}</span>{" "}
              {isEn ? "No fee." : "Sem taxa."}
            </p>
            <button type="button" onClick={pix.whole.copy} className="beach-button">
              {pix.whole.copied ? <FiCheck size={16} aria-hidden /> : <FiCopy size={16} aria-hidden />}
              <span aria-live="polite">{pix.whole.copied ? (isEn ? "Copied! Paste it in the app" : "Copiado! Cole no app") : isEn ? "Copy the Pix code" : "Copiar o código Pix"}</span>
            </button>
            <button type="button" onClick={pix.key.copy} className="ways-key">
              <span aria-live="polite">{pix.key.copied ? (isEn ? "Key copied:" : "Chave copiada:") : isEn ? "Or copy the key:" : "Ou copie a chave:"}</span> <b>{PIX_KEY}</b>
            </button>
          </div>
        </section>
      )}
      <ul className="ways">
        {waysOf(kofi).map(({ id, name, url, icon: Icon, color, onColor, says }) => (
          <li key={id}>
            <a href={url} target="_blank" rel="noreferrer" {...pointing(id)}>
              <span className="ways-icon" style={{ backgroundColor: color, color: onColor }}>
                <Icon size={23} aria-hidden />
              </span>
              <span className="ways-text">
                <b>{name}</b>
                {id === "kofi" && kofiDoes && <em>{kofiDoes}</em>}
                <span>{isEn ? says.en : says.pt}</span>
              </span>
              <FiArrowUpRight size={18} aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
