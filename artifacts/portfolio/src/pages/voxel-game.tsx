import { ArrowDown, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import SEO from "@/components/SEO";
import { SiteFooter } from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { CityMap } from "@/components/game/CityMap";
import { Crash } from "@/components/game/Crash";
import { Devlog } from "@/components/game/Devlog";
import { Film } from "@/components/game/Film";
import { Skies } from "@/components/game/Skies";
import { Sprint } from "@/components/game/Sprint";
import { Streets } from "@/components/game/Streets";
import { voxelGame } from "@/constants/voxelGame";
import { useTheme } from "@/hooks/useTheme";

/** The page of the voxel zombie game: what it looks like, what works already, its diary, and what comes next. */
export default function VoxelGamePage() {
  const { isDark, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation("game");
  const lang = i18n.language?.split("-")[0] === "en" ? "en" : "pt";

  return (
    <>
      <SEO title={voxelGame.name} description={voxelGame.summary[lang]} url={voxelGame.path} image={voxelGame.cover} />
      <div className="game bg-canvas text-main">
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} />
        <main>
          <section className="game-top">
            <Streets takes={voxelGame.top} />
            <div className="game-top-words">
              <p className="game-top-stage">
                {voxelGame.stage[lang]}
                {!voxelGame.hasFinalName && <span>{t("workingTitle")}</span>}
              </p>
              <h1 className="beach-title">{voxelGame.name}</h1>
              <p className="game-top-line">{voxelGame.tagline[lang]}</p>
              <div className="game-top-ways">
                <a href="#today">
                  {t("top.today")}
                  <ArrowDown size={17} aria-hidden />
                </a>
                <a href="#devlog">{t("top.devlog")}</a>
              </div>
            </div>
          </section>

          <section aria-labelledby="today">
            <h2 id="today" className="beach-title">{t("today.title")}</h2>
            <div className="shots">
              <Skies lang={lang} />
              <article className="shot shot-combat">
                <Film take={voxelGame.combat} />
                <div className="shot-words">
                  <h3>{t("today.combat.title")}</h3>
                  <p>{t("today.combat.text")}</p>
                  <ul>{voxelGame.weapons[lang].map((weapon) => <li key={weapon}>{weapon}</li>)}</ul>
                </div>
              </article>
              <article className="shot shot-gore">
                <Film take={voxelGame.gore} />
                <div className="shot-words">
                  <h3>{t("today.gore.title")}</h3>
                  <p>{t("today.gore.text")}</p>
                </div>
              </article>
              {(["wounds", "inventory"] as const).map((screen) => (
                <article key={screen} className={`shot shot-${screen}`}>
                  <div className="shot-words">
                    <h3>{t(`today.${screen}.title`)}</h3>
                    <p>{t(`today.${screen}.text`)}</p>
                  </div>
                  <div className="shot-screen">
                    <Film take={{ still: screen === "wounds" ? "saude" : "mochila" }} alt={t(`today.${screen}.alt`)} />
                  </div>
                </article>
              ))}
              <article className="shot shot-vehicles">
                {voxelGame.crash ? <Crash {...voxelGame.crash} /> : <div className="shot-car"><Film take={voxelGame.car} alt={t("today.vehicles.car")} /></div>}
                <div className="shot-driving">
                  <Film take={voxelGame.driving} />
                  <div className="shot-words">
                    <h3>{t("today.vehicles.title")}</h3>
                    <p>{t("today.vehicles.text")}</p>
                  </div>
                </div>
              </article>
              <CityMap lang={lang}>
                <h3>{t("today.map.title")}</h3>
                <p>{t("today.map.text")}</p>
              </CityMap>
              <article className="shot shot-city">
                {voxelGame.city.map((take) => <Film key={take.still} take={take} />)}
                <div className="shot-words">
                  <h3>{t("today.city.title")}</h3>
                  <p>{t("today.city.text")}</p>
                </div>
              </article>
            </div>
          </section>

          <section aria-labelledby="devlog" className="devlog">
            <h2 id="devlog" className="beach-title">{t("devlog.title")}</h2>
            <Devlog lang={lang} />
          </section>

          <Sprint lang={lang} />

          <section className="game-end">
            <div>
              <h2 className="beach-title">{t("end.title")}</h2>
              <p>{t("end.text")}</p>
            </div>
            <Link href="/contact" className="group">
              {t("end.contact")}
              <ArrowRight size={17} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/projects">{t("end.projects")}</Link>
          </section>
          <p className="game-credit">
            {t("credit")} <a href={voxelGame.model.url} target="_blank" rel="noreferrer">{voxelGame.model.name}</a>.
          </p>
        </main>
        <SiteFooter className="pb-4 text-sub" />
      </div>
    </>
  );
}
