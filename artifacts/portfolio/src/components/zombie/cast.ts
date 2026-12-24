import { BONES, OUTFITS, makeBody, type Grid, type Outfit, type PartName } from "./body";
import { meshOf } from "./mesh";

interface Comer {
  outfit: Outfit;
  parts: Record<PartName, { grid: Grid; faces: Uint8Array }>;
}

/** Who comes, in order. Making a body takes a phone a moment, so each can be made before it is needed. */
export function makeCast(order: number[]) {
  const kept = new Map<number, Comer>();
  function make(who: number): Comer {
    const outfit = OUTFITS[order[who % order.length]];
    const body = makeBody(outfit, 100 + who * 17);
    return { outfit, parts: Object.fromEntries(BONES.map(({ name }) => [name, { grid: body[name], faces: meshOf(body[name]) }])) as Comer["parts"] };
  }
  return {
    prepare(who: number) {
      if (!kept.has(who)) kept.set(who, make(who));
    },
    take(who: number): Comer {
      const comer = kept.get(who) ?? make(who);
      kept.delete(who);
      return comer;
    },
  };
}
export type Cast = ReturnType<typeof makeCast>;
