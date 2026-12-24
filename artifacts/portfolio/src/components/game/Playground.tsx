import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ZombieStage } from "@/components/zombie/ZombieStage";
import type { StageName } from "@/components/zombie/stages";
import type { WeaponName } from "@/components/zombie/weapon";
import { GAME_PICTURES } from "@/constants/voxelGame";

const WEAPONS: { name: WeaponName; icon: string }[] = [{ name: "axe", icon: "machado" }, { name: "machete", icon: "facao" }, { name: "sledge", icon: "marreta" }];
const PLACES: StageName[] = ["night", "day", "inside"];

/** The top of the page: a street with zombies to hit, the weapon to do it with, and the name of the game over it. */
export function Playground({ children }: { children: ReactNode }) {
  const { t } = useTranslation("game");
  const [weapon, setWeapon] = useState<WeaponName>("axe");
  const [place, setPlace] = useState<StageName>("night");
  const [hits, setHits] = useState(0);

  return (
    <section className="play" data-place={place}>
      <ZombieStage stage={place} weapon={weapon} label={t("play.hit")} posters={["-cheia", "-pe"]} isFirst onHit={() => setHits((before) => before + 1)} />
      <div className="play-words">{children}</div>
      <div className="play-tools">
        <div role="group" aria-label={t("play.weapon")} className="play-picks">
          {WEAPONS.map(({ name, icon }) => (
            <button key={name} type="button" aria-pressed={name === weapon} onClick={() => setWeapon(name)}>
              <img src={`${GAME_PICTURES}/icone-${icon}.png`} alt="" />
              {t(`play.${name}`)}
            </button>
          ))}
        </div>
        <div role="group" aria-label={t("play.place")} className="play-picks">
          {PLACES.map((name) => (
            <button key={name} type="button" aria-pressed={name === place} onClick={() => setPlace(name)}>
              <i data-place={name} aria-hidden />
              {t(`play.${name}`)}
            </button>
          ))}
        </div>
      </div>
      <p className="play-hits">
        {/* Each blow makes it jump. */}
        <b key={hits}>{hits}</b> {t(hits === 1 ? "play.oneHit" : "play.hits")}
      </p>
    </section>
  );
}
