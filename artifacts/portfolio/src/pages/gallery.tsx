import { Fragment, useCallback, useEffect, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import SEO from "@/components/SEO";
import SiteHeader from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Decor } from "@/components/beach/Decor";
import { Scene } from "@/components/beach/Scene";
import { Crab } from "@/components/crab/Crab";
import { Cabins } from "@/components/gallery/Cabins";
import { Cinema } from "@/components/gallery/Cinema";
import { CloseUp } from "@/components/gallery/CloseUp";
import { Easel, IceFloe } from "@/components/gallery/Drawings";
import { Hung, Rope, openFrom, type OnOpen } from "@/components/gallery/Rope";
import { pictureOf, yearsOf } from "@/components/gallery/pictures";
import { useCloseUp } from "@/components/gallery/useCloseUp";
import { FILMS, ONE_A_YEAR, PIECES, PIECES_BY_YEAR, PINGOS, PINGO_ICONS, ROOMS, SENSITIVE, type Room } from "@/constants/gallery";
import { useTheme } from "@/hooks/useTheme";
import "@/components/beach/beach.css";
import "@/components/gallery/expo.css";

const PARTS = [...ROOMS.map(({ id }) => id), "cinema", "cabins", "pingo"] as const;
type Part = (typeof PARTS)[number];
const HAS_LINE: Part[] = ["robots", "cinema", "cabins", "pingo"];
/** What somebody left on the sand by each room. */
const LEFT_BY: Record<Room["id"], ReactNode> = {
  color: (
    <>
      <Decor kind="parasol" className="expo-parasol" />
      <Decor kind="ball" colors={["#1f9fb4", "#fffaf0"]} className="expo-ball" />
    </>
  ),
  blue: <Decor kind="surfboard" colors={["#3a4be0", "#fffaf0"]} className="expo-surfboard" />,
  ink: <Decor kind="chest" className="expo-chest" />,
  robots: <Decor kind="castle" colors={["#ff6542", "#e6b870"]} className="expo-castle" />,
  marks: <Decor kind="bucket" colors={["#ffd45e", "#ff6542"]} className="expo-bucket" />,
};

const years = [...PIECES_BY_YEAR, ...SENSITIVE].map(({ year }) => Number(year));
const COUNT = { count: years.length, first: Math.min(...years), last: Math.max(...years) };

/** The part of the exhibition the visitor is in. */
function usePart() {
  const [part, setPart] = useState<Part | null>(null);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    // A line across the middle of the screen: only one part is on it.
    const watching = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (isIntersecting) setPart(target.id as Part);
        else setPart((old) => (old === target.id ? null : old));
      }
    }, { rootMargin: "-50% 0px -50% 0px" });
    PARTS.forEach((id) => watching.observe(document.getElementById(id)!));
    return () => watching.disconnect();
  }, []);
  return part;
}

