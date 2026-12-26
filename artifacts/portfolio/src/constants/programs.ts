/** What the pages of the programs to install have to show, besides what every project has (projects.ts). */
export type Lang = "pt" | "en";
type Both = Record<Lang, string>;

/** A picture of the program: `file` is in public/projects/<id>/, once per language, with "pt-" or "en-" before it. */
export interface ProgramPhoto {
  file: string;
  width: number;
  height: number;
  title: Both;
  text: Both;
}

export interface Program {
  /** What there is to do on the board, said after the highlight. */
  hint?: Both;
  photos: ProgramPhoto[];
}

export const PROGRAMS: Record<string, Program> = {
  dropcut: {
    photos: [
      {
        file: "menu.webp",
        width: 900,
        height: 563,
        title: { pt: "O menu de verdade", en: "The real menu" },
        text: {
          pt: "Uma linha para os 20 MB, e os outros tamanhos dentro de DropCut. No Windows 11, clique antes em Mostrar mais opções.",
          en: "One line for the 20 MB, and the other sizes inside DropCut. On Windows 11, click Show more options first.",
        },
      },
      {
        file: "many.webp",
        width: 1280,
        height: 800,
        title: { pt: "Vários de uma vez", en: "Several at once" },
        text: {
          pt: "Marque os vídeos e clique uma vez só. Eles saem um por um, e uma janelinha no canto da tela mostra quanto falta.",
          en: "Select the videos and click only once. They come out one by one, and a small window in the corner of the screen shows how much is left.",
        },
      },
      {
        file: "kept.webp",
        width: 1280,
        height: 800,
        title: { pt: "O original fica como estava", en: "The original stays as it was" },
        text: {
          pt: "O arquivo novo aparece ao lado dele, com 20mb no nome. Dá para cancelar no meio, sem risco.",
          en: "The new file shows up beside it, with 20mb in its name. You can cancel halfway, at no risk.",
        },
      },
      {
        file: "home.webp",
        width: 1360,
        height: 914,
        title: { pt: "Ou solte o vídeo na janela", en: "Or drop the video in the window" },
        text: {
          pt: "Escolha o tamanho e espere. O vídeo pronto já sai copiado: é só dar Ctrl+V na conversa.",
          en: "Pick the size and wait. The finished video is already copied: just press Ctrl+V in the chat.",
        },
      },
      {
        file: "cut.webp",
        width: 1360,
        height: 914,
        title: { pt: "E dá para cortar antes", en: "And you can trim it first" },
        text: {
          pt: "Abra o vídeo no DropCut para mandar só a melhor parte, tirar o som ou escolher outro tamanho.",
          en: "Open the video in DropCut to send only the best part, drop the sound or pick another size.",
        },
      },
    ],
  },
  chimer: {
    hint: { pt: "Toque as conchas.", en: "Play the shells." },
    photos: [
      {
        file: "apply.webp",
        width: 1440,
        height: 900,
        title: { pt: "Tudo de uma vez", en: "All at once" },
        text: {
          pt: "São 32 pacotes na prateleira, do Windows 95 ao 10. Um clique coloca um deles no Windows, e outro clique desfaz.",
          en: "There are 32 packs on the shelf, from Windows 95 to 10. One click puts one of them in Windows, and another click undoes it.",
        },
      },
      {
        file: "editor.webp",
        width: 1440,
        height: 900,
        title: { pt: "Ou um som só", en: "Or a single sound" },
        text: {
          pt: "Troque só o da lixeira: pegue o de outro Windows, use um arquivo seu ou deixe mudo.",
          en: "Change only the recycle bin: take the one from another Windows, use your own file or keep it silent.",
        },
      },
      {
        file: "backups.webp",
        width: 1440,
        height: 900,
        title: { pt: "Dá para voltar atrás", en: "There is a way back" },
        text: {
          pt: "Ele guarda os seus sons antes de cada troca. Para ter todos de novo, clique em Trazer de volta.",
          en: "It keeps your sounds before every swap. To have them all again, click Bring back.",
        },
      },
      {
        file: "create.webp",
        width: 1440,
        height: 900,
        title: { pt: "Um pacote só seu", en: "A pack of your own" },
        text: {
          pt: "Misture sons de qualquer Windows com arquivos seus, e escolha a cor e o adesivo. Nada disso sai do seu PC.",
          en: "Mix sounds from any Windows with your own files, and pick the color and the sticker. None of it leaves your PC.",
        },
      },
      {
        file: "site.webp",
        width: 1440,
        height: 900,
        title: { pt: "Ouça antes de baixar", en: "Hear it before you download" },
        text: {
          pt: "O site é um prédio: cada andar tem o mesmo PC, e só o som muda.",
          en: "The site is a building: every floor has the same PC, and only the sound changes.",
        },
      },
    ],
  },
};

export const programFile = (id: string, lang: Lang, file: string) => `/projects/${id}/${lang}-${file}`;

/** The addresses of a picture of a program `width` wide, for its <img>: a phone takes the one with 720. */
export const programPicture = (id: string, lang: Lang, file: string, width: number) => {
  const src = programFile(id, lang, file);
  return { src, srcSet: `${src.replace(".webp", "-720.webp")} 720w, ${src} ${width}w` };
};

/* ── DropCut ── */

/**
 * The film of DropCut, once per language: the scene of its own site, with a camera that follows the video from the folder
 * to the chat. Here is where each part begins, in seconds, and what it does to the video.
 */
