export interface Photo {
  src: string;
  /** The same one 400 pixels wide, for the pile. */
  small?: string;
  width: number;
  height: number;
  caption: { pt: string; en: string };
}

/** Where a photo of the pile is on the screen: its middle, how it is turned and how wide it looks. */
export interface Lying {
  x: number;
  y: number;
  rotate: number;
  width: number;
}

/** The photos on the home. The first one is the one on top of the pile, and the next four are under it. */
export const PHOTOS: Photo[] = [
  { src: "/photos/hana-2.webp", small: "/photos/web/hana-2-400.webp", width: 600, height: 800, caption: { pt: "hana", en: "hana" } },
  { src: "/photos/jardim-botanico-curitiba.webp", small: "/photos/web/jardim-botanico-curitiba-400.webp", width: 800, height: 800, caption: { pt: "jardim botânico, curitiba", en: "botanical garden, curitiba" } },
  { src: "/photos/portugal.webp", small: "/photos/web/portugal-400.webp", width: 800, height: 800, caption: { pt: "portugal", en: "portugal" } },
  { src: "/photos/poca.webp", width: 450, height: 800, caption: { pt: "poca", en: "poca" } },
  { src: "/photos/hana.webp", width: 384, height: 512, caption: { pt: "hana, de novo", en: "hana, take two" } },
  { src: "/photos/jardim-botanico-curitiba-2.webp", width: 240, height: 496, caption: { pt: "manhã em curitiba", en: "curitiba morning" } },
  { src: "/photos/portugal-2.webp", small: "/photos/web/portugal-2-400.webp", width: 800, height: 800, caption: { pt: "um jardim em portugal", en: "a garden in portugal" } },
  { src: "/photos/jardim-botanico-curitiba-3.webp", width: 240, height: 496, caption: { pt: "tarde em curitiba", en: "curitiba afternoon" } },
];
