import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface TextPressureProps {
  text?: string;
  fontFamily?: string;
  /** A font file, declared through @font-face. */
  fontUrl?: string;
  /** A stylesheet that declares the font itself, such as the Google Fonts CSS API. */
  fontStylesheet?: string;
  width?: boolean;
  weight?: boolean;
  italic?: boolean;
  alpha?: boolean;
  flex?: boolean;
  stroke?: boolean;
  scale?: boolean;
  textColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  className?: string;
  minFontSize?: number;
}

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
};

const getAttr = (distance: number, maxDist: number, minVal: number, maxVal: number) => {
  const val = maxVal - Math.abs((maxVal * distance) / maxDist);
  return Math.max(minVal, val + minVal);
};

// The original default, Compressa VF from a Cloudinary demo upload, answers 404 now, so
// the letters stopped changing width. Roboto Flex (OFL) has the same two axes the effect
// drives, 'wght' 100-1000 and 'wdth' 25-151, and Google Fonts serves it as a stylesheet
// like the Inter the site already loads. It has no 'ital' axis; that setting is ignored.
const ROBOTO_FLEX_STYLESHEET =
  "https://fonts.googleapis.com/css2?family=Roboto+Flex:wdth,wght@25..151,100..1000&display=swap";

const loadStylesheet = (href: string) => {
  if (document.querySelector(`link[rel="stylesheet"][href="${href}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
};

export default function TextPressure({
  text = "Compressa",
  fontFamily = "Roboto Flex",
  fontUrl,
  fontStylesheet = fontUrl ? undefined : ROBOTO_FLEX_STYLESHEET,
  width = true,
  weight = true,
  italic = true,
  alpha = false,
  flex = true,
  stroke = false,
  scale = false,
  textColor = "#FFFFFF",
  strokeColor = "#FF0000",
  strokeWidth = 2,
  className = "",
  minFontSize = 24,
}: TextPressureProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const spansRef = useRef<(HTMLSpanElement | null)[]>([]);

  const mouseRef = useRef({ x: 0, y: 0 });
  const cursorRef = useRef({ x: 0, y: 0 });

  // Close to the size setSize() will find, for the title not to jump when React mounts over the
  // server's HTML, where there is nothing to measure.
  const [fontSize, setFontSize] = useState<number | string>(`max(${minFontSize}px, ${150 / Math.max(text.length, 1)}cqw)`);
  const [scaleY, setScaleY] = useState(1);
  const [lineHeight, setLineHeight] = useState(1);

  const chars = text.split("");

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      cursorRef.current.x = e.clientX;
      cursorRef.current.y = e.clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      cursorRef.current.x = t.clientX;
      cursorRef.current.y = t.clientY;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    if (containerRef.current) {
      const { left, top, width: rectWidth, height } = containerRef.current.getBoundingClientRect();
      mouseRef.current.x = left + rectWidth / 2;
      mouseRef.current.y = top + height / 2;
      cursorRef.current.x = mouseRef.current.x;
      cursorRef.current.y = mouseRef.current.y;
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  /** Gives each letter the weight and width it has with the pointer at that point. */
  const applyPressure = useCallback(
    (pointer: { x: number; y: number }) => {
      if (!titleRef.current) return;
      const maxDist = titleRef.current.getBoundingClientRect().width / 2;

      // All the letters are read before any is changed, so the browser lays the title out once.
      const letters = spansRef.current.flatMap((span) => (span ? [{ span, rect: span.getBoundingClientRect() }] : []));
      letters.forEach(({ span, rect }) => {
        const d = dist(pointer, { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });

        const wdth = width ? Math.floor(getAttr(d, maxDist, 5, 200)) : 100;
        const wght = weight ? Math.floor(getAttr(d, maxDist, 100, 900)) : 400;
        const italVal = italic ? getAttr(d, maxDist, 0, 1).toFixed(2) : "0";
        const alphaVal = alpha ? getAttr(d, maxDist, 0, 1).toFixed(2) : "1";

        const newSettings = `'wght' ${wght}, 'wdth' ${wdth}, 'ital' ${italVal}`;

        if (span.style.fontVariationSettings !== newSettings) {
          span.style.fontVariationSettings = newSettings;
        }
        if (alpha && span.style.opacity !== alphaVal) {
          span.style.opacity = alphaVal;
        }
      });
    },
    [width, weight, italic, alpha]
  );

  /** How wide the letters get with the pointer over each of them in turn: the widest they can be. */
  const widestText = useCallback(() => {
    const letters = spansRef.current.filter((span) => span !== null);
    const textWidth = () => letters.reduce((total, letter) => total + letter.getBoundingClientRect().width, 0);
    return Math.max(
      ...letters.map((letter) => {
        const { x, y, width: letterWidth, height } = letter.getBoundingClientRect();
        applyPressure({ x: x + letterWidth / 2, y: y + height / 2 });
        return textWidth();
      })
    );
  }, [applyPressure]);

  const setSize = useCallback(() => {
    const container = containerRef.current;
    const title = titleRef.current;
    if (!container || !title || !text) return;

    // The first guess takes a letter as half as wide as it is tall. Capitals are wider, and the
    // container hides what passes its edge, so the text is measured and reduced until it fits.
    // It takes a few rounds because a smaller title brings the letters closer to the pointer,
    // which widens them again.
    let newFontSize = Math.max(container.clientWidth / (text.length / 2), minFontSize);
    for (let round = 0; round < 6; round++) {
      title.style.fontSize = `${newFontSize}px`;
      const excess = widestText() / container.getBoundingClientRect().width;
      if (!Number.isFinite(excess) || excess <= 1) break;
      newFontSize = Math.floor((newFontSize / excess) * 10) / 10;
    }
    title.style.fontSize = `${newFontSize}px`;
    applyPressure(mouseRef.current);

    setFontSize(newFontSize);
    setScaleY(1);
    setLineHeight(1);

    requestAnimationFrame(() => {
      if (!titleRef.current || !containerRef.current) return;
      const textRect = titleRef.current.getBoundingClientRect();

      if (scale && textRect.height > 0) {
        const yRatio = containerRef.current.getBoundingClientRect().height / textRect.height;
        setScaleY(yRatio);
        setLineHeight(yRatio);
      }
    });
  }, [text, minFontSize, scale, applyPressure, widestText]);

  // Measured again when the font arrives, which changes the letters, and when the width changes.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setSize();
    let fittedWidth = container.clientWidth;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      if (container.clientWidth === fittedWidth) return;
      fittedWidth = container.clientWidth;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(setSize);
    });
    observer.observe(container);
    document.fonts?.addEventListener("loadingdone", setSize);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.fonts?.removeEventListener("loadingdone", setSize);
    };
  }, [setSize]);

  useEffect(() => {
    let rafId: number;

    const animate = () => {
      mouseRef.current.x += (cursorRef.current.x - mouseRef.current.x) / 15;
      mouseRef.current.y += (cursorRef.current.y - mouseRef.current.y) / 15;
      applyPressure(mouseRef.current);

      rafId = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(rafId);
  }, [applyPressure]);

  useEffect(() => {
    if (fontStylesheet) loadStylesheet(fontStylesheet);
  }, [fontStylesheet]);

  const styleElement = useMemo(
    () => (
      <style>{`
        ${fontUrl ? `@font-face {
          font-family: '${fontFamily}';
          src: url('${fontUrl}');
          font-style: normal;
        }` : ""}
        .stroke span {
          position: relative;
          color: ${textColor};
        }
        .stroke span::after {
          content: attr(data-char);
          position: absolute;
          left: 0;
          top: 0;
          color: transparent;
          z-index: -1;
          -webkit-text-stroke-width: ${strokeWidth}px;
          -webkit-text-stroke-color: ${strokeColor};
        }
      `}</style>
    ),
    [fontFamily, fontUrl, textColor, strokeColor, strokeWidth]
  );

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden bg-transparent [container-type:inline-size]">
      {styleElement}
      <h1
        ref={titleRef}
        className={`text-pressure-title ${className} ${flex ? "flex justify-between" : ""} ${stroke ? "stroke" : ""} uppercase text-center`}
        style={{
          fontFamily: `"${fontFamily}", sans-serif`,
          fontSize,
          lineHeight,
          transform: `scale(1, ${scaleY})`,
          transformOrigin: "center top",
          margin: 0,
          fontWeight: 100,
          color: stroke ? undefined : textColor,
        }}
      >
        {chars.map((char, i) => (
          <span
            key={`${char}-${i}`}
            ref={(el) => {
              spansRef.current[i] = el;
            }}
            data-char={char}
            className="inline-block"
          >
            {char}
          </span>
        ))}
      </h1>
    </div>
  );
}
