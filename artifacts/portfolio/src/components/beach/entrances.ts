import { walkUp } from "./camera";

/** Adds a movement to a trip. */
export type Move = (element: Element | null | undefined, frames: Keyframe[], options: KeyframeAnimationOptions) => void;

/** The two places of a trip between the map and a project, both on the screen where they will be. */
export interface Places {
  root: HTMLElement;
  map: HTMLElement;
  view: HTMLElement;
  /** The project's sign on the map, unless a filter has it out. */
  sign: HTMLElement | null;
  /** How far the project was read. */
  read: number;
  move: Move;
}

/** A way into a project and back. */
export interface Entrance {
  open: (places: Places) => void;
  close: (places: Places) => void;
}

const SETTLE = "cubic-bezier(0.32, 0.9, 0.26, 1)";
const GROW = "cubic-bezier(0.3, 1.25, 0.45, 1)";

/** The title and the search. On a phone they have no box around them (beach.css). */
const topOf = (map: HTMLElement) => {
  const top = map.querySelector(".world-top")!;
  return getComputedStyle(top).display === "contents" ? [...top.children] : [top];
};
const wordsOf = (view: HTMLElement) => view.querySelectorAll(".beach-text > *, .beach-thumbs, .beach-screen > button, .beach-many");
/** Where the sand begins, seen from above: over the top of the screen once the map was scrolled past it. */
const groundOf = (map: HTMLElement) => Math.max(0, map.querySelector(".world-ground")!.getBoundingClientRect().top);
const pictureOf = (sign: HTMLElement) => sign.querySelector(".sign-board")!.getBoundingClientRect();
const signsOf = (map: HTMLElement) => [...map.querySelectorAll<HTMLElement>(".sign:not([data-out])")];
const nearScreen = ({ bottom, top }: DOMRect) => bottom > -window.innerHeight / 2 && top < window.innerHeight * 1.5;

/** What makes `element`, once in its place, look as if it still were at `spot`, going by the part of it that is alike. */
function fromSpot(element: HTMLElement, alike: Element, spot: DOMRect): string {
  const box = element.getBoundingClientRect();
  const part = alike.getBoundingClientRect();
  const scale = spot.width / part.width;
  return `translate(${spot.left - box.left - (part.left - box.left) * scale}px, ${spot.top - box.top - (part.top - box.top) * scale}px) scale(${scale})`;
}

/**
 * Down by the sign the sand is lower on the screen than from above. `ways` are how far along the sand is in
 * each frame, from the map to the project.
 */
function moveSand({ root, map, read, move }: Places, ways: number[], options: KeyframeAnimationOptions) {
  const above = groundOf(map);
  const below = `(var(--shore-open) - ${Math.min(read, window.innerHeight)}px)`;
  const at = (way: number) => `${above * (1 - way)}px + ${below} * ${way}`;
  move(root.querySelector(".world-sand"), ways.map((way) => ({ transform: `translateY(calc(${at(way)}))` })), options);
  move(root.querySelector(".beach-sea"), ways.map((way) => ({ transform: `translateY(calc(${at(way)} - var(--sea)))` })), options);
}

/** What the project has to say arrives, or goes. */
function words({ view, move }: Places, arriving: boolean, delay = 0) {
  wordsOf(view).forEach((element, i) =>
    move(
      element,
      arriving ? [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }] : [{ opacity: 1 }, { opacity: 0 }],
      arriving ? { duration: 380, delay: delay + i * 40 } : { duration: 150 }
    )
  );
  const decor = view.querySelector(".beach-show > .beach-decor");
  const away = { transform: "translateY(70px)", opacity: 0 };
  move(decor, arriving ? [away, { transform: "none", opacity: 1 }] : [{ transform: "none", opacity: 1 }, away], arriving ? { duration: 460, delay } : { duration: 240 });
  move(view.querySelector(".beach-ground"), arriving ? [{ transform: "translateY(90px)" }, { transform: "none" }] : [{ opacity: 1 }, { opacity: 0 }], { duration: arriving ? 460 : 200, delay: arriving ? delay : 0 });
}

