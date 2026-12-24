import { approach, ramp, type Standing } from "./camera";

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

export const SETTLE = "cubic-bezier(0.32, 0.9, 0.26, 1)";
const OPEN_MS = 1050;
const CLOSE_MS = 900;
const STEPS = 34;
/** How much of the way, next to the map, the board and the sign of the map are both there. */
const GIVES_WAY = 0.03;

/** The title and the search. On a phone they have no box around them (beach.css). */
const topOf = (map: HTMLElement) => {
  const top = map.querySelector(".world-top")!;
  return getComputedStyle(top).display === "contents" ? [...top.children] : [top];
};
const wordsOf = (view: HTMLElement) => view.querySelectorAll(".beach-text > *, .beach-screen > button, .beach-many");
const middle = ({ left, top, width, height }: DOMRect) => ({ x: left + width / 2, y: top + height / 2, width });
const nearScreen = ({ bottom, top }: DOMRect) => bottom > -window.innerHeight / 2 && top < window.innerHeight * 1.5;
const partOf = (sign: Element, part: string) => sign.querySelector<HTMLElement>(`.signpost-${part}`)!;

/**
 * Where the sand begins on the screen, on the map and in a project (`--shore-open` in beach.css). On a phone the ground
 * of the map has its own sand, and the one behind it, `asleep` where the CSS leaves it, may begin before or after.
 */
function shoreOf({ root, map, read }: Places) {
  const lengthOf = (name: string) => parseFloat(getComputedStyle(root).getPropertyValue(name));
  const ground = map.querySelector(".world-ground")!.getBoundingClientRect().top;
  return {
    from: ground,
    asleep: lengthOf("--shore-map") || ground,
    to: window.innerHeight - lengthOf("--sand") + 6 - Math.min(read, window.innerHeight),
  };
}

/** The sand and the sea with it, and the light over the horizon. Seen from above and read halfway, the map is sand up to the top of the screen. */
function moveShore({ root, map, move }: Places, { from, asleep }: { from: number; asleep: number }, steps: { way: number; shore: number }[], options: KeyframeAnimationOptions) {
  // From where it sleeps to the ground of the map, and along with it from there on.
  const tops = steps.map(({ way, shore }) => Math.max(0, shore) + (asleep - Math.max(0, from)) * (1 - ramp(way, 0, 0.15)));
  move(root.querySelector(".world-sand"), tops.map((top) => ({ transform: `translateY(${top}px)` })), options);
  move(root.querySelector(".beach-sea"), tops.map((top) => ({ transform: `translateY(calc(${top}px - var(--sea)))` })), options);
  move(root.querySelector(".beach-glow"), tops.map((top) => ({ transform: `translateY(calc(${top}px - var(--sea) + 10px - 100svh))` })), options);
  // On a phone the map has its own sand, which goes along with the page.
  const ground = map.querySelector(".world-ground");
  if (ground && getComputedStyle(ground, "::before").content !== "none") {
    move(ground, steps.map(({ shore }) => ({ transform: `translateY(${shore - from}px)` })), { ...options, pseudoElement: "::before" });
  }
}

