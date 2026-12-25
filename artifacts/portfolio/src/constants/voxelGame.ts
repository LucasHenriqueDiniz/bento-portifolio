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
 * `<film>.mp4`. The still is the start of the film, or its best moment. `tall` is for one that also has both cut for a phone, ending in `-pe`.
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
  /** Behind the name, at the top of the page: streets of the game, one after the other. */
  top: [
    { still: "rua-manha", film: "rua-manha", tall: true },
    { still: "rua-queda", film: "rua-queda", tall: true },
    { still: "rua-noite", film: "rua-noite", tall: true },
    { still: "rua-carro", film: "rua-carro", tall: true },
    { still: "rua-dia", film: "rua-dia", tall: true },
    { still: "rua-tiro", film: "rua-tiro", tall: true },
    { still: "rua-tempestade", film: "rua-tempestade", tall: true },
    { still: "rua-contraluz", film: "rua-contraluz", tall: true },
  ] as Take[],
  /** On the home card. */
  card: { still: "cartao" } as Take,
  tagline: {
    pt: "Sobrevivência inspirada em Project Zomboid, mas em primeira pessoa e com zumbis de voxel que se desfazem a cada golpe.",
    en: "Survival inspired by Project Zomboid, but in first person, with voxel zombies that come apart blow by blow.",
  } satisfies Localized,
  /** What a search and a link preview say of it: longer than the tagline, which alone looks empty there. */
  summary: {
    pt: "Sobrevivência inspirada em Project Zomboid, mas em primeira pessoa, numa Nova York de voxel. Veja o que já funciona e o diário do protótipo.",
    en: "Survival inspired by Project Zomboid, but in first person, in a New York made of voxels. See what works already and the devlog of the prototype.",
  } satisfies Localized,
  stage: { pt: "Protótipo", en: "Prototype" } satisfies Localized,

  skies: [
    { still: "tempo-sol", film: "tempo-sol", name: { pt: "Sol", en: "Sun" } },
    { still: "tempo-chuva", film: "tempo-chuva", name: { pt: "Chuva", en: "Rain" } },
    { still: "tempo-noite", film: "tempo-noite", name: { pt: "Noite", en: "Night" } },
    { still: "tempo-neve", film: "tempo-neve", name: { pt: "Neve", en: "Snow" } },
  ] as Array<Take & { name: Localized }>,
  /** One blow after the other. */
  gore: [
    { still: "pancada-1", film: "pancada-1" },
    { still: "pancada-3", film: "pancada-3" },
    { still: "pancada-4", film: "pancada-4" },
    { still: "pancada-2", film: "pancada-2" },
  ] as Take[],
  combat: [
    { still: "machado", film: "machado", tall: true },
    { still: "tiro", film: "tiro", tall: true },
    { still: "combate", tall: true },
  ] as Take[],
  /** The same car from the same place, whole and after a crash. */
  crash: { before: "sedan-inteiro", after: "sedan-amassado" },
  driving: { still: "dirigindo", film: "dirigindo" } as Take,
  /** Places one gets into: the streets are already at the top. */
  city: [{ still: "cozinha" }, { still: "sala" }] as Take[],
  /** Where the zombies come from. Its license, Creative Commons Attribution, asks for the author, the link and a word on the changes. */
  model: { name: "Free Stylized Dark Fantasy Zombie", url: "https://sketchfab.com/3d-models/free-stylized-dark-fantasy-zombie-v1-9e8ec26242d3467ca75314a84c43eb24" },
  /** What a person holds in it. */
  weapons: {
    pt: ["machado", "facão", "faca", "taco com pregos", "martelo", "marreta", "lança", "frigideira", "calibre 12"],
    en: ["fire axe", "machete", "knife", "nailed bat", "hammer", "sledgehammer", "spear", "frying pan", "shotgun"],
  },

  /** What this week is for. A new week changes the days and the list. */
  sprint: {
    from: "2026-12-21",
    to: "2026-12-27",
    items: [
      { pt: "Carro que dirige, amassa e se conserta na mão", en: "Cars that drive, dent and get fixed by hand", done: true },
      { pt: "Neve, tempestade e chuva no vidro", en: "Snow, storms and rain on the glass", done: true },
      { pt: "Roupa que protege do frio e da mordida", en: "Clothes that hold back cold and bites", done: true },
      { pt: "Mapa desenhado a lápis", en: "A map drawn in pencil", done: true },
      { pt: "Curativo mais rápido", en: "Quicker bandaging", done: true },
      { pt: "Inventário em grade", en: "Backpack as a grid", done: false },
      { pt: "Mundo que reage: fio, vidro, fumaça e pombo", en: "A world that reacts: wires, glass, smoke and pigeons", done: false },
      { pt: "Ladeira e terreno irregular", en: "Slopes and rough ground", done: false },
    ] as Array<Localized & { done: boolean }>,
  },
  /** What comes after it, from the nearest to the farthest, with no dates. */
  forecast: [
    {
      when: { pt: "Em seguida", en: "Up next" },
      items: [
        { pt: "Criar o seu personagem", en: "Making your own character" },
        { pt: "Céu com nuvens e a cidade ao longe", en: "A sky with clouds and the city far away" },
        { pt: "Construir e cozinhar em Nova York", en: "Building and cooking in New York" },
      ],
    },
    {
      when: { pt: "Depois", en: "Later" },
      items: [
        { pt: "O metrô por baixo da rua", en: "The subway under the street" },
        { pt: "Recorde de dias vivos", en: "A record of days alive" },
        { pt: "Primeiro teste com jogadores", en: "A first test with players" },
      ],
    },
    {
      when: { pt: "Mais longe", en: "Further away" },
      items: [
        { pt: "Jogar com amigos", en: "Playing with friends" },
        { pt: "Hordas de centenas", en: "Hordes of hundreds" },
      ],
    },
  ] as Array<{ when: Localized; items: Localized[] }>,
};
