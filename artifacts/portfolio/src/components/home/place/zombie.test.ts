import { describe, expect, it } from "vitest";
import { PARTS, nearest, newZombie, strike, type PartName, type Zombie } from "./zombie";

const middleOf = (zombie: Zombie, name: PartName) => {
  const { voxels } = zombie.parts[name];
  return voxels[Math.floor(voxels.length / 2)];
};

describe("the zombie", () => {
  it("is whole until the first blow", () => {
    const zombie = newZombie();
    expect(PARTS.every((name) => zombie.parts[name].voxels.length > 0 && zombie.parts[name].voxels.every((voxel) => voxel.hurt === 0))).toBe(true);
  });

  it("opens where it is hit, and only there", () => {
    const { zombie, chips } = strike(newZombie(), "torso", middleOf(newZombie(), "torso"));
    expect(chips.length).toBeGreaterThan(3);
    expect(zombie.parts.torso.voxels.some((voxel) => voxel.hurt > 0)).toBe(true);
    expect(zombie.parts.head.voxels.every((voxel) => voxel.hurt === 0)).toBe(true);
  });

  it("walks on without an arm, and falls without the head", () => {
    let zombie = newZombie();
    for (let i = 0; i < 2; i++) zombie = strike(zombie, "armLeft", middleOf(zombie, "armLeft")).zombie;
    expect(zombie.parts.armLeft.off).toBe(true);
    expect(zombie.down).toBe(false);
    for (let i = 0; i < 3; i++) zombie = strike(zombie, "head", middleOf(zombie, "head")).zombie;
    expect(zombie.down).toBe(true);
  });

  it("loses nothing more once it is down", () => {
    const down = { ...newZombie(), down: true };
    expect(strike(down, "torso", middleOf(down, "torso"))).toEqual({ zombie: down, chips: [] });
  });

  it("finds the voxel under a point", () => {
    const { voxel, far } = nearest(newZombie().parts.head, 6.5, 3.5);
    expect([voxel.x, voxel.y]).toEqual([6, 3]);
    expect(far).toBe(0);
  });
});
