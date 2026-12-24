import type { Localized, Take } from "./voxelGame";

export interface DevlogEntry {
  /** The first and the last day it tells of, both in the same month: a week, or close to it. */
  from: string;
  to: string;
  title: Localized;
  /** Two to four sentences: what changed for who plays. */
  text: Localized;
  /** Without one, the entry is a note. */
  picture?: Take;
  /** What the picture shows, for who does not see it. */
  alt?: Localized;
}

/**
 * The diary of the zombie game, by weeks: only what changed for who plays, and each thing is in the history of the game.
 * A new entry goes at the top of this list, with its picture in public/games/voxel-zombie. The page groups them by month.
 */
export const DEVLOG: DevlogEntry[] = [
  {
    from: "2026-12-21",
    to: "2026-12-24",
    title: { pt: "Carro, neve e mochila", en: "Cars, snow and the backpack" },
    text: {
      pt: "O carro anda, amassa do lado que bateu e se conserta na mão, peça por peça. A neve junta no chão e guarda a pegada. E a mochila virou uma grade, em que cada coisa ocupa o espaço dela.",
      en: "Cars drive, dent on the side that hit and get fixed by hand, part by part. Snow piles up on the ground and keeps your footprints. And the backpack became a grid, where each thing takes its own room.",
    },
    picture: { still: "diario-para-brisa" },
    alt: { pt: "Carro parado na rua, com o para-brisa trincado em dois lugares.", en: "A car parked on the street, its windshield cracked in two places." },
  },
  {
    from: "2026-12-15",
    to: "2026-12-20",
    title: { pt: "O jogo mudou para Nova York", en: "The game moved to New York" },
    text: {
      pt: "Deixei o bairro de casas para trás e montei um pedaço de Nova York: seis quarteirões, com loja embaixo, apartamento em cima, escada de incêndio e trem elevado. No dia 20, o jogo passou a abrir lá.",
      en: "I left the suburb behind and put together a piece of New York: six blocks, with shops below, apartments above, fire escapes and an elevated train. On the 20th, the game started to open there.",
    },
    picture: { still: "lojas" },
    alt: { pt: "Fachadas de lojas de ferragens e pizza e da delegacia, com escadas de incêndio em cima.", en: "The fronts of a hardware store, a pizza place and the police station, with fire escapes above." },
  },
  {
    from: "2026-11-23",
    to: "2026-11-28",
    title: { pt: "Medo, gerador e extintor", en: "Fear, a generator and an extinguisher" },
    text: {
      pt: "O personagem agora entra em pânico: a mão treme, a respiração pesa e o golpe sai pior. O gerador liga a casa por um cabo no chão, e o extintor apaga o fogo. E os zumbis aprenderam a derrubar a parede que você construiu.",
      en: "The character panics now: the hands shake, the breath gets heavy and the blows get worse. The generator powers the house through a cable on the floor, and the extinguisher puts fires out. And zombies learned to bring down the wall you built.",
    },
  },
  {
    from: "2026-11-09",
    to: "2026-11-15",
    title: { pt: "A comida queima, e o resto também", en: "Food burns, and so does the rest" },
    text: {
      pt: "A comida ganhou ponto: crua, pronta, queimando e queimada. Um dia depois veio o fogo de verdade, que se espalha pelo que é de queimar. Só a chuva apagava.",
      en: "Food got its stages: raw, done, burning and burnt. A day later came real fire, which spreads through whatever can burn. Only rain would put it out.",
    },
    picture: { still: "diario-fogao" },
    alt: { pt: "Ovo e bacon fritando numa frigideira em cima do fogão.", en: "An egg and bacon frying in a pan on the stove." },
  },
  {
    from: "2026-11-01",
    to: "2026-11-08",
    title: { pt: "O golpe vai para onde você puxa", en: "The blow goes where you pull it" },
    text: {
      pt: "Uma seta na mira mostra de que lado sai o próximo golpe, e segurar o botão arma um golpe forte. Também refiz a cozinha das casas em voxel mais fino, com armário, pia e fogão.",
      en: "An arrow on the crosshair shows which side the next blow comes from, and holding the button winds up a strong one. I also rebuilt the kitchens in finer voxels, with cabinets, a sink and a stove.",
    },
    picture: { still: "diario-cozinha" },
    alt: { pt: "Cozinha com armários de madeira, pia embaixo da janela e fogão.", en: "A kitchen with wooden cabinets, a sink under the window and a stove." },
  },
  {
    from: "2026-10-26",
    to: "2026-10-31",
    title: { pt: "Construir em qualquer lugar", en: "Building anywhere" },
    text: {
      pt: "Deu para levantar parede no mundo todo, e não só em casa. Chegou a primeira besta. E a noite de chuva ganhou poça e o reflexo do poste no asfalto.",
      en: "Walls could go up anywhere in the world, not only at home. The first crossbow arrived. And rainy nights got puddles and the street light shining on the asphalt.",
    },
    picture: { still: "diario-parede" },
    alt: { pt: "Um pedaço de parede de tábuas construído no meio da rua do bairro antigo.", en: "A piece of plank wall built in the middle of the street, in the old suburb." },
  },
  {
    from: "2026-10-19",
    to: "2026-10-25",
    title: { pt: "O zumbi virou bloco", en: "The zombie turned into blocks" },
    text: {
      pt: "Testei mais de um jeito de fazer o zumbi. No dia 21, o de blocos virou o padrão, e é ele que está no jogo até hoje.",
      en: "I tried more than one way to make the zombie. On the 21st, the one made of blocks became the standard, and it is the one in the game to this day.",
    },
    picture: { still: "diario-zumbis" },
    alt: { pt: "Três zumbis de blocos em pé na sala de teste.", en: "Three zombies made of blocks standing in the test room." },
  },
  {
    from: "2026-10-13",
    to: "2026-10-18",
    title: { pt: "O primeiro corte", en: "The first cut" },
    text: {
      pt: "No primeiro dia, o golpe já arrancava pedaço do zumbi, com carne e osso por dentro. No mesmo dia vieram uma casa com coisas para pegar e a passagem do dia para a noite. No dia 18, o bairro já tinha zumbi na rua.",
      en: "On the first day, a blow already tore pieces off the zombie, with flesh and bone inside. The same day brought a house with things to take, and day turning into night. By the 18th, the neighborhood had zombies on the street.",
    },
    picture: { still: "diario-bairro" },
    alt: { pt: "O bairro de casas do começo, com gramado, e um taco com pregos na mão.", en: "The suburb of the beginning, with lawns, and a nailed bat in hand." },
  },
];
