const FUR = "#9a6440";
const FUR_DARK = "#6b4430";
const INK = "#3d141b";
const LINE = { fill: "none", strokeLinecap: "round" } as const;

/** The beaver of heartopia.guide, who takes the billboard down there, a flower at a time. It is ours and lives in no game. */
export function Beaver({ isGlad }: { isGlad: boolean }) {
  return (
    <svg viewBox="-14 -34 198 184" className="town-beaver" data-glad={isGlad || undefined} focusable="false">
      <g className="town-beaver-body">
        {isGlad && (
          <>
            <path d="M46 112Q12 98 6 66M126 112Q160 98 166 66" {...LINE} stroke={FUR} strokeWidth="19" />
            <circle cx="6" cy="62" r="12" fill={FUR_DARK} />
            <circle cx="166" cy="62" r="12" fill={FUR_DARK} />
          </>
        )}
        <path d="M86 84Q130 84 134 134 136 178 86 178 36 178 38 134 42 84 86 84Z" fill={FUR} />
        <path d="M58 108H114V178H58Z" fill="#3f7fb5" />
        <path d="M38 134Q86 144 134 134V178H38Z" fill="#3f7fb5" />
        <path d="M61 110 52 92M111 110 120 92" {...LINE} stroke="#3f7fb5" strokeWidth="9" />
        <circle cx="64" cy="113" r="4.5" fill="#ffbf3c" />
        <circle cx="108" cy="113" r="4.5" fill="#ffbf3c" />
        <circle cx="46" cy="40" r="12" fill={FUR} />
        <circle cx="122" cy="40" r="12" fill={FUR} />
        <circle cx="122" cy="41" r="6.5" fill="#d99078" />
        <circle cx="46" cy="41" r="6.5" fill="#d99078" />
        <path d="M84 22Q128 22 130 64 130 100 84 100 38 100 38 64 40 22 84 22Z" fill={FUR} />
        <path d="M75 66Q104 64 108 82 108 98 76 98 46 98 46 82 48 66 75 66Z" fill="#e6c094" />
        {isGlad && <path d="M60 86Q76 108 92 86Z" fill="#8c1f24" />}
        <path d="M66 86h10v11a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3zM76 86h10v11a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z" fill="#fff" stroke="#d9b48c" strokeWidth="1.5" />
        <path d="M58 82Q66 90 76 86 86 90 94 82" {...LINE} stroke={INK} strokeWidth="3" />
        <ellipse cx="75" cy="71" rx="11" ry="8" fill={INK} />
        <ellipse cx="72" cy="68.5" rx="3.5" ry="2" fill="#fff" opacity="0.7" />
        <path d="M47 74h.01M114 74h.01" stroke="#ee8a72" strokeWidth="14" strokeLinecap="round" opacity="0.6" />
        {isGlad ? (
          <path d="M48 60Q56 50 64 60M91 60Q99 50 107 60" {...LINE} stroke={INK} strokeWidth="4.5" />
        ) : (
          <g className="town-beaver-eyes">
            <path d="M56 58h.01M99 58h.01" stroke={INK} strokeWidth="14" strokeLinecap="round" />
            <path d="M53.5 55.5h.01M96.5 55.5h.01" stroke="#fff" strokeWidth="5.2" strokeLinecap="round" />
          </g>
        )}
        {/* A hard hat, because of the lamps of the billboard. */}
        <path d="M44 40Q46-2 84-2 124-2 126 40Z" fill="#ffbf3c" />
        <path d="M74-1Q84-8 96-1L98 34H72Z" fill="#ffd97a" />
        <path d="M32 40Q84 24 138 40 140 48 130 47 84 34 40 47 30 48 32 40Z" fill="#e89a1c" />
      </g>
      {!isGlad && (
        <>
          <path d="M46 112Q30 122 34 138M126 112Q142 122 138 138" {...LINE} stroke={FUR} strokeWidth="19" />
          <path d="M34 141h.01M138 141h.01" stroke={FUR_DARK} strokeWidth="23" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