export default function GalleryPage() {
  const { t } = useTranslation(["gallery", "common"]);
  const { isDark, toggleTheme } = useTheme();
  const { open, show, move, close, closed } = useCloseUp();
  const part = usePart();

  const onOpen: OnOpen = useCallback((piece, from) => show(piece, SENSITIVE.includes(piece) ? [piece] : PIECES, from), [show]);
  const onOpenByYear: OnOpen = useCallback((piece, from) => show(piece, PIECES_BY_YEAR, from), [show]);

  const sign = (id: Part, when?: string): ReactNode => (
    <header className="expo-sign">
      <h2 id={`${id}-name`} className="beach-title">{t(`rooms.${id}`)}</h2>
      {when && <p className="expo-when">{when}</p>}
      {HAS_LINE.includes(id) && <p>{t(`lines.${id}`)}</p>}
    </header>
  );

  return (
    <>
      <SEO title={t("common:seo.gallery.title")} description={t("common:seo.gallery.description")} url="/gallery" />
      <div className="beach expo" data-hour="sunset">
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} onBeach />
        <Scene />
        <div className="expo-sand" aria-hidden="true" />

        <main>
          <div className="expo-top">
            <div className="expo-title">
              <h1 className="beach-title">{t("title")}</h1>
              <p className="expo-count">{t("count", COUNT)}</p>
              <p>{t("lead")}</p>
            </div>
            <div className="expo-painter" aria-hidden="true">
              <Easel />
              <Crab alive mood="point" />
            </div>
            <ol className="years" aria-label={t("byYear")}>
              {ONE_A_YEAR.map((piece, i) => (
                <li key={piece.year} data-cut-out={piece.isCutOut} style={{ ["--ratio" as string]: piece.width / piece.height, ["--turn" as string]: i % 2 ? 1 : -1 }}>
                  <a href={`#${piece.id}`} aria-haspopup="dialog" aria-label={`${piece.year}: ${piece.title}`} title={piece.title} onClick={openFrom(piece, onOpenByYear)}>
                    <span className="piece-paper">
                      <img {...pictureOf(piece)} alt="" sizes="240px" width={piece.width} height={piece.height} decoding="async" draggable={false} />
                    </span>
                    <b className="beach-title">{piece.year}</b>
                  </a>
                </li>
              ))}
            </ol>
          </div>

          <nav className="expo-parts" aria-label={t("rooms.label")}>
            {PARTS.map((id) => (
              <a key={id} href={`#${id}`} aria-current={part === id ? "true" : undefined}>
                {t(`rooms.${id}`)}
              </a>
            ))}
          </nav>

          {ROOMS.map(({ id, ropes }, room) => (
            <section key={id} id={id} aria-labelledby={`${id}-name`} className="expo-part">
              {sign(id, yearsOf(ropes.flat(), t("to")))}
              {LEFT_BY[id]}
              {/* The posts go down behind the ridge before them, and the next ones are before it. */}
              {ropes.map((pieces, i) => (
                <Fragment key={pieces[0].id}>
                  <Rope pieces={pieces} turn={room + i} layer={2 * i + 1} soon={room === 0 && i === 0} onOpen={onOpen} />
                  <div className="expo-ridge" style={{ zIndex: 2 * i + 2 }} aria-hidden="true" />
                </Fragment>
              ))}
            </section>
          ))}

          <section id="cinema" aria-labelledby="cinema-name" className="beach expo-part expo-night" data-hour="night">
            {sign("cinema", yearsOf(FILMS, t("to")))}
            <Cinema onOpen={onOpen} />
          </section>

          <section id="cabins" aria-labelledby="cabins-name" className="expo-part expo-cabins">
            {sign("cabins")}
            <Cabins onOpen={onOpen} />
            <Decor kind="parasol" className="expo-parasol" />
            <Decor kind="ball" colors={["#1f9fb4", "#fffaf0"]} className="expo-ball" />
          </section>

          <section id="pingo" aria-labelledby="pingo-name" className="expo-part expo-sea">
            {sign("pingo", yearsOf(PINGOS, t("to")))}
            <div className="pingos">
              <div className="floe">
                <IceFloe />
                <ul>
                  {PINGOS.map((piece) => (
                    <Hung key={piece.id} piece={piece} sizes="(min-width: 700px) 18vw, 44vw" onOpen={onOpen} />
                  ))}
                </ul>
              </div>
              <div className="pingo-icons">
                <ul>
                  <Hung piece={PINGO_ICONS} lean={1.2} sizes="(min-width: 700px) 26vw, 80vw" onOpen={onOpen} />
                </ul>
                <p>{t("pingo.icons")}</p>
                <Link href="/projects/koto-by-pingo" className="beach-button beach-button-quiet">{t("pingo.project")}</Link>
              </div>
            </div>
            <SiteFooter />
          </section>
        </main>

        {open && <CloseUp order={open.order} id={open.id} from={open.from} onMove={move} onClose={close} onClosed={closed} />}
      </div>
    </>
  );
}
