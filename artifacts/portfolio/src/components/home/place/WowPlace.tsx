import { useEffect, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { WowCard } from "../WowCard";
import { BalloonsCard } from "./BalloonsCard";
import { QuestionCard } from "./QuestionCard";
import { ZombieCard } from "./ZombieCard";
import "./place.css";

const CHOICES = ["now", "one", "two", "three"] as const;

/**
 * Only in the preview: the Warcraft card and the three ideas for its place, one at a time, chosen by the buttons
 * at the top or by the address, `?lugar=1` to `3`. Before this goes live, the chosen one goes in the place of this.
 */
export function WowPlace(props: ComponentProps<typeof WowCard>) {
  const { t } = useTranslation("home");
  const [choice, setChoice] = useState(1);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const asked = Number(new URLSearchParams(window.location.search).get("lugar") ?? NaN);
    if (CHOICES[asked]) setChoice(asked);
  }, []);

  return (
    <>
      {choice === 0 && <WowCard {...props} />}
      {choice === 1 && <ZombieCard />}
      {choice === 2 && <QuestionCard />}
      {choice === 3 && <BalloonsCard />}
      {/* Out of the card, which holds what is fixed in it. */}
      {mounted &&
        createPortal(
          <div className="chooser" role="group" aria-label={t("place.chooser.label")} title={t("place.chooser.label")}>
            {CHOICES.map((name, i) => (
              <button key={name} type="button" aria-pressed={i === choice} onClick={() => setChoice(i)}>
                {t(`place.chooser.${name}`)}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
