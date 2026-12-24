import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { ArrowUpRight } from "lucide-react";
import { Card } from "@/components/Card";
import { useCarousel } from "@/components/CarouselProgress";

/** The drawings on the card, and the part of each that shows while it is only a strip. */
const DRAWINGS = [
  { name: "baloon-rust", at: "19% 60%" },
  { name: "redhair-rainjacket", at: "50% 22%" },
  { name: "WiP-galinheiro", at: "74% 60%" },
  { name: "snake-babe", src: "/gallery/web/snake-babe-480.webp", at: "50% 22%" },
  { name: "bully", at: "52% 16%" },
  { name: "chu-e-elvy", at: "76% 12%" },
];

/**
 * The way into the gallery: its drawings side by side as strips, one of them open. Each has its turn, and
 * the one under the mouse opens at once.
 */
export function GalleryCard() {
  const { t } = useTranslation("home");
  const still = useReducedMotion() ?? false;
  const [reached, setReached] = useState(false);
  const { index, setIndex } = useCarousel(DRAWINGS.length, reached || still);

  return (
    <Card className="h-full" glowColor="var(--accent-glow)">
      <a href="/gallery" className="drawings group" onMouseEnter={() => setReached(true)} onMouseLeave={() => setReached(false)}>
        {DRAWINGS.map(({ name, at, src = `/gallery/thumbs/${name}.webp` }, i) => (
          <span key={name} className="drawing" data-open={i === index} onMouseEnter={() => setIndex(i)}>
            <img src={src} alt="" loading="lazy" draggable={false} style={{ objectPosition: at }} />
          </span>
        ))}
        <span className="drawings-words">
          <span className="min-w-0">
            <span className="block text-[15px] font-black leading-tight tracking-tight">{t("galleryCta.title")}</span>
            <span className="block text-[11px] text-white/85">{t("galleryCta.subtitle")}</span>
          </span>
          <ArrowUpRight size={16} aria-hidden className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </a>
    </Card>
  );
}
