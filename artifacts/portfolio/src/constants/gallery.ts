/** What the gallery shows, and where in it. The pages hold no list of drawings of their own. */
export interface Piece {
  /** Also its address: /gallery#id opens it. */
  id: string;
  title: string;
  year: string;
  /** As it was drawn, however heavy: what "open the original" opens. */
  file: string;
  width: number;
  height: number;
  /** The widths of the lighter copies it hangs as, in /gallery/web. None for a file that is light already. */
  copies?: number[];
  /** Without a paper behind it. */
  isCutOut?: boolean;
  /** Part of another drawing, seen from close. */
  isDetail?: boolean;
  kind?: "video" | "component";
  /** What a video shows until it plays. */
  poster?: string;
}

export interface Room {
  id: "color" | "blue" | "ink" | "robots" | "marks";
  /** One list per rope, from the oldest to the newest. */
  ropes: Piece[][];
}

const BOTH = [640, 1280];

export const ROOMS: Room[] = [
  {
    id: "color",
    ropes: [
      [
        { id: "baloon-rust", title: "Baloon Rust", year: "2021", file: "/gallery/baloon-rust.webp", width: 2855, height: 1884, copies: BOTH },
        { id: "bully", title: "Bully", year: "2022", file: "/gallery/bully.webp", width: 1460, height: 1200, copies: BOTH },
      ],
      [
        { id: "wip-galinheiro", title: "WIP Galinheiro", year: "2022", file: "/gallery/WiP-galinheiro.webp", width: 1980, height: 1366, copies: BOTH },
        { id: "wip-school-entrance-background", title: "WIP School Entrance", year: "2022", file: "/gallery/wip-school-entrance-background.webp", width: 1920, height: 1080, copies: BOTH },
      ],
      [
        { id: "chu-e-elvy", title: "Chu e Elvy", year: "2023", file: "/gallery/chu-e-elvy.webp", width: 1787, height: 1752, copies: BOTH },
        { id: "vanessa", title: "Vanessa", year: "2023", file: "/gallery/vanessa.webp", width: 540, height: 1090, copies: [540] },
        { id: "tomoko-okboomer", title: "Tomoko", year: "2023", file: "/gallery/tomoko-okboomer.webp", width: 856, height: 1200, copies: [640, 856] },
      ],
      [
        { id: "lili-fullbody", title: "Lili Fullbody", year: "2023", file: "/gallery/lili-fullbody.webp", width: 768, height: 768 },
        { id: "redhair-rainjacket", title: "Redhair Rainjacket", year: "2024", file: "/gallery/redhair-rainjacket.png", width: 1254, height: 1254, copies: [640, 1254] },
      ],
    ],
  },
  {
    id: "blue",
    ropes: [
      [
        { id: "neko", title: "Neko", year: "2021", file: "/gallery/neko.webp", width: 763, height: 796 },
        { id: "one-punch-man", title: "One Punch Man", year: "2021", file: "/gallery/one-punch-man.webp", width: 715, height: 794 },
        { id: "noda-sketch", title: "Noda Sketch", year: "2021", file: "/gallery/noda-sketch.webp", width: 512, height: 685 },
      ],
    ],
  },
  {
    id: "ink",
    ropes: [
      [
        { id: "hayato-shogi-pfp", title: "Hayato Shogi", year: "2020", file: "/gallery/hayato-shogi-pfp.webp", width: 908, height: 709 },
        { id: "caveira-feiosa", title: "Caveira Feiosa", year: "2020", file: "/gallery/caveira-feiosa.webp", width: 1235, height: 1133, copies: [640, 1235] },
      ],
      [
        { id: "wip-lost-past", title: "WIP Lost Past", year: "2021", file: "/gallery/wip-lost-past.webp", width: 943, height: 1387, copies: [640, 943] },
        { id: "girl-nh288888", title: "Girl NH", year: "2023", file: "/gallery/girl-nh288888.webp", width: 924, height: 1348, copies: [640, 924] },
        { id: "snake-babe", title: "Snake Babe", year: "2023", file: "/gallery/snake-babe.webp", width: 900, height: 1448, copies: [640, 900] },
      ],
    ],
  },
  {
    id: "robots",
    ropes: [
      [
        { id: "talos-chan-concept-art", title: "Talos-chan", year: "2020", file: "/gallery/talos-chan-concept-art.webp", width: 2480, height: 3508, copies: BOTH },
        { id: "talos-chan-waving", title: "Talos-chan", year: "2020", file: "/gallery/web/talos-chan-waving.webp", width: 640, height: 1134, isDetail: true },
        { id: "talos-chan-cat", title: "Talos-chan", year: "2020", file: "/gallery/web/talos-chan-cat.webp", width: 640, height: 988, isDetail: true },
        { id: "talos-chan-rabbit", title: "Talos-chan", year: "2020", file: "/gallery/web/talos-chan-rabbit.webp", width: 625, height: 1000, isDetail: true },
      ],
    ],
  },
  {
    id: "marks",
    ropes: [
      [
        { id: "twitch-badges", title: "Twitch Badges", year: "2019", file: "/gallery/twitch-badges.webp", width: 1335, height: 1001, copies: BOTH },
        { id: "weeb-profile-old-logo", title: "Weeb Profile Old Logo", year: "2023", file: "/gallery/weeb-profile-old-logo.webp", width: 959, height: 890, copies: [640, 959] },
      ],
    ],
  },
];

