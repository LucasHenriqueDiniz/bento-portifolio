import { useEffect, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import type { StageName } from "@/components/zombie/stages";
import { WowCard } from "../WowCard";
import { ZombieCard } from "./ZombieCard";

const CHOICES: { name: string; stage?: StageName }[] = [{ name: "now" }, { name: "one", stage: "night" }, { name: "two", stage: "day" }, { name: "three", stage: "inside" }];

/**
 * Only in the preview: the Warcraft card and the three cards of the game for its place, one at a time, chosen by the
 * buttons at the top or by the address, `?cartao=1` to `3`. Before this goes live, the chosen one takes its place.
 */
export function WowPlace(props: ComponentProps<typeof WowCard>) {
  const { t } = useTranslation("home");
  const [choice, setChoice] = useState(1);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const asked = Number(new URLSearchParams(window.location.search).get("cartao") ?? NaN);
    if (CHOICES[asked]) setChoice(asked);
  }, []);
  const { stage } = CHOICES[choice];

  return (
    <>
      {stage ? <ZombieCard key={stage} stage={stage} /> : <WowCard {...props} />}
      {/* Out of the card, which holds what is fixed in it. */}
      {mounted &&
        createPortal(
          <div className="chooser" role="group" aria-label={t("zombie.chooser.label")} title={t("zombie.chooser.label")}>
            {CHOICES.map(({ name }, i) => (
              <button key={name} type="button" aria-pressed={i === choice} onClick={() => setChoice(i)}>
                {t(`zombie.chooser.${name}`)}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
