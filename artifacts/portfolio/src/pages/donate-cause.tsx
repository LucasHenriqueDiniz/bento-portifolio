import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useRoute } from "wouter";
import { FiArrowLeft } from "react-icons/fi";
import SiteHeader from "@/components/SiteHeader";
import SEO from "@/components/SEO";
import { Decor } from "@/components/beach/Decor";
import { lookOf } from "@/components/beach/look";
import { Scene } from "@/components/beach/Scene";
import { leanOf, shortName } from "@/components/beach/shelf";
import { thumbOf } from "@/components/beach/Sign";
import { Coconut, Stand } from "@/components/beach/Stand";
import { Crab } from "@/components/crab/Crab";
import { usePix, Ways, type WayId } from "@/components/donate/Ways";
import { WORLDS } from "@/components/donate/worlds";
import { projects } from "@/constants";
import { causes, type Cause } from "@/constants/causes";
import { useTheme } from "@/hooks/useTheme";
import { causeSeo } from "@/lib/seo";
import NotFound from "./not-found";

const INK = "#1c1633";

/** Whether dark letters read better than white ones on a color. */
function darkOn(color: string) {
  const [r, g, b] = [1, 3, 5].map((at) => (parseInt(color.slice(at, at + 2), 16) / 255) ** 2.2);
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (light + 0.05) / 0.06 > 1.05 / (light + 0.05);
}

/**
 * The donate page of one project, `/donate/<slug>`: what the money pays for, and a counter with every way to give. The
 * best known ones have a world of their own (components/donate). The others share the beach, in its hour and its place,
 * with their sign in the sand and their colors on the awning: what changes there is in causes.ts and look.ts.
 */
function CausePage({ cause }: { cause: Cause }) {
  const { t, i18n } = useTranslation("common");
  const isEn = i18n.language?.split("-")[0] === "en";
  const lang = isEn ? "en" : "pt";
  const { isDark, toggleTheme } = useTheme();
  const [pointed, setPointed] = useState<WayId | null>(null);
  const project = projects.find(({ id }) => id === cause.project)!;
  const pix = usePix(project.name);
  const look = lookOf(project);
  const world = WORLDS[cause.slug];
  const part = { isEn, pointed, isGlad: pix.copied };

  const words = (
    <div className="donate-text">
      <a href={`/projects/${project.id}`} className="beach-back">
        <FiArrowLeft size={17} aria-hidden />
        {t("cause.project")}
      </a>
      <h1 className="beach-title">
        {t("cause.help")} <span className="donate-name">{shortName(project)}</span> {t("cause.alive")}
      </h1>
      <p>{cause.pays[lang]}</p>
    </div>
  );
  const ways = <Ways isEn={isEn} pix={pix} kofi={cause.kofi} kofiDoes={cause.kofiDoes?.[lang]} onPointed={setPointed} />;

  if (world) {
    return (
      <>
        <SEO {...causeSeo(cause, project, lang)} />
        <div className="beach donate cause cause-world" data-world={cause.slug} data-hour={world.atNight ? "night" : undefined}>
          <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} onBeach atNight={world.atNight} />
          <Scene sea={false} />
          <main>
            {words}
            <div className="cause-world-back" aria-hidden="true">
              <world.Land />
            </div>
            <world.Counter {...part}>{ways}</world.Counter>
            <world.Aside {...part} />
          </main>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO {...causeSeo(cause, project, lang)} />
      <div
        className="beach donate cause"
        data-hour={look.hour}
        data-place={look.place}
        style={{
          ["--sky-a" as string]: look.sky,
          ["--sun" as string]: look.sun,
          ["--one" as string]: look.colors[0],
          ["--two" as string]: look.colors[1],
          ["--on-one" as string]: darkOn(look.colors[0]) ? INK : "#ffffff",
        }}
      >
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} onBeach atNight={look.hour === "night"} />
        <Scene place={look.place} />
        <div className="beach-sand" aria-hidden="true">
          <Decor kind={look.decor} colors={look.colors} className="cause-decor" />
          <div className="beach-dune" />
        </div>

        <main>
          {words}
          <div className="cause-sign signpost" style={{ ["--lean" as string]: leanOf(project) }} aria-hidden="true">
            <div className="signpost-body">
              <div className="signpost-frame">
                <img src={thumbOf(project)} alt="" width={640} height={400} className="signpost-picture" />
              </div>
              <div className="signpost-plank beach-plank">
                <p>{isEn ? project.typeEn : project.type}</p>
              </div>
            </div>
          </div>
          <Stand
            behind={
              <>
                <Crab alive mood={part.isGlad ? "happy" : "wave"} />
                <Coconut />
                <Coconut />
              </>
            }
          >
            {ways}
          </Stand>
        </main>
      </div>
    </>
  );
}

export default function DonateCausePage() {
  const [, params] = useRoute<{ cause: string }>("/donate/:cause");
  const cause = causes.find(({ slug }) => slug === params?.cause);
  return cause ? <CausePage cause={cause} /> : <NotFound />;
}
