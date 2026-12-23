import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { PresenceContext } from "framer-motion";

const ServerHtmlContext = createContext(false);

// What framer-motion reads to know if an element starts where its entrance ends. It is always there,
// even with nothing to say: framer-motion does not support it coming and going around an element.
const ENTRANCES = { id: "first-page", isPresent: true, register: () => () => {} };
const NO_ENTRANCES = { ...ENTRANCES, initial: false as const };

/**
 * The page a visit opens on is already on the screen when React starts, in the HTML the server sent
 * (scripts/prerender.mjs). Without this its entrance would play on top of that: what the visitor is
 * reading would vanish and fade in again. It holds until that page is mounted, so everything that
 * comes later moves as usual.
 */
export function FirstPage({ fromServer, children }: { fromServer: boolean; children: ReactNode }) {
  const [holding, setHolding] = useState(fromServer);
  useEffect(() => setHolding(false), []);

  return (
    <ServerHtmlContext.Provider value={holding}>
      <PresenceContext.Provider value={holding ? NO_ENTRANCES : ENTRANCES}>{children}</PresenceContext.Provider>
    </ServerHtmlContext.Provider>
  );
}

/** True while mounting the page the server sent: what is mounting is on the screen already. */
export const useIsOnScreenAlready = () => useContext(ServerHtmlContext);