export const FILM_PARTS: { from: number; name: Both; what: Both; still: string }[] = [
  { from: 0, name: { pt: "Clique", en: "Click" }, what: { pt: "botão direito", en: "right button" }, still: "click.webp" },
  { from: 4.15, name: { pt: "Espere", en: "Wait" }, what: { pt: "409 → 19 MB", en: "409 → 19 MB" }, still: "wait.webp" },
  { from: 7.6, name: { pt: "Mande", en: "Send" }, what: { pt: "no Discord", en: "on Discord" }, still: "send.webp" },
];
export const FILM_SECONDS = 11.7;
/** How much of the video is already pressed at each second of the film. */
export const EXPORTED: [second: number, share: number][] = [[5.9, 0], [6.1, 0.09], [6.33, 0.34], [6.5, 0.56], [6.67, 0.77], [6.83, 0.93], [7, 1]];
export const MEGABYTES = { before: 409, after: 19 };

/** The same moment of a game recorded in 1080p, in files DropCut made with 20 MB and with more and more video in them. */
export const FRAMES = {
  original: "/projects/dropcut/frame-original.webp",
  saved: [
    { file: "/projects/dropcut/frame-90s.webp", length: { pt: "1 min e meio", en: "A minute and a half" }, verdict: { pt: "Um minuto e meio em 20 MB: quase não se nota.", en: "A minute and a half in 20 MB: you can hardly tell." } },
    { file: "/projects/dropcut/frame-7min.webp", length: { pt: "7 minutos", en: "7 minutes" }, verdict: { pt: "Sete minutos nos mesmos 20 MB: aí o detalhe some.", en: "Seven minutes in the same 20 MB: now the detail is gone." } },
  ],
} satisfies { original: string; saved: { file: string; length: Both; verdict: Both }[] };

/* ── Chimer ── */

/** Where Chimer itself gets its packs from. The sounds are Microsoft's: they play from there, and are not kept here. */
const PACKS = "https://pub-a7bb18fa003c4b529e764f1c308a7146.r2.dev/packs";

export const EVENTS = ["start", "exit", "bin", "notice", "error"] as const;
export type SoundEvent = (typeof EVENTS)[number];
export const EVENT_NAMES: Record<SoundEvent, Both> = {
  start: { pt: "Início", en: "Start" },
  exit: { pt: "Saída", en: "Exit" },
  bin: { pt: "Lixeira", en: "Bin" },
  notice: { pt: "Aviso", en: "Notice" },
  error: { pt: "Erro", en: "Error" },
};

/** One sound: its file, how long it is, and how loud it is along the way, from 0 to 9 in thirty steps. */
export type Sound = [file: string, ms: number, shape: string];

/**
 * The Windows to pick on the shelf, from the oldest, each with its picture in the program (public/projects/chimer/). They
 * are the ones whose pack in the catalog has the five sounds: 8 and 10 had none for the bin. On 95 the bin and a notice
 * were the same sound.
 */
export const WINDOWS: { id: string; label: string; name: string; pack: string; sounds: Record<SoundEvent, Sound> }[] = [
  {
    id: "95",
    label: "95",
    name: "Windows 95",
    pack: "win95",
    sounds: {
      start: ["The Microsoft Sound", 6123, "886779987765655444543344221111"],
      exit: ["Tada", 1245, "387379999877776776777666665552"],
      bin: ["Ding", 523, "069876654333333322222211111110"],
      notice: ["Ding", 523, "069876654333333322222211111110"],
      error: ["Chord", 1131, "398765433222211111111111111110"],
    },
  },
  {
    id: "98",
    label: "98",
    name: "Windows 98",
    pack: "win98",
    sounds: {
      start: ["start", 7858, "112457888899988876544332211100"],
      exit: ["Windows 98 Logoff", 3549, "355765566455689998766443322111"],
      bin: ["Windows 98 Recycle", 575, "564343345334364534944552215622"],
      notice: ["notify", 1352, "589855566654322222112111111000"],
      error: ["Windows 98 Chord", 1099, "996432211111111111110110100000"],
    },
  },
  {
    id: "xp",
    label: "XP",
    name: "Windows XP",
    pack: "xp-real",
    sounds: {
      start: ["Windows XP Logon Sound", 2156, "468999654432222111110000000000"],
      exit: ["Windows XP Logoff Sound", 2037, "567898764333332211111100000000"],
      bin: ["Windows XP Recycle", 516, "478679755447654348335422115521"],
      notice: ["Windows XP Notify", 1110, "855589643322333222111111000000"],
      error: ["Windows XP Critical Stop", 892, "179889888765654333222221111000"],
    },
  },
  {
    id: "vista",
    label: "Vista",
    name: "Windows Vista",
    pack: "vista",
    sounds: {
      start: ["Windows Logon Sound", 1174, "654443699975455422111110000000"],
      exit: ["Windows Logoff Sound", 1360, "112223579999864211111111000000"],
      bin: ["Windows Recycle", 541, "176798654344321111111100000000"],
      notice: ["Windows Notify", 1289, "027948966764444322111110000000"],
      error: ["Windows Critical Stop", 903, "487888998766543322211110000000"],
    },
  },
  {
    id: "7",
    label: "7",
    name: "Windows 7",
    pack: "win7",
    sounds: {
      start: ["Windows Logon Sound", 892, "654444346989975445553222111110"],
      exit: ["Windows Logoff Sound", 1079, "122222347899899864311111111110"],
      bin: ["Windows Recycle", 541, "176798654344321111111100000000"],
      notice: ["Windows Notify", 1289, "027948966764444322111110000000"],
      error: ["Windows Critical Stop", 903, "487888998766543322211110000000"],
    },
  },
];

export const soundUrl = (pack: string, [file]: Sound) => `${PACKS}/${pack}/${encodeURIComponent(file)}.wav`;
