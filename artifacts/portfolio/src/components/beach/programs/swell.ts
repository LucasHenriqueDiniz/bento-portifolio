const WIDE = 1000;
const TALL = 100;

/** The sea with the shape of a sound: as high at each point as the sound is loud there (`shape`, digits from 0 to 9). */
export function swellPath(shape: string): string {
  const step = WIDE / shape.length;
  const points = [...shape].map((loud, i) => ({ x: (i + 0.5) * step, y: TALL - (Number(loud) / 9) * (TALL - 4) }));
  // Through the middle of each two points, for the crests to be round.
  const curve = points
    .slice(1)
    .map(({ x, y }, i) => `Q${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)} ${((points[i].x + x) / 2).toFixed(1)} ${((points[i].y + y) / 2).toFixed(1)}`)
    .join("");
  const last = points[points.length - 1];
  return `M0 ${TALL}L0 ${points[0].y.toFixed(1)}${curve}L${last.x.toFixed(1)} ${last.y.toFixed(1)}L${WIDE} ${TALL}Z`;
}
