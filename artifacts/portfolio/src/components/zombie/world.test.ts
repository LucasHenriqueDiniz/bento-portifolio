import { describe, expect, it } from "vitest";
import { BONES, BRAIN, EMPTY, OUTFITS, makeBody, type Grid, type PartName } from "./body";
import type { Mesh } from "./renderer";
import { STAGES, type StageName } from "./stages";
import { WEAPONS } from "./weapon";
import { makeWorld } from "./world";

const solid = (grid: Grid, wanted?: number) => grid.kind.reduce((sum, kind) => sum + Number(wanted === undefined ? kind !== EMPTY : kind === wanted), 0);

/** Counts the shapes that are kept, as the graphics card would. */
function shelf() {
  const kept = new Set<Mesh>();
  return {
    kept,
    mesh() {
      const mesh = { count: 0 } as Mesh;
      kept.add(mesh);
      return mesh;
    },
    fill(mesh: Mesh, data: Uint8Array) {
      if (!kept.has(mesh)) throw new Error("filled a shape that was dropped");
      mesh.count = data.length;
    },
    drop: (mesh: Mesh) => void kept.delete(mesh),
  };
}
const run = (world: ReturnType<typeof makeWorld>, seconds: number) => {
  for (let i = 0; i < seconds * 60; i++) {
    world.step(1 / 60);
    if (i % 6 === 0) world.frame(1280, 472);
  }
  world.frame(1280, 472);
};
/** Where a part of who stands nearest is on the card, by trying the points of the card. */
function find(stage: StageName, wanted: PartName): [number, number] {
  const world = makeWorld(STAGES[stage], shelf());
  world.frame(1280, 472);
  for (let y = 0.05; y < 1; y += 0.05)
    for (let x = 0.4; x < 1; x += 0.02) {
      const target = world.under([x, y]);
      if (target?.name === wanted && target.zombie.slot === 0) return [x, y];
    }
  throw new Error(`no ${wanted} in ${stage}`);
}

describe("a body", () => {
  it.each(OUTFITS.map((outfit, i) => [i, outfit] as const))("%i has every part, with bone inside and a brain in the head", (_, outfit) => {
    const body = makeBody(outfit, 3);
    for (const { name } of BONES) expect(solid(body[name])).toBeGreaterThan(20);
    expect(solid(body.head, BRAIN)).toBeGreaterThan(100);
  });
});

describe.each(Object.keys(STAGES) as StageName[])("the zombies of the stage %s", (name) => {
  it("stand on the ground, in front of who looks", () => {
    const { state } = makeWorld(STAGES[name], shelf());
    expect(state.zombies).toHaveLength(STAGES[name].slots.length);
    for (const { nodes } of state.zombies) {
      expect(Math.min(nodes.footL.at[1], nodes.footR.at[1])).toBeGreaterThan(0);
      expect(Math.min(nodes.footL.at[1], nodes.footR.at[1])).toBeLessThan(0.25);
    }
  });

  it("lose voxels where they are hit, and only for a blow that lands", () => {
    const at = find(name, "chest");
    const world = makeWorld(STAGES[name], shelf());
    world.frame(1280, 472);
    const before = solid(world.state.zombies[0].nodes.chest.grid) + solid(world.state.zombies[0].nodes.belly.grid);
    world.strike(at);
    run(world, 0.1);
    expect(world.hits).toBe(0);
    run(world, 0.6);
    expect(world.hits).toBe(1);
    expect(solid(world.state.zombies[0].nodes.chest.grid) + solid(world.state.zombies[0].nodes.belly.grid)).toBeLessThan(before);
  });

  // Many seconds of the street, each of its frames done.
  it("fall after enough blows, and another takes the place", { timeout: 20_000 }, () => {
    const shapes = shelf();
    const world = makeWorld(STAGES[name], shapes);
    world.frame(1280, 472);
    const first = world.state.zombies.find(({ slot }) => slot === 0)!;
    const at = find(name, "head");
    for (let i = 0; i < 14 && !first.fall; i++) {
      world.strike(i % 2 ? null : at);
      run(world, 0.8);
    }
    expect(first.fall).not.toBeNull();
    run(world, 9);
    expect(world.state.zombies).not.toContain(first);
    expect(world.state.zombies.filter(({ fall }) => !fall).map(({ slot }) => slot).sort()).toEqual(STAGES[name].slots.map((_, i) => i));
    // What fell is not kept forever.
    expect(shapes.kept.size).toBeLessThanOrEqual((STAGES[name].slots.length + 2) * BONES.length + 1);
  });
});

it("counts only the blows someone asked for", () => {
  const world = makeWorld(STAGES.night, shelf());
  world.frame(1280, 472);
  run(world, STAGES.night.idle + 1.5);
  expect(world.state.bits.length).toBeGreaterThan(0);
  expect(world.hits).toBe(0);
});

it("falls the same way for the same seed", () => {
  const end = () => {
    const world = makeWorld(STAGES.day, shelf(), 5);
    world.frame(1280, 472);
    world.strike(null);
    run(world, 1);
    return world.state.bits.map(({ at }) => at);
  };
  expect(end()).toEqual(end());
});

it.each(Object.keys(WEAPONS) as (keyof typeof WEAPONS)[])("holds the %s", (name) => {
  const world = makeWorld(STAGES.night, shelf());
  world.take(name);
  expect(world.frame(1280, 472).things.filter(({ isHeld }) => isHeld)).toHaveLength(1);
});
