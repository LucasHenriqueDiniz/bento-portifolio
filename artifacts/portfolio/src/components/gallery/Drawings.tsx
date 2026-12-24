/** The easel the crab paints at, with the beach it has in front of it. */
export function Easel() {
  return (
    <svg viewBox="0 0 200 250" className="easel" focusable="false">
      <path d="M100 6v30M62 160L34 246M138 160l28 86M100 170v66" stroke="var(--wood)" strokeWidth="9" strokeLinecap="round" fill="none" />
      <rect x="14" y="28" width="172" height="134" rx="5" fill="#fffefb" />
      <path d="M24 38h152v114H24z" fill="#ffc07f" />
      <circle cx="122" cy="92" r="19" fill="#ff7a3d" />
      <path d="M24 92h152v26H24z" fill="#2f9fb0" />
      <path d="M103 98h38M109 105h26" stroke="#ffb35e" strokeWidth="3" strokeLinecap="round" />
      <path d="M24 114c30-9 62-6 92 1 24 5 42 4 60-1v38H24z" fill="#f6d9a2" />
      <path d="M56 133c0-9 9-14 18-14s18 5 18 14c0 4-6 6-18 6s-18-2-18-6z" fill="#ff6542" />
      <path d="M57 129c-7-1-11-6-10-12M91 129c7-1 11-6 10-12M68 121v-6M80 121v-6" stroke="#ff6542" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <path d="M8 160h184v9H8z" fill="var(--wood)" />
    </svg>
  );
}

/** The ice the Pingo stands on, with a wall of it behind for his black coat to stand out at any hour. */
export function IceFloe() {
  return (
    <svg viewBox="0 0 1000 420" preserveAspectRatio="none" className="floe-ice" aria-hidden="true" focusable="false">
      <path d="M40 300L96 128l74-44 62 30 96-92 118 62 60-40 122 78 88-60 92 84 66-22 86 176z" fill="var(--ice-back)" />
      <path d="M328 22l-40 116 60 60zM506 44l30 150 92-72zM716 62l-30 130 122-46z" fill="var(--ice-shade)" />
      <path d="M8 292h984l-26 66H40z" fill="var(--ice)" />
      <path d="M40 358h926l-52 40H112z" fill="var(--ice-under)" />
    </svg>
  );
}
