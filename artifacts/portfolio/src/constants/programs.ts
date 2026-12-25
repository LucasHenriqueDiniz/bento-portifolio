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
        width: 780,
        height: 500,
        title: { pt: "Direto pelo botão direito", en: "Straight from the right-click menu" },
        text: {
          pt: "Escolha o tamanho na própria pasta, sem abrir o programa. No Windows 11, fica em Mostrar mais opções.",
          en: "Pick the size in the folder itself, without opening the program. On Windows 11 it is under Show more options.",
        },
      },
      {
        file: "window.webp",
        width: 1000,
        height: 626,
        title: { pt: "Um de cada vez", en: "One at a time" },
        text: {
          pt: "Uma janela pequena mostra quanto falta. Dois vídeos pedidos juntos saem em fila, sem misturar os arquivos.",
          en: "A small window shows how much is left. Two videos sent together wait in line, and their files never mix.",
        },
      },
      {
        file: "sizes.webp",
        width: 1360,
        height: 914,
        title: { pt: "O tamanho que você quiser", en: "Any size you want" },
        text: {
          pt: "10, 20, 50 e 500 MB já vêm prontos, e dá para criar outros. A qualidade ele calcula sozinho.",
          en: "10, 20, 50 and 500 MB are ready, and you can add your own. It works out the quality by itself.",
        },
      },
      {
        file: "cancel.webp",
        width: 1360,
        height: 914,
        title: { pt: "Cancelar não estraga nada", en: "Cancelling breaks nothing" },
        text: {
          pt: "Parou no meio ou deu erro? O vídeo original continua como estava, e não sobra arquivo quebrado.",
          en: "Stopped halfway, or something failed? The original video stays as it was, and no broken file is left.",
        },
      },
    ],
  },
  chimer: {
    hint: { pt: "Toque as conchas.", en: "Play the shells." },
    photos: [
      {
        file: "apply.webp",
        width: 1400,
        height: 875,
        title: { pt: "Tudo de uma vez", en: "All at once" },
        text: {
          pt: "Escolha um dos 32 pacotes e aplique. Antes, ele mostra o que vai mudar e quais sons o Windows de hoje não toca mais.",
          en: "Pick one of the 32 packs and apply it. Before that, it shows what will change and which sounds the Windows of today no longer plays.",
        },
      },
      {
        file: "editor.webp",
        width: 1400,
        height: 875,
        title: { pt: "Ou um som só", en: "Or a single sound" },
        text: {
          pt: "Troque só o da lixeira, use um arquivo seu ou deixe um evento em silêncio.",
          en: "Change only the recycle bin, use a file of yours or keep an event silent.",
        },
      },
      {
        file: "backups.webp",
        width: 1400,
        height: 875,
        title: { pt: "Dá para voltar atrás", en: "There is a way back" },
        text: {
          pt: "Ele guarda os seus sons antes de cada troca. Para ter todos de novo, clique em Trazer de volta.",
          en: "It keeps your sounds before every swap. To have them all again, click Bring them back.",
        },
      },
      {
        file: "create.webp",
        width: 1400,
        height: 875,
        title: { pt: "Um pacote só seu", en: "A pack of your own" },
        text: {
          pt: "Junte os seus arquivos de som e dê um nome ao pacote. Nada disso sai do seu PC.",
          en: "Gather your sound files and give the pack a name. None of it leaves your PC.",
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
 * The film of DropCut at work, the same in both languages: where each part begins, in seconds, and what it does to the
 * video. The numbers are the ones on the screen of the program.
 */
export const FILM_PARTS: { from: number; name: Both; what: Both; said: Both; still: string }[] = [
  { from: 0, name: { pt: "Corta", en: "Trims" }, what: { pt: "1:09 → 0:12", en: "1:09 → 0:12" }, said: { pt: "de 1min09 para 12 segundos", en: "from 1 min 9 s to 12 seconds" }, still: "cut.webp" },
  { from: 4.45, name: { pt: "Comprime", en: "Compresses" }, what: { pt: "409 → 19,4 MB", en: "409 → 19.4 MB" }, said: { pt: "de 409 para 19,4 megabytes", en: "from 409 to 19.4 megabytes" }, still: "cancel.webp" },
  { from: 7, name: { pt: "Pronto", en: "Done" }, what: { pt: "cabe no Discord", en: "fits Discord" }, said: { pt: "cabe no Discord", en: "it fits Discord" }, still: "done.webp" },
];
export const FILM_SECONDS = 12;
/** How much of the export is done at each second of the film. */
export const EXPORTED: [second: number, share: number][] = [[4.6, 0], [5, 0.14], [5.5, 0.34], [6, 0.52], [6.5, 0.66], [7, 1]];
export const MEGABYTES = { before: 409.04, after: 19.43 };

/** The same moment of the same video, in files DropCut made with 20 MB and with more and more video in them. */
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
