import { useMemo } from "react";
import { generate } from "lean-qr";

/** The picture of a code, for a phone to read off a larger screen. Each row is drawn in runs of dark squares. */
export function Qr({ code, label }: { code: string; label: string }) {
  const { size, path } = useMemo(() => {
    const qr = generate(code);
    let path = "";
    for (let y = 0; y < qr.size; y++) {
      for (let x = 0; x < qr.size; x++) {
        if (!qr.get(x, y)) continue;
        const from = x;
        while (qr.get(x + 1, y)) x++;
        path += `M${from} ${y}h${x - from + 1}v1h-${x - from + 1}z`;
      }
    }
    return { size: qr.size, path };
  }, [code]);
  return (
    <svg viewBox={`-3 -3 ${size + 6} ${size + 6}`} role="img" aria-label={label} shapeRendering="crispEdges" className="ways-qr">
      <path d={path} />
    </svg>
  );
}