/** What the project has to say arrives once the sign is there, or goes before it leaves. None of it takes the place of anything. */
function words({ view, move }: Places, arriving: boolean, delay = 0) {
  wordsOf(view).forEach((element, i) =>
    move(
      element,
      arriving ? [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }] : [{ opacity: 1 }, { opacity: 0 }],
      arriving ? { duration: 360, delay: delay + i * 35 } : { duration: 170 }
    )
  );
  if (!arriving) move(view.querySelector(".beach-ground"), [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
}

/** What lies beside the board comes up from under the sand, and the kite down from the sky. */
function beside({ view, move }: Places, arriving: boolean, options: KeyframeAnimationOptions) {
  const decor = view.querySelector(".beach-show > .beach-decor");
  const box = decor?.getBoundingClientRect();
  if (!box?.height) return;
  const away = { transform: `translateY(${box.top + box.height / 2 < window.innerHeight / 2 ? -box.bottom : window.innerHeight - box.top}px)` };
  move(decor, arriving ? [away, { transform: "none" }] : [{ transform: "none" }, away], options);
}

/** Without a sign to go by: one place gives way to the other. */
function fade(places: Places, opening: boolean) {
  const { map, view, move } = places;
  const [gone, there] = [{ opacity: 0 }, { opacity: 1 }];
  const options = { duration: 420 };
  move(view.querySelector(".beach-gallery"), opening ? [gone, there] : [there, gone], options);
  [map.querySelector(".world-signs"), map.querySelector(".world-things"), ...topOf(map)].forEach((part) => move(part, opening ? [there, gone] : [gone, there], options));
  words(places, opening, 120);
  beside(places, opening, options);
  const shore = shoreOf(places);
  const ends = [{ way: 0, shore: shore.from }, { way: 1, shore: shore.to }];
  moveShore(places, shore, opening ? ends : ends.reverse(), { duration: 520 });
}

/**
 * The camera goes up to the sign in one take, and back by the same way. From the first picture to the last
 * the sign is the project's own board, which begins as large as the one on the map and over it.
 */
function takeTo(places: Places, opening: boolean) {
  const { map, view, move } = places;
  const sign = places.sign!;
  const board = view.querySelector<HTMLElement>(".beach-gallery")!;
  const play = <T,>(frames: T[]) => (opening ? frames : [...frames].reverse());
  const options = { duration: opening ? OPEN_MS : CLOSE_MS, easing: "linear" };
  // It leaves from where it is, raised by the mouse on it, and lands on the sand, to rise after that if it has to.
  if (!opening) sign.dataset.open = "";

  const legsOf = (post: HTMLElement) => parseFloat(getComputedStyle(partOf(post, "body"), "::before").bottom) * -1;
  const [small, large] = [partOf(sign, "frame"), partOf(board, "frame")].map((frame) => middle(frame.getBoundingClientRect()));
  const [smallEnd, largeEnd] = [sign, board].map((post) => partOf(post, "body").getBoundingClientRect().bottom);
  const zoom = large.width / small.width;
  const foot = { from: smallEnd + legsOf(sign), to: largeEnd + legsOf(board) };
  const shore = shoreOf(places);
  const { moments, see } = approach({ frame: { from: small, to: large }, foot, shore, screen: { width: window.innerWidth, height: window.innerHeight } }, STEPS, !opening);

  const [starSmall, starLarge] = [sign, board].map((post) => post.querySelector(".signpost-star")?.getBoundingClientRect().width ?? 0);

  // ── The board. Everything is measured by now: from here on it is where the way begins.
  const box = middle(board.getBoundingClientRect());
  const plank = { small: partOf(sign, "plank"), large: partOf(board, "plank") };
  const tall = { from: plank.small.offsetHeight * zoom, to: plank.large.offsetHeight };
  const shares = moments.map(({ near }) => near / zoom);
  move(
    board,
    play(moments.map(({ x, y }, i) => ({ translate: `${x - box.x - (large.x - box.x) * shares[i]}px ${y - box.y - (large.y - box.y) * shares[i]}px`, scale: `${shares[i]}` }))),
    options
  );
  const legs = play(moments.map(({ y, foot }, i) => ({ bottom: `${largeEnd - large.y - (foot - y) / shares[i]}px` })));
  ["::before", "::after"].forEach((pseudoElement) => move(partOf(board, "body"), legs, { ...options, pseudoElement }));
  // Next to the map, the sign of the map is already under the board, and takes its place little by little.
  move(board, play(moments.map(({ way }) => ({ opacity: ramp(way, 0, GIVES_WAY) }))), options);
  move(partOf(sign, "body"), play(moments.map(({ way }) => ({ opacity: way < GIVES_WAY * 2 ? 1 : 0 }))), options);
  // The plank of the map is as tall as what is written on it; the one of the project, as what it has there.
  const height = moments.map(({ way }) => tall.from + (tall.to - tall.from) * way);
  move(plank.large, play(height.map((px) => ({ height: `${px}px`, marginBottom: `${tall.to - px}px` }))), options);
  const was = copyOf(sign, plank.small, zoom);
  move(plank.large.firstElementChild, play(moments.map(({ way }) => ({ opacity: ramp(way, 0.55, 0.9) }))), options);
  plank.large.append(was);
  move(was, play(moments.map(({ way }) => ({ opacity: 1 - ramp(way, 0.35, 0.65) }))), options);
  if (starLarge) {
    const grown = (starSmall * zoom) / starLarge;
    move(board.querySelector(".signpost-star"), play(moments.map(({ way }) => ({ scale: `${grown + (1 - grown) * way}` }))), options);
  }

  // ── Everything else on the sand
  sign.dataset.open = "";
  const things = [...map.querySelectorAll<HTMLElement>(".world-signs > *:not([data-out]), .world-things > *")].flatMap((element) => {
    const at = element.getBoundingClientRect();
    if (!at.width || !nearScreen(at)) return [];
    const legs = element.matches(".sign") ? legsOf(element) : 0;
    // A ridge goes from one side of the beach to the other, and only comes nearer or goes farther.
    const isRidge = element.matches(".world-dune");
    const standing: Standing = isRidge
      ? { x: small.x, foot: at.top, width: 0, height: 0 }
      : { x: at.left + at.width / 2, foot: element === sign ? foot.from : at.bottom + legs, width: at.width, height: at.height + legs };
    return [{ element, isRidge, standing, lift: at.height / 2 + legs }];
  });
  const seen = see(things.filter(({ element }) => element !== sign).map(({ standing }) => standing));
  for (const { element, isRidge, standing, lift } of things) {
    const pictures = element === sign ? moments.map(({ x, foot, near }) => ({ x: x + (standing.x - small.x) * near, foot, scale: near, clear: 1 })) : seen.shift()!;
    move(
      element,
      play(
        pictures.map(({ x, foot, scale, clear }) => ({
          translate: isRidge ? `0 ${foot - standing.foot}px` : `${x - standing.x}px ${foot - standing.foot + lift * (1 - scale)}px`,
          scale: isRidge ? "1" : `${scale}`,
          opacity: clear,
        }))
      ),
      options
    );
  }
  move(map.querySelector(".world-gull"), play(moments.map(({ way }) => ({ visibility: way > 0 ? "hidden" : "visible" }))), options);
  moveShore(places, shore, play(moments), options);

  // The title and the search leave by the top.
  const top = topOf(map);
  const end = Math.max(...top.map((element) => element.getBoundingClientRect().bottom)) + 12;
  top.forEach((element) => move(element, play(moments.map(({ way }) => ({ transform: `translateY(${-end * ramp(way, 0, 0.6)}px)`, opacity: 1 - ramp(way, 0.05, 0.3) }))), options));
}

/** What is written on the sign of the map, to begin on the board just as it is there. */
function copyOf(sign: HTMLElement, plank: HTMLElement, zoom: number) {
  const was = document.createElement("div");
  was.dataset.was = "";
  was.setAttribute("aria-hidden", "true");
  Object.assign(was.style, { width: `${sign.offsetWidth}px`, zoom: "1", scale: String(zoom) });
  const copy = plank.cloneNode(true) as HTMLElement;
  was.append(copy);
  return was;
}

export function open(places: Places) {
  if (!places.sign) return fade(places, true);
  takeTo(places, true);
  words(places, true, OPEN_MS * 0.78);
  beside(places, true, { duration: 520, delay: OPEN_MS * 0.55 });
}

export function close(places: Places) {
  if (!places.sign) return fade(places, false);
  takeTo(places, false);
  words(places, false);
  beside(places, false, { duration: 380, easing: "cubic-bezier(0.5, 0, 0.8, 0.5)" });
}
