import { makeCast } from "./cast";
import { makeRenderer } from "./renderer";
import { STAGES, type StageName } from "./stages";
import type { WeaponName } from "./weapon";
import { makeWorld } from "./world";

const picture = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const image = new Image();
    image.onload = () => image.decode().then(() => done(image), fail);
    image.onerror = fail;
    image.src = src;
  });

const breath = () => new Promise((done) => setTimeout(done));

interface Options {
  /** Less motion was asked for: nothing moves by itself, and a blow shows only how it ends. */
  still: boolean;
  /** The first picture is on the canvas. */
  onReady(): void;
  onHit?(hits: number): void;
}

/** Plays one of the stages on a canvas. It rests while the canvas is out of sight. `null` when the browser cannot draw it. */
export async function play(canvas: HTMLCanvasElement, name: StageName, { still, onReady, onHit }: Options) {
  const stage = STAGES[name];
  const renderer = makeRenderer(canvas);
  if (!renderer) return null;
  const [street, lit] = await Promise.all([picture(stage.picture), "lit" in stage ? picture(stage.lit) : null]);
  renderer.picture(0, street);
  if (lit) renderer.picture(1, lit);
  // One body at a time, so that the page answers in between.
  const cast = makeCast(stage.cast);
  for (let who = 0; who < stage.slots.length; who++) {
    await breath();
    cast.prepare(who);
  }
  await breath();
  const world = makeWorld(stage, renderer, 7, cast);

  let last = 0;
  let frame = 0;
  let isSeen = true;
  let isOver = false;
  let busyUntil = 0;
  let ready = 0;
  let hits = 0;

  function fit() {
    const { width, height } = canvas.getBoundingClientRect();
    // A strip this small is sharp enough at one and a half, and a big one would only make the fan spin.
    const dense = Math.min(window.devicePixelRatio || 1, width > 900 ? 1.5 : 2);
    const [w, h] = [Math.max(2, Math.round(width * dense)), Math.max(2, Math.round(height * dense))];
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }
  function draw() {
    const { shot, things, flying, count, field, blood } = world.frame(canvas.width, canvas.height);
    if (blood) renderer!.blood(blood);
    renderer!.draw(shot, things, flying, count, field);
    if (world.hits !== hits) onHit?.((hits = world.hits));
  }
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    // With nothing going on, thirty frames a second are enough, and it makes who comes next.
    if (now > busyUntil && !world.isBusy) {
      if (last && now - last < 30) return;
      if (now > ready) {
        ready = now + 1000;
        world.prepare();
      }
    }
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0.016;
    last = now;
    world.step(dt);
    draw();
  };
  const run = () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (!still && !isOver && isSeen && !document.hidden) frame = requestAnimationFrame(loop);
  };
  /** With less motion: the time after a blow goes by unseen. */
  const jump = (seconds: number) => {
    for (let t = 0; t < seconds; t += 1 / 60) world.step(1 / 60);
    draw();
  };

  const sizes = new ResizeObserver(() => {
    fit();
    draw();
  });
  const sight = new IntersectionObserver(([entry]) => {
    isSeen = entry.isIntersecting;
    run();
  });
  fit();
  draw();
  onReady();
  sizes.observe(canvas);
  sight.observe(canvas);
  document.addEventListener("visibilitychange", run);
  run();

  const busy = (seconds: number) => (busyUntil = performance.now() + seconds * 1000);
  return {
    point(at: [number, number] | null) {
      world.point(at);
      busy(1.5);
    },
    strike(at: [number, number] | null) {
      world.strike(at);
      busy(4);
      if (still) jump(2.4);
    },
    take(weapon: WeaponName) {
      world.take(weapon);
      if (still) draw();
    },
    stop() {
      isOver = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      sight.disconnect();
      document.removeEventListener("visibilitychange", run);
      renderer.lose();
    },
  };
}
export type Play = NonNullable<Awaited<ReturnType<typeof play>>>;