/** What the cinema has to show. The first one is on when the visitor gets there. */
export const FILMS: Piece[] = [
  { id: "animated-beach", title: "Animated Beach", year: "2024", file: "/gallery/animated-beach.mp4", width: 1280, height: 720, kind: "video", poster: "/gallery/web/animated-beach.webp" },
  { id: "weebprofile-sora", title: "Weeb Profile Sora", year: "2024", file: "/gallery/weebprofile-sora.mp4", width: 800, height: 762, kind: "video", poster: "/gallery/web/weebprofile-sora.webp" },
  { id: "siot-login-animation", title: "SIOT Login Animation", year: "2025", file: "/gallery/siot-login-animation.mp4", width: 1280, height: 720, kind: "video", poster: "/gallery/web/siot-login-animation.webp" },
  { id: "portfolio-character-component", title: "Portfolio Character Component", year: "2026", file: "https://ui.lucashdo.com/components/character-hero", width: 1543, height: 847, kind: "component" },
  { id: "argo-studios", title: "Argo Studios", year: "2026", file: "/gallery/argo-studios.mp4", width: 960, height: 540, kind: "video", poster: "/gallery/web/argo-studios.webp" },
  // Only for who asks for it, away from what the page shows by itself.
  { id: "vn-night-idle-simple", title: "VN Night Idle", year: "2024", file: "/gallery/vn-night-idle-simple.mp4", width: 1278, height: 720, kind: "video" },
];

const mood = (name: string) => ({ id: `pingo-${name.toLowerCase()}`, title: `Pingo ${name}`, year: "2026", file: `/gallery/pingo-${name.toLowerCase()}.webp`, width: 357, height: 441, isCutOut: true });

/** The Pingo: one body in four moods, and the icons made of its faces. */
export const PINGOS: Piece[] = [mood("Happy"), mood("Bored"), mood("Crying"), mood("Angry")];
export const PINGO_ICONS: Piece = { id: "pingo-concursos-icons", title: "Pingo Concursos Icons", year: "2026", file: "/gallery/pingo-concursos-icons.webp", width: 1098, height: 1098, copies: [640] };

/** Behind a door, and only opened after the warning. */
export const SENSITIVE: Piece[] = [
  { id: "nsfw-bath-redhair-lady", title: "Bath Redhair Lady", year: "2019", file: "/gallery/bath-redhair-lady.webp", width: 1600, height: 3333 },
  { id: "nsfw-rem", title: "Rem", year: "2024", file: "/gallery/NSFW-rem.webp", width: 1132, height: 1561 },
];

/** Every piece that opens with no warning, in the order the visitor walks by them. */
export const PIECES: Piece[] = [...ROOMS.flatMap(({ ropes }) => ropes.flat()), ...FILMS, ...PINGOS, PINGO_ICONS];

/** The same ones from the first year to the last. */
export const PIECES_BY_YEAR: Piece[] = PIECES.filter(({ isDetail }) => !isDetail).sort((a, b) => Number(a.year) - Number(b.year));

/** One piece from each year, for the whole way to be seen at once. */
export const ONE_A_YEAR: Piece[] = ["twitch-badges", "hayato-shogi-pfp", "one-punch-man", "wip-galinheiro", "snake-babe", "redhair-rainjacket", "siot-login-animation", "pingo-happy"].map((id) => PIECES.find((piece) => piece.id === id)!);
