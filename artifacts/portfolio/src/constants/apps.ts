/**
 * The pages of the apps in the stores, `/apps/<slug>`: what the app does, its store, what it does with data and where
 * to get help. Only what the app really does goes here, from its listing and its privacy page.
 */
type Text = { pt: string; en: string };

export interface AppPage {
  slug: string;
  /** Its id in projects.ts, where its store link is. */
  project: string;
  name: Text;
  line: Text;
  color: string;
  privacy: string;
  terms: string;
  /** Pictures of the store, in the order they are shown: `/apps/<slug>/<lang>-<n>.webp`, 540×960. */
  shots: Text[];
  modes: { name: Text; questions: number; gives: Text }[];
  /** What stays in the device, and what goes to the internet. */
  stays: Text[];
  leaves: Text[];
  help: { asks: Text; answers: Text }[];
  notice: Text;
}

export const apps: AppPage[] = [
  {
    slug: "teste-de-qi",
    project: "teste-de-qi",
    name: { pt: "Astuto: Teste de QI", en: "Astuto: IQ Test" },
    line: {
      pt: "Padrões, números e palavras em três modos. O resultado sai completo, sem cadastro e sem internet.",
      en: "Patterns, numbers and words in three modes. You get the whole result, with no account and no internet.",
    },
    color: "#5b4fe9",
    privacy: "/teste-de-qi/privacy",
    terms: "/teste-de-qi/terms",
    shots: [
      { pt: "Resultado com a faixa provável e a curva da população", en: "Result with the likely range and the population curve" },
      { pt: "Questão de matriz visual", en: "A visual matrix question" },
      { pt: "Revisão de uma resposta, com a explicação", en: "The review of an answer, with its explanation" },
      { pt: "Desempenho em cada uma das cinco áreas", en: "How you did in each of the five areas" },
    ],
    modes: [
      { name: { pt: "Rápido", en: "Quick" }, questions: 20, gives: { pt: "Pontuação, faixa provável e a sua posição na curva da população.", en: "Score, likely range and where you are on the population curve." } },
      { name: { pt: "Normal", en: "Normal" }, questions: 40, gives: { pt: "O mesmo, com uma faixa mais estreita e um teste de velocidade opcional.", en: "The same, with a narrower range and an optional speed test." } },
      { name: { pt: "Detalhado", en: "Detailed" }, questions: 90, gives: { pt: "A faixa mais estreita, o teste de velocidade e os índices Verbal e Raciocínio.", en: "The narrowest range, the speed test, and the Verbal and Reasoning indices." } },
    ],
    stays: [
      { pt: "Seus resultados e as respostas dos últimos testes", en: "Your results and the answers of your latest tests" },
      { pt: "O teste que você deixou pela metade", en: "The test you left halfway" },
      { pt: "Sua idade, se você quiser informar", en: "Your age, if you choose to give it" },
      { pt: "Idioma e tema", en: "Language and theme" },
    ],
    leaves: [{ pt: "Só os anúncios do Google AdMob, que têm regras próprias", en: "Only the Google AdMob ads, which have rules of their own" }],
    help: [
      {
        asks: { pt: "Como apago os meus resultados?", en: "How do I delete my results?" },
        answers: { pt: "No app, em Ajustes, toque em Apagar histórico. Desinstalar também apaga tudo.", en: "In the app, open Settings and tap Clear history. Uninstalling deletes everything too." },
      },
      {
        asks: { pt: "Posso parar no meio?", en: "Can I stop halfway?" },
        answers: { pt: "Pode. As questões não têm tempo, e o teste volta de onde você parou.", en: "You can. The questions have no time limit, and the test goes on from where you stopped." },
      },
      {
        asks: { pt: "O app é pago?", en: "Do I have to pay?" },
        answers: { pt: "Não. É grátis, com anúncios, e não vende nada dentro dele.", en: "No. It is free, with ads, and sells nothing inside." },
      },
    ],
    notice: {
      pt: "O teste é entretenimento. Não é um exame psicológico, não dá diagnóstico e não substitui a avaliação de um profissional.",
      en: "The test is entertainment. It is not a psychological exam, gives no diagnosis and does not replace a professional assessment.",
    },
  },
];