function top({ map, move }: Places, arriving: boolean, delay = 0) {
  const away = { opacity: 0, transform: "translateY(-30px)" };
  const there = { opacity: 1, transform: "none" };
  topOf(map).forEach((element) => move(element, arriving ? [away, there] : [there, away], { duration: arriving ? 340 : 260, delay }));
}

/** Without a sign to go by: one place gives way to the other. */
const FADE: Entrance = {
  open(places) {
    const { map, view, move } = places;
    move(view.querySelector(".beach-gallery"), [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 320 });
    [".world-signs", ".world-things"].forEach((part) => move(map.querySelector(part), [{ opacity: 1 }, { opacity: 0 }], { duration: 240 }));
    top(places, false);
    words(places, true, 120);
    moveSand(places, [0, 1], { duration: 520 });
  },
  close(places) {
    const { map, view, move } = places;
    move(view.querySelector(".beach-gallery"), [{ opacity: 1 }, { opacity: 0 }], { duration: 220 });
    [".world-signs", ".world-things"].forEach((part) => move(map.querySelector(part), [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 100 }));
    top(places, true, 120);
    words(places, false);
    moveSand(places, [1, 0], { duration: 520 });
  },
};

const WALK_STEPS = 26;
/** From 0 to 1 between two moments of the walk. */
const ramp = (time: number, from: number, to: number) => Math.min(1, Math.max(0, (time - from) / (to - from)));

/** The camera walks up to the sign, past the ones before it, and stops where the sign is the project's board. */
function walk(places: Places, back: boolean, duration: number) {
  const { map, view, sign, move } = places;
  const picture = pictureOf(sign!);
  const board = view.querySelector<HTMLElement>(".beach-gallery")!;
  const screen = view.querySelector(".beach-screen")!.getBoundingClientRect();
  const footOf = (box: DOMRect) => ({ x: box.left + box.width / 2, y: box.bottom });
  const box = sign!.getBoundingClientRect();
  const { down, see } = walkUp(
    { sign: footOf(box), picture: { from: picture, to: screen }, shore: { from: groundOf(map), to: window.innerHeight }, row: box.height * 1.15 },
    WALK_STEPS
  );
  const play = <T,>(frames: T[]) => (back ? [...frames].reverse() : frames);
  const options = { duration, easing: "linear" };

  // The signs, and what lies around them: all of it is on the same sand. The ones that would stay in sight
  // beside the board, or behind it, go into the sand as the camera gets there.
  for (const thing of [...signsOf(map), ...map.querySelectorAll<HTMLElement>(".world-things > *")]) {
    const at = thing.getBoundingClientRect();
    if (!at.width || !nearScreen(at)) continue;
    const foot = footOf(at);
    const stays = thing.matches(".sign") && thing !== sign;
    const seen = see(foot);
    const frames = seen.map(({ x, y, scale, passed }, i) => ({
      transformOrigin: "50% 100%",
      transform: `translate(${x - foot.x}px, ${y - foot.y}px) scale(${scale})`,
      opacity: passed ? 0 : stays ? 1 : 1 - ramp(i / WALK_STEPS, 0.4, 0.54),
    }));
    move(thing, play(frames), options);
    if (!stays || seen[WALK_STEPS].passed) continue;
    thing.dataset.rising = ""; // What is under the sand does not show (beach.css).
    const late = Math.random() * 0.1;
    move(thing.firstElementChild, play(seen.map((_, i) => ({ translate: `0 ${118 * ramp(i / WALK_STEPS, 0.3 + late, 0.52 + late) ** 2}%` }))), options);
  }

  // The board is where the sign's picture is, and takes over from it on the way.
  const boxOf = board.getBoundingClientRect();
  const inBoard = { x: screen.left + screen.width / 2 - boxOf.left, y: screen.top + screen.height / 2 - boxOf.top };
  const inSign = { x: picture.left + picture.width / 2 - box.left - box.width / 2, y: picture.top + picture.height / 2 - box.bottom };
  const end = screen.width / picture.width;
  const boards = see(footOf(box)).map(({ x, y, scale }, i) => ({
    transformOrigin: `${inBoard.x}px ${inBoard.y}px`,
    transform: i === WALK_STEPS ? "none" : `translate(${x + inSign.x * scale - boxOf.left - inBoard.x}px, ${y + inSign.y * scale - boxOf.top - inBoard.y}px) scale(${scale / end})`,
    opacity: ramp(i / WALK_STEPS, 0.34, 0.44),
  }));
  move(board, play(boards), options);
  moveSand(places, play(down), options);
}

