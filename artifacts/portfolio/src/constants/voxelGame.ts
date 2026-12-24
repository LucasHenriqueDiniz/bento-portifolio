/**
 * The voxel zombie game, still without a name. Everything the home card and the game's
 * page say about it comes from here, so naming it later is a change in one place.
 */

export interface Localized {
  pt: string;
  en: string;
}

/** The folder of the pictures, under public/. */
export const GAME_PICTURES = "/games/voxel-zombie";

/**
 * Something to show of the game, by the names of its files in that folder: `<still>.webp` and, if it moves,
 * `<film>.mp4`, which begins at the still. `tall` is for one that also has both cut for a phone, ending in `-pe`.
 */
export interface Take {
  still: string;
  film?: string;
  tall?: boolean;
}

export const voxelGame = {
  /** The page's path. It does not carry the name, so it survives the naming. */
  path: "/games/voxel-zombie",
  /** Working title until the game has a name. */
  name: "Unnamed Voxel Zombie Game",
  hasFinalName: false,
  /** Rough share of the way to a playable demo, shown as the bar on the home card. */
  progress: 10,
  /** What a link preview shows. With no gore, as the top and the home card. */
  cover: `${GAME_PICTURES}/capa.jpg`,
  /** Behind the name, at the top of the page. */
  top: { still: "topo", film: "topo", tall: true } as Take,
  /** On the home card. */
  card: { still: "cartao", film: "cartao" } as Take,
  tagline: {
    pt: "Sobrevivência em primeira pessoa contra zumbis feitos de voxel, onde cada golpe arranca um pedaço.",
    en: "First-person survival against zombies made of voxels, where every blow tears a piece off.",
  } satisfies Localized,
  /** What a search and a link preview say of it: longer than the tagline, which alone looks empty there. */
  summary: {
    pt: "Sobrevivência em primeira pessoa contra zumbis feitos de voxel, onde cada golpe arranca um pedaço. Veja como está o protótipo.",
    en: "First-person survival against zombies made of voxels, where every blow tears a piece off. See how the prototype is going.",
  } satisfies Localized,
  stage: { pt: "Protótipo", en: "Prototype" } satisfies Localized,

  /** The same street of the game at other times, and another one in the snow. */
  skies: [
    { id: "sun", picture: "rua-dia", name: { pt: "Sol", en: "Sun" } },
    { id: "rain", picture: "chuva", name: { pt: "Chuva", en: "Rain" } },
    { id: "night", picture: "rua-noite", name: { pt: "Noite", en: "Night" } },
    { id: "snow", picture: "neve", name: { pt: "Neve", en: "Snow" } },
  ] as Array<{ id: string; picture: string; name: Localized }>,
  /** One or two of each, side by side. */
  gore: [{ still: "zumbis" }] as Take[],
  cars: [{ still: "taxi" }, { still: "picape" }] as Take[],
  houses: [{ still: "sala" }, { still: "predio" }] as Take[],
  /** What a person holds in it. */
  weapons: {
    pt: ["machado", "facão", "faca", "taco com pregos", "martelo", "marreta", "lança", "frigideira"],
    en: ["fire axe", "machete", "knife", "nailed bat", "hammer", "sledgehammer", "spear", "frying pan"],
  },

  /** The way there, with no dates: the first is where it is now. */
  steps: [
    { pt: "Protótipo", en: "Prototype" },
    { pt: "Teste com jogadores", en: "Test with players" },
    { pt: "Lançamento", en: "Release" },
  ] as Localized[],
  works: [
    { pt: "Golpe para o lado que você quiser, golpe forte, estocada e empurrão", en: "Blows to the side you want, strong blows, thrusts and shoves" },
    { pt: "Braço, perna e cabeça que saem no corte", en: "Arms, legs and heads that come off with a cut" },
    { pt: "Zumbis que perseguem, tropeçam e se arrastam", en: "Zombies that chase, stagger and crawl" },
    { pt: "Ferimento em cada parte do corpo, com curativo", en: "Wounds on each part of the body, with bandages" },
    { pt: "Carros, prédios, chuva, neve, dia e noite", en: "Cars, buildings, rain, snow, day and night" },
  ] as Localized[],
  halfway: [
    { pt: "Inventário", en: "Inventory" },
    { pt: "Construir", en: "Building" },
    { pt: "Cozinhar", en: "Cooking" },
  ] as Localized[],
  planned: [
    { pt: "Jogar com amigos", en: "Playing with friends" },
    { pt: "Hordas grandes", en: "Big hordes" },
    { pt: "Fogo que se espalha", en: "Fire that spreads" },
    { pt: "O subsolo da cidade", en: "The city underground" },
  ] as Localized[],
};
