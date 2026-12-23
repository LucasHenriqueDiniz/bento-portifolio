import type { ReactNode } from "react";

interface FlipProps {
  turned: boolean;
  front: ReactNode;
  back: ReactNode;
  className?: string;
}

/**
 * Two sides of one thing, turning over. Each side brings its own frame, corners and background: whatever
 * stayed on this box would stand still while they turn. The side out of sight is out of reach as well.
 */
export function Flip({ turned, front, back, className = "" }: FlipProps) {
  return (
    <div className={`flip ${className}`} data-turned={turned}>
      <div className="flip-body">
        <div className="flip-side" inert={turned}>{front}</div>
        <div className="flip-side flip-back" inert={!turned}>{back}</div>
      </div>
    </div>
  );
}
