/**
 * What is behind everything on the beach: the sky, in the color `--sky-a` gives it, with the sun or, in
 * the dark theme, the moon, and the sea with a boat far away. All of it is decoration.
 */
export function Scene() {
  return (
    <div className="beach-scene" aria-hidden="true">
      <div className="beach-stars" />
      <div className="beach-sun" />
      <div className="beach-moon" />
      <div className="beach-clouds">
        {["one", "two", "three"].map((name) => (
          <svg key={name} viewBox="0 0 200 76" className={`beach-cloud beach-cloud-${name}`}>
            <path d="M34 76a30 30 0 0 1-2-60 24 24 0 0 1 20 6 42 42 0 0 1 74-8 28 28 0 0 1 40 18 23 23 0 0 1 2 44z" />
          </svg>
        ))}
      </div>
      {["near", "far"].map((name) => (
        <svg key={name} viewBox="-24 -14 48 24" className={`beach-gull beach-gull-${name}`}>
          <path className="beach-wing" d="M0 2C-6 -7 -14 -9 -23 -4" />
          <path className="beach-wing beach-wing-other" d="M0 2C6 -7 14 -9 23 -4" />
        </svg>
      ))}
      <div className="beach-sea">
        <svg viewBox="0 0 60 56" className="beach-sail">
          <path d="M29 2v38h3V2z" fill="#8a5a34" />
          <path d="M34 6c10 9 15 20 16 31H34z" fill="#fffaf0" />
          <path d="M27 11C19 19 14 28 12 37h15z" fill="#ff6542" />
          <path d="M5 42h50c-2 8-7 12-13 12H18c-6 0-11-4-13-12z" fill="#8a5a34" />
        </svg>
        <div className="beach-wave beach-wave-far" />
        <div className="beach-wave beach-wave-near" />
      </div>
    </div>
  );
}
