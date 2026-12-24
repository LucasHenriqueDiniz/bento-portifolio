import type { Localized, Take } from "./voxelGame";

export interface DevlogEntry {
  /** Year, month and day. The newest entry comes first. */
  date: string;
  title: Localized;
  /** Two to four sentences: what changed for who plays. */
  text: Localized;
  picture: Take;
  /** What the picture shows, for who does not see it. */
  alt: Localized;
}

/**
 * The diary of the zombie game. For a new entry, put its picture in public/games/voxel-zombie and the entry at the
 * top of this list. The page finds a place for any number of them.
 */
export const DEVLOG: DevlogEntry[] = [
  {
    date: "2026-12-24",
    title: { pt: "A cidade começou a reagir", en: "The city started to react" },
    text: {
      pt: "Estou fazendo o mundo responder. A tempestade arrebenta fio de luz, a porta aberta bate com o vento, e o pombo voa do susto e entrega onde você está. Duas latas num barbante na porta avisam quando alguém passa. Ainda estou ajustando tudo isso.",
      en: "I am making the world answer back. The storm snaps power lines, an open door slams in the wind, and a pigeon takes off in fright and gives you away. Two cans on a string across a doorway tell you when someone comes through. I am still tuning all of it.",
    },
    picture: { still: "diario-mundo" },
    alt: { pt: "Rua do jogo na chuva, com fios de luz passando por cima.", en: "A street of the game in the rain, with power lines overhead." },
  },
  {
    date: "2026-12-24",
    title: { pt: "Fazer curativo ficou rápido", en: "Bandaging got quick" },
    text: {
      pt: "Cuidar de uma mordida e de um arranhão levava uns 20 segundos. Agora leva a metade. Você vê cada ferida no corpo e trata tudo num botão, ou aperta uma tecla na rua e enfaixa a pior. Perna e pé, só sentado.",
      en: "Taking care of a bite and a scratch used to take some 20 seconds. Now it takes half. You see each wound on the body and treat them all with one button, or press one key on the street to bandage the worst. Legs and feet, only sitting down.",
    },
    picture: { still: "saude" },
    alt: { pt: "Tela de saúde: o corpo com as feridas marcadas e o botão de tratar tudo.", en: "Health screen: the body with its wounds marked and the button that treats them all." },
  },
  {
    date: "2026-12-23",
    title: { pt: "Dois mapas: o da rua e o seu", en: "Two maps: the city's and yours" },
    text: {
      pt: "Um é o mapa impresso da cidade, com as lojas e o metrô. O outro é feito a lápis e só mostra o nome das ruas e das lojas que você já viu. Dá para marcar lugares, e as marcas ficam lá quando você volta.",
      en: "One is the printed map of the city, with the shops and the subway. The other is drawn in pencil and only names the streets and shops you have seen. You can mark places, and the marks are still there when you come back.",
    },
    picture: { still: "diario-mapa" },
    alt: { pt: "O mapa a lápis: algumas ruas e fachadas desenhadas num papel dobrado.", en: "The pencil map: a few streets and shop fronts drawn on folded paper." },
  },
  {
    date: "2026-12-23",
    title: { pt: "A mochila virou uma grade", en: "The backpack became a grid" },
    text: {
      pt: "Cada coisa ocupa o espaço dela na mochila. Você gira para caber e empilha o que é igual. No chão e nos móveis tudo se arruma sozinho, e aí quem manda é o peso. Falta dividir uma pilha em duas.",
      en: "Each thing takes its own room in the backpack. You turn it to make it fit and stack what is the same. On the floor and in furniture everything sorts itself out, and there the limit is the weight. Splitting a stack in two is still missing.",
    },
    picture: { still: "diario-mochila" },
    alt: { pt: "Inventário: o personagem de um lado e a mochila em grade do outro.", en: "Inventory: the character on one side and the backpack as a grid on the other." },
  },
  {
    date: "2026-12-23",
    title: { pt: "A roupa protege de verdade", en: "Clothes really protect you" },
    text: {
      pt: "Cada peça segura um tanto de vento, de chuva e de dente de zumbi, só na parte do corpo que ela cobre. E pesa na hora de correr. São 28 peças até agora, e dá para comparar antes de trocar.",
      en: "Each piece holds back some wind, some rain and some zombie teeth, only on the part of the body it covers. And it weighs on you when you run. There are 28 pieces so far, and you can compare before you change.",
    },
    picture: { still: "diario-roupa" },
    alt: { pt: "Tela de roupa: o personagem vestido e a jaqueta com o que ela protege.", en: "Clothes screen: the character dressed, and the jacket with what it protects from." },
  },
  {
    date: "2026-12-22",
    title: { pt: "Neve, tempestade e frio", en: "Snow, storm and cold" },
    text: {
      pt: "Agora neva. A neve junta no chão, no telhado e no carro, e guarda a marca do seu pé, do pé do zumbi e da roda. Na tempestade o vento entorta a chuva e balança os fios. E o frio pega você: o corpo treme e a respiração sai branca.",
      en: "It snows now. The snow piles up on the ground, on roofs and on cars, and keeps the prints of your feet, of the zombies' and of the wheels. In a storm the wind bends the rain and swings the power lines. And the cold gets to you: you shiver, and your breath shows.",
    },
    picture: { still: "neve" },
    alt: { pt: "Rua do jogo coberta de névoa enquanto neva.", en: "A street of the game in the fog while it snows." },
  },
  {
    date: "2026-12-22",
    title: { pt: "O carro anda, e amassa", en: "Cars drive, and crumple" },
    text: {
      pt: "Dá para dirigir 13 tipos de veículo, se tiver chave ou ligação direta, bateria e gasolina. Batida fraca amassa o lado que bateu. A forte derruba o para-choque, estoura o farol e, de frente, mata o motor. A roda e a bateria saem na mão e servem em outro carro.",
      en: "You can drive 13 kinds of vehicle, with a key or a hot-wire, a battery and gas. A light crash dents the side that hit. A hard one knocks the bumper off, blows the headlight and, head-on, kills the engine. Wheels and batteries come off by hand and fit another car.",
    },
    picture: { still: "diario-carro" },
    alt: { pt: "Um táxi amarelo e uma picape parados na rua.", en: "A yellow taxi and a pickup parked on the street." },
  },
  {
    date: "2026-12-21",
    title: { pt: "Tem o que ver dentro dos prédios", en: "There is something inside the buildings" },
    text: {
      pt: "Mobiliei 12 tipos de loja, os apartamentos, a clínica, a delegacia, os escritórios e a academia. Cada lugar tem os móveis dele e as coisas que fazem sentido ali. Só não conte com o armário de armas da delegacia: quase sempre já levaram tudo.",
      en: "I furnished 12 kinds of shop, the apartments, the clinic, the police station, the offices and the gym. Each place has its own furniture and the things that make sense there. Just do not count on the gun locker at the police station: most of the time someone got there first.",
    },
    picture: { still: "sala" },
    alt: { pt: "Sala de um apartamento, com sofá, estante e televisão.", en: "The living room of an apartment, with a sofa, a bookcase and a television." },
  },
];
