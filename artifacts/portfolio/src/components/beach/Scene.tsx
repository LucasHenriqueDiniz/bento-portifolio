/**
 * What is behind everything on the beach: the sky, in the color `--sky-a` and `--sky-b` give it, with
 * the sun or, in the dark theme, the moon, and the sea. What has `data-drift` slides by that fraction
 * of the walk (useBeachWalk.ts); `data-every` is the width after which its drawing repeats.
 */
export function Scene() {
  return (
    <div className="beach-scene" aria-hidden="true">
      <div className="beach-stars" />
      <div className="beach-sun" />
      <div className="beach-moon" />
      {["one", "two", "three"].map((name, i) => (
        <svg key={name} viewBox="0 0 200 76" className={`beach-cloud beach-cloud-${name}`} data-drift={[0.05, 0.08, 0.06][i]}>
          <path d="M34 76a30 30 0 0 1-2-60 24 24 0 0 1 20 6 42 42 0 0 1 74-8 28 28 0 0 1 40 18 23 23 0 0 1 2 44z" />
        </svg>
      ))}
      <div className="beach-sea">
        <div className="beach-wave beach-wave-far" data-drift="0.2" data-every="240" />
        <div className="beach-wave beach-wave-near" data-drift="0.4" data-every="240" />
      </div>
    </div>
  );
}
