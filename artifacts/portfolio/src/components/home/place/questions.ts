import type { Localized } from "@/constants/voxelGame";

export type SignName = "trafficLight" | "bump" | "downhill";

export interface SignQuestion {
  /** The number it has at pingoestudos.com. */
  number: number;
  sign: SignName;
  /** The code of the sign in the Brazilian traffic code. */
  code: string;
  asks: Localized;
  options: Localized[];
  right: number;
}

/** Questions about signs of the official bank of the Brazilian driving test (Senatran), as Pingo Estudos has them. */
export const SIGN_QUESTIONS: SignQuestion[] = [
  {
    number: 97,
    sign: "trafficLight",
    code: "A-14",
    asks: { pt: "O que essa placa indica?", en: "What does this sign mean?" },
    options: [
      { pt: "Que há uma lombada dupla.", en: "Two speed bumps." },
      { pt: "Que a via é preferencial.", en: "You are on a priority road." },
      { pt: "Que é permitido ultrapassar.", en: "Overtaking is allowed." },
      { pt: "Que há um semáforo à frente.", en: "Traffic lights ahead." },
    ],
    right: 3,
  },
  {
    number: 98,
    sign: "bump",
    code: "A-18",
    asks: { pt: "O que essa placa indica?", en: "What does this sign mean?" },
    options: [
      { pt: "Que há um buraco na via.", en: "A hole in the road." },
      { pt: "Que o trânsito está livre.", en: "The road is clear." },
      { pt: "Que há uma lombada ou saliência na pista à frente.", en: "A speed bump or a hump ahead." },
      { pt: "Que há pedágio.", en: "A toll." },
    ],
    right: 2,
  },
  {
    number: 100,
    sign: "downhill",
    code: "A-20a",
    asks: { pt: "O que essa placa quer dizer?", en: "What does this sign mean?" },
    options: [
      { pt: "Que há uma descida forte à frente.", en: "A steep way down ahead." },
      { pt: "Que a pista está com lombadas.", en: "The road has speed bumps." },
      { pt: "Que há uma subida acentuada.", en: "A steep way up." },
      { pt: "Que a pista é irregular.", en: "The road is uneven." },
    ],
    right: 0,
  },
];

/** How many questions of the driving test pingoestudos.com says it has. */
export const PINGO = { url: "https://pingoestudos.com/cnh", cnh: 1494 };
