import type { Localized, Take } from "./voxelGame";

export interface DevlogEntry {
  /** The month it tells of, with no day: `2026-02`. */
  month: string;
  title: Localized;
  /** Two to four sentences, as one tells a friend. */
  text: Localized;
  /** Without one, the entry is a note. */
  picture?: Take;
  /** What the picture shows, for who does not see it. */
  alt?: Localized;
}

/**
 * The story of the zombie game, told by who makes it, from the idea to today. A new entry goes at the end, with its
 * picture in public/games/voxel-zombie. The order and the months are Lucas's: the repository of the game only starts in
 * October 2026.
 */
export const DEVLOG: DevlogEntry[] = [
  {
    month: "2026-02",
    title: { pt: "Um Zomboid em primeira pessoa", en: "A first-person Zomboid" },
    text: {
      pt: "A ideia era simples: Project Zomboid, só que pelos olhos do personagem. A mesma sobrevivência sem pressa, mas com o zumbi vindo na sua cara. Nessa época nem era de voxel ainda.",
      en: "The idea was simple: Project Zomboid, but through the character's eyes. The same unhurried survival, except the zombie is coming at your face. Back then it wasn't even made of voxels.",
    },
  },
  {
    month: "2026-03",
    title: { pt: "Primeiro, andar", en: "Walking comes first" },
    text: {
      pt: "Comecei pelo movimento: andar, correr, agachar, ficar sem fôlego. Parece pouca coisa, mas é o que você faz o jogo inteiro. Se andar for chato, o resto não salva.",
      en: "I started with movement: walking, running, crouching, running out of breath. It sounds like little, but it's what you do for the whole game. If walking is dull, nothing else saves it.",
    },
  },
  {
    month: "2026-04",
    title: { pt: "Construir", en: "Building" },
    text: {
      pt: "Depois fui para a construção. Tábua, prego, martelo, e a parede sobe onde você quiser, até no meio da rua. Sobreviver sem poder fechar uma janela não tinha graça.",
      en: "Then I went for building. Planks, nails, a hammer, and the wall goes up wherever you want, even in the middle of the street. Surviving without being able to board up a window was no fun.",
    },
    picture: { still: "diario-parede" },
    alt: { pt: "Um pedaço de parede de tábuas construído no meio da rua do bairro.", en: "A piece of plank wall built in the middle of the neighborhood's street." },
  },
  {
    month: "2026-05",
    title: { pt: "Um bairro inteiro para revirar", en: "A whole neighborhood to search" },
    text: {
      pt: "Faltava lugar para isso tudo acontecer. Montei um bairro de casas com gramado na frente, daqueles de filme americano, e dava para entrar e revirar os armários atrás de comida.",
      en: "All of that needed a place to happen. I put together a suburb with lawns in front, like the ones in American movies, and you could walk in and go through the cupboards for food.",
    },
    picture: { still: "diario-bairro" },
    alt: { pt: "O bairro de casas, com gramado na frente.", en: "The suburb, with lawns in front of the houses." },
  },
  {
    month: "2026-06",
    title: { pt: "E se fosse nos anos 2000?", en: "What if it were the 2000s?" },
    text: {
      pt: "Foi aqui que decidi a história: tudo acontece por volta do ano 2000. TV de tubo, videocassete, telefone com fio. Desde então, antes de modelar qualquer coisa, eu vou ver como ela era naquela época.",
      en: "This is where I settled the story: it all happens around the year 2000. Tube TVs, VCRs, phones with a cord. Since then, before I model anything, I go look at how it was back then.",
    },
    picture: { still: "diario-tv" },
    alt: { pt: "Sala com uma TV de tubo no rack, o videocassete embaixo e um aparelho de som na estante.", en: "A living room with a tube TV on its stand, the VCR under it and a stereo on the shelf." },
  },
  {
    month: "2026-08",
    title: { pt: "Fome, sede e pânico", en: "Hunger, thirst and panic" },
    text: {
      pt: "Peguei do Zomboid a ideia dos moodles, aqueles ícones no canto que avisam como você está. Fome, sede, enjoo, pânico. E o pânico não fica só no ícone: a mão treme e o golpe sai pior.",
      en: "I took the idea of moodles from Zomboid, those icons in the corner that tell how you are doing. Hunger, thirst, nausea, panic. And panic is more than an icon: your hands shake and your blows get worse.",
    },
    picture: { still: "diario-moodles" },
    alt: { pt: "Rua na chuva, com quatro ícones coloridos no canto da tela que mostram fome, sede e sono.", en: "A street in the rain, with four colored icons in the corner of the screen for hunger, thirst and sleep." },
  },
  {
    month: "2026-09",
    title: { pt: "Cozinhar de verdade", en: "Actually cooking" },
    text: {
      pt: "Eu queria uma cozinha mais realista do que apertar um botão e receber o prato. Então tem fogão, frigideira e o ponto da comida: cru, pronto, queimando, queimado. Esqueceu no fogo, perdeu o almoço.",
      en: "I wanted cooking to be more real than pressing a button and getting a plate. So there is a stove, a pan and how done the food is: raw, ready, burning, burnt. Forget it on the fire and lunch is gone.",
    },
    picture: { still: "diario-fogao" },
    alt: { pt: "Ovo e bacon fritando numa frigideira em cima do fogão.", en: "An egg and bacon frying in a pan on the stove." },
  },
  {
    month: "2026-10",
    title: { pt: "Bater em zumbi", en: "Hitting zombies" },
    text: {
      pt: "Com o zumbi feito de blocos, o golpe tinha que arrancar bloco. Agora ele abre onde você acertou, com carne e osso por dentro, e é você que escolhe de que lado bater.",
      en: "With a zombie made of blocks, a blow had to knock blocks off. Now it opens where you hit it, flesh and bone inside, and you pick the side the blow comes from.",
    },
    picture: { still: "diario-zumbis" },
    alt: { pt: "Três zumbis de blocos em pé na sala de teste.", en: "Three zombies made of blocks standing in the test room." },
  },
  {
    month: "2026-11",
    title: { pt: "A mão que segura a arma", en: "The hand that holds the weapon" },
    text: {
      pt: "Animação de arma dá trabalho. Em primeira pessoa a mão está na tela o tempo todo, então qualquer dedo torto aparece. Cada arma precisou do seu jeito de segurar e do seu jeito de bater.",
      en: "Animating weapons is hard work. In first person the hand is on screen all the time, so every crooked finger shows. Each weapon needed its own way to be held and its own way to swing.",
    },
    picture: { still: "diario-facao" },
    alt: { pt: "A mão segurando um facão sujo de sangue, no meio da rua.", en: "A hand holding a bloody machete, in the middle of the street." },
  },
  {
    month: "2026-12",
    title: { pt: "Agora tem carro", en: "Now there are cars" },
    text: {
      pt: "O carro anda, amassa do lado que bateu e se conserta na mão, peça por peça. Os primeiros que fiz ficaram feios, então estou refazendo. Este aqui é dos novos.",
      en: "Cars drive, dent on the side that hit and get fixed by hand, part by part. The first ones I made came out ugly, so I'm redoing them. This is one of the new ones.",
    },
    picture: { still: "diario-carro" },
    alt: { pt: "Um sedan branco parado na rua, no sol.", en: "A white sedan parked on the street, in the sun." },
  },
  {
    month: "2026-12",
    title: { pt: "Mudança para Nova York", en: "Moving to New York" },
    text: {
      pt: "Eu estava jogando GTA 4 e fiquei pensando em como aquela cidade ia ser legal com zumbi. Aí larguei o bairro e comecei uma Nova York: loja embaixo, apartamento em cima, escada de incêndio e trem elevado. É lá que o jogo abre hoje.",
      en: "I was playing GTA 4 and kept thinking how good that city would be with zombies. So I left the suburb behind and started a New York: shops below, apartments above, fire escapes and an elevated train. That's where the game opens today.",
    },
    picture: { still: "lojas" },
    alt: { pt: "Fachadas de lojas de ferragens e pizza e da delegacia, com escadas de incêndio em cima.", en: "The fronts of a hardware store, a pizza place and the police station, with fire escapes above." },
  },
];
