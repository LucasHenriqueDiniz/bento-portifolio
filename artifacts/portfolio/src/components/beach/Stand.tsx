import type { ReactNode } from "react";

/** What the crab serves. */
export function Coconut() {
  return (
    <svg viewBox="0 0 60 78" className="stand-coconut" focusable="false">
      <path d="M36 34L48 4" stroke="#ff6542" strokeWidth="5" strokeLinecap="round" />
      <path d="M4 40c0 22 11 36 26 36s26-14 26-36z" fill="#3a9b62" />
      <ellipse cx="30" cy="40" rx="26" ry="9" fill="#fffaf0" />
      <ellipse cx="30" cy="41" rx="17" ry="5" fill="#cfe9ee" />
    </svg>
  );
}

/** A stand: the awning and what is over it, who is behind the counter, and what is on it. */
export function Stand({ over, behind, children }: { over?: ReactNode; behind: ReactNode; children: ReactNode }) {
  return (
    <div className="stand">
      {over && (
        <div className="stand-over" aria-hidden="true">
          {over}
        </div>
      )}
      <div className="stand-awning" aria-hidden="true" />
      <div className="stand-window" aria-hidden="true">
        {behind}
      </div>
      <div className="stand-counter">{children}</div>
    </div>
  );
}
