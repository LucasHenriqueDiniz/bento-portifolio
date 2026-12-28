/**
 * The projects with a donate page of their own, `/donate/<slug>`. What the money pays is said as it is: the
 * address of the site, renewed every year, and the Cloudflare plan it runs on. A cost that ends leaves this
 * list too. Two of them have a goal, counted from their Ko-fi pages by functions/api/kofi.ts.
 */
export interface Cause {
  /** The end of the address, short enough to say out loud. */
  slug: string;
  /** Its id in projects.ts. */
  project: string;
  pays: { pt: string; en: string };
  /** Who is behind the counter, when it is not the crab. */
  host?: "pingo";
  /** Its page on Ko-fi, when it has one. */
  kofi?: string;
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
      pt: "A API de anime e mangá é aberta, sem chave e sem preço. O que você der ajuda a pagar o plano do Cloudflare em que ela roda.",
      en: "The anime and manga API is open, with no key and no price. What you give helps pay for the Cloudflare plan it runs on.",
    },
    kofi: "jikanedge",
    // The plan is US$ 5 a month.
    goal: { usd: 5, days: 30 },
  },
  {
    slug: "pingo",
    project: "pingo-estudos",
    host: "pingo",
    pays: {
      pt: "Estudar com o Pingo é de graça. O que você der ajuda a pagar o endereço do site e o servidor onde ficam as questões.",
      en: "Studying with Pingo is free. What you give helps pay for the site's address and the server that holds the questions.",
    },
  },
  {
    slug: "heartopia",
    project: "heartopia-guide",
    pays: {
      pt: "O guia é grátis, com mapa, receitas e criaturas. O que você der ajuda a pagar o endereço do site e o servidor das imagens.",
      en: "The guide is free, with the map, recipes and creatures. What you give helps pay for the site's address and the server of its pictures.",
    },
    kofi: "heartopiaguide",
    // One dollar is a week without ads on heartopia.guide, for everyone.
    goal: { usd: 5, days: 35 },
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
