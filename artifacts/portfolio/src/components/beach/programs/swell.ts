const WIDE = 1000;
const TALL = 100;

/**
 * The sea with the shape of a sound: as high at each point as the sound is loud there (`shape`, digits from 0 to 9), and
 * flat at both ends.
 */
export function swellPath(shape: string): string {
  const step = WIDE / (shape.length + 1);
  const points = [...`0${shape}0`].map((loud, i) => ({ x: i * step, y: TALL - (Number(loud) / 9) * (TALL - 4) }));
  // Through the middle of each two points, for the crests to be round.
  const curve = points
    .slice(1, -1)
    .map(({ x, y }, i) => `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + points[i + 2].x) / 2).toFixed(1)} ${((y + points[i + 2].y) / 2).toFixed(1)}`)
    .join("");
  return `M0 ${TALL}${curve}L${WIDE} ${TALL}Z`;
}
