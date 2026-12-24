/** The visitor asked their system for less movement. */
export const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
