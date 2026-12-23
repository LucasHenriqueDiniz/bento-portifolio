import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Check, Copy, Github, Instagram, Linkedin, Mail, Send } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SEO from "@/components/SEO";
import { SiteFooter } from "@/components/SiteFooter";
import { Decor } from "@/components/beach/Decor";
import { Scene } from "@/components/beach/Scene";
import { Crab } from "@/components/crab/Crab";
import { useCopy } from "@/hooks/useCopy";
import { useTheme } from "@/hooks/useTheme";
import { ContactLinks } from "@/constants";

const PROFILES = [
  { name: "GitHub", handle: "LucasHenriqueDiniz", href: ContactLinks.github, icon: Github },
  { name: "LinkedIn", handle: "lucas-diniz-ostroski", href: ContactLinks.linkedin, icon: Linkedin },
  { name: "Instagram", handle: "lucasdinizostroski", href: ContactLinks.instagram, icon: Instagram },
];

// Longer than this, some email apps do not open what the link has.
const LONGEST = 1_500;

/** Over the corner of the stamp, as the post office leaves it. */
function Postmark() {
  return (
    <svg viewBox="0 0 230 110" className="postmark" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2.5">
        <circle cx="55" cy="55" r="51" />
        <circle cx="55" cy="55" r="31" />
        <path d="M112 30q14-9 28 0t28 0 28 0 28 0M114 47q14-9 28 0t28 0 28 0 28 0M114 64q14-9 28 0t28 0 28 0 28 0M112 81q14-9 28 0t28 0 28 0 28 0" />
      </g>
      <path id="postmark-round" d="M55 55m-37 0a37 37 0 1 1 74 0a37 37 0 1 1-74 0" fill="none" />
      <text fontSize="12.5" fontWeight="700" letterSpacing="1.6" fill="currentColor">
        <textPath href="#postmark-round">PORTO ALEGRE • RS • BRASIL •</textPath>
      </text>
    </svg>
  );
}

/** A postcard on the beach: the visitor writes on it and it opens in their own email, or picks another address. */
export default function ContactPage() {
  const { isDark, toggleTheme } = useTheme();
  const { t } = useTranslation("common");
  const [text, setText] = useState("");
  const [isWriting, setIsWriting] = useState(false);
  const [wasOpened, setWasOpened] = useState(false);
  const { copied, copy } = useCopy(ContactLinks.email);

  const email = `mailto:${ContactLinks.email}?subject=${encodeURIComponent(t("contact.subject"))}${text.trim() && `&body=${encodeURIComponent(text)}`}`;

  return (
    <>
      <SEO title={t("seo.contact.title")} description={t("seo.contact.description")} url="/contact" />
      <div className="beach contact" data-hour="dawn">
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} onBeach />
        <Scene />

        <main>
          <section className="postcard" data-opened={wasOpened || undefined}>
            <div className="postcard-message">
              <h1 className="beach-title">{t("contact.title")}</h1>
              <p>{t("contact.invite")}</p>
              <textarea
                aria-label={t("contact.message")}
                placeholder={t("contact.placeholder")}
                rows={5}
                maxLength={LONGEST}
                value={text}
                onChange={(event) => setText(event.target.value)}
                onFocus={() => setIsWriting(true)}
                onBlur={() => setIsWriting(false)}
              />
              <div className="postcard-send">
                <a href={email} className="beach-button" onClick={() => setWasOpened(true)}>
                  <Send size={17} aria-hidden />
                  {t("contact.open")}
                </a>
                <p role="status">{wasOpened && t("contact.notOpened")}</p>
              </div>
            </div>

            <div className="postcard-address">
              <div className="postcard-stamp" aria-hidden="true">
                <span>
                  <Decor kind="parasol" />
                </span>
                <Postmark />
              </div>
              <h2>{t("contact.to")}</h2>
              <ul>
                <li>
                  <a href={`mailto:${ContactLinks.email}`} aria-label={`Email: ${ContactLinks.email}`}>
                    <Mail size={18} aria-hidden />
                    <span>{ContactLinks.email}</span>
                  </a>
                  <button type="button" onClick={copy} aria-label={t("contact.copy")} title={t("contact.copy")}>
                    {copied ? <Check size={18} aria-hidden /> : <Copy size={17} aria-hidden />}
                  </button>
                  <span role="status" className="sr-only">{copied && t("contact.copied")}</span>
                </li>
                {PROFILES.map(({ name, handle, href, icon: Icon }) => (
                  <li key={name}>
                    <a href={href} target="_blank" rel="noreferrer" aria-label={`${name}: ${handle}`}>
                      <Icon size={18} aria-hidden />
                      <span>{handle}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </main>

        <div className="beach-sand">
          <div className="beach-dune" aria-hidden="true" />
          <Decor kind="bottle" colors={["#3aa87c", "#fffaf0"]} className="contact-bottle" />
          <div className="contact-crab" aria-hidden="true">
            <Crab alive mood={wasOpened || copied ? "happy" : isWriting ? "point" : "wave"} />
          </div>
          <SiteFooter className="contact-foot" />
        </div>
      </div>
    </>
  );
}
