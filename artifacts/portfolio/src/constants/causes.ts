/**
 * The projects with a donate page of their own, `/donate/<slug>`. What the money pays is said as it is: the
 * address of the site, renewed every year, the Cloudflare plan it runs on and, in the ones with a goal, part of the
 * work. A cost that ends leaves this list too. The goals are counted from Ko-fi by functions/api/kofi.ts.
 */
export interface Cause {
  /** The end of the address, short enough to say out loud. */
  slug: string;
  /** Its id in projects.ts. */
  project: string;
  pays: { pt: string; en: string };
  /** Its page on Ko-fi, when it has one. */
  kofi?: string;
  /** What only that page does on the project's site: Ko-fi tells it of each gift, and the other ways do not. */
  kofiDoes?: { pt: string; en: string };
  /**
   * What fills the counter on its own site, and how many days that buys there. Each dollar buys its share at once. A new
   * price is for the next gifts: the ones already given keep their days.
   */
  goal?: { usd: number; days: number };
}

export const causes: Cause[] = [
  {
    slug: "jikan",
    project: "jikan-edge",
    pays: {
      pt: "A API de anime e mangá é aberta, sem chave e sem preço. O que você der ajuda a pagar o servidor, o endereço e parte do meu trabalho nela.",
      en: "The anime and manga API is open, with no key and no price. What you give helps pay for its server, its address and part of my work on it.",
    },
    kofi: "jikanedge",
    kofiDoes: { pt: "US$ 1 = 3 dias no ar", en: "$1 = 3 days online" },
    // The plan alone is US$ 5 a month.
    goal: { usd: 10, days: 30 },
  },
  {
    slug: "pingo",
    project: "pingo-estudos",
    pays: {
      pt: "Estudar com o Pingo é de graça. O que você der ajuda a pagar o endereço do site e o servidor onde ficam as questões.",
      en: "Studying with Pingo is free. What you give helps pay for the site's address and the server that holds the questions.",
    },
  },
  {
    slug: "heartopia",
    project: "heartopia-guide",
    pays: {
      pt: "O guia é grátis. O que você der ajuda a pagar o endereço, o servidor das imagens e parte do meu trabalho. Pelo Ko‑fi, também desliga os anúncios por uns dias.",
      en: "The guide is free. What you give helps pay for its address, its picture server and part of my work. On Ko‑fi, it also turns the ads off for a few days.",
    },
    kofi: "heartopiaguide",
    kofiDoes: { pt: "Desliga os anúncios", en: "Turns the ads off" },
    // One dollar is three days without ads on heartopia.guide, for everyone.
    goal: { usd: 10, days: 30 },
  },
  {
    slug: "funsona",
    project: "funsona",
    pays: {
      pt: "Dá para criar e jogar quizzes de graça. O que você der ajuda a pagar o endereço do site e o servidor onde os quizzes ficam.",
      en: "You can make and play quizzes for free. What you give helps pay for the site's address and the server that holds the quizzes.",
    },
  },
  {
    slug: "small-web-apps",
    project: "small-web-apps",
    pays: {
      pt: "As ferramentas são grátis, sem cadastro, e não enviam o seu arquivo. O que você der ajuda a pagar o endereço do site.",
      en: "The tools are free, with no account, and never upload your file. What you give helps pay for the site's address.",
    },
  },
  {
    slug: "weeb-profile",
    project: "weeb-profile",
    pays: {
      pt: "O cartão do seu perfil é de graça e se atualiza sozinho. O que você der ajuda a pagar o servidor que o desenha de novo.",
      en: "The card for your profile is free and updates by itself. What you give helps pay for the server that draws it again.",
    },
  },
  {
    slug: "gold-reckon",
    project: "gold-reckon",
    pays: {
      pt: "Os preços do leilão são abertos para todo mundo. O que você der ajuda a pagar o endereço do site e o servidor onde eles ficam guardados.",
      en: "The auction prices are open to everyone. What you give helps pay for the site's address and the server that keeps them.",
    },
  },
];