const WALK_UP: Entrance = {
  open(places) {
    if (!places.sign) return FADE.open(places);
    walk(places, false, 980);
    top(places, false);
    words(places, true, 560);
  },
  close(places) {
    if (!places.sign) return FADE.close(places);
    walk(places, true, 820);
    top(places, true, 480);
    words(places, false);
  },
};

/** The other signs go down into the sand around the one that was touched, which grows where it stands. */
const CLEAR_THE_SAND: Entrance = {
  open(places) {
    const { map, view, sign, move } = places;
    if (!sign) return FADE.open(places);
    const board = view.querySelector<HTMLElement>(".beach-gallery")!;
    sink(places, false);
    sign.dataset.open = "";
    const spot = fromSpot(board, view.querySelector(".beach-screen")!, pictureOf(sign));
    const hop = spot.replace("translate(", "translate(0, -14px) translate(");
    move(board, [
      { transform: spot, transformOrigin: "0 0", rotate: "0deg", easing: "ease-out" },
      { transform: hop, transformOrigin: "0 0", rotate: "0deg", offset: 0.16, easing: "cubic-bezier(0.45, 0, 0.15, 1)" },
      { transform: "none", transformOrigin: "0 0" },
    ], { duration: 1000, easing: "linear" });
    move(map.querySelector(".world-things"), [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 120 });
    top(places, false, 120);
    words(places, true, 640);
    moveSand(places, [0, 1], { duration: 700, delay: 330, easing: "cubic-bezier(0.45, 0, 0.15, 1)" });
  },
  close(places) {
    const { map, view, sign, move } = places;
    if (!sign) return FADE.close(places);
    const board = view.querySelector<HTMLElement>(".beach-gallery")!;
    sign.dataset.open = "";
    move(board, [{ transform: "none", transformOrigin: "0 0" }, { transform: fromSpot(board, view.querySelector(".beach-screen")!, pictureOf(sign)), transformOrigin: "0 0", rotate: "0deg" }], { duration: 620, easing: "cubic-bezier(0.45, 0, 0.15, 1)" });
    sink(places, true);
    move(map.querySelector(".world-things"), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 420 });
    top(places, true, 380);
    words(places, false);
    moveSand(places, [1, 0], { duration: 620, easing: "cubic-bezier(0.45, 0, 0.15, 1)" });
  },
};

/** The signs around one go into the sand, the nearest first, or come out of it. */
function sink({ map, sign, move }: Places, rising: boolean) {
  const { left, top: high } = sign!.getBoundingClientRect();
  for (const other of signsOf(map)) {
    const at = other.getBoundingClientRect();
    if (other === sign || !nearScreen(at)) continue;
    other.dataset.rising = ""; // What is under the sand does not show (beach.css).
    const wave = Math.min(190, Math.hypot(at.left - left, at.top - high) * 0.3);
    const [down, up] = [{ transform: "translateY(118%) rotate(4deg)" }, { transform: "none" }];
    move(
      other.firstElementChild,
      rising ? [down, up] : [up, down],
      rising ? { duration: 460, delay: 400 + wave, easing: GROW } : { duration: 270, delay: wave, easing: "cubic-bezier(0.5, 0, 0.9, 0.5)" }
    );
  }
}

/** The ways into a project there are to choose from, while one is not chosen. */
export const ENTRANCES = { walk: WALK_UP, sand: CLEAR_THE_SAND };
export type EntranceName = keyof typeof ENTRANCES;
export { SETTLE };
