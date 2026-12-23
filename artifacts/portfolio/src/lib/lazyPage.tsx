import { lazy, useState, type ComponentType } from "react";

export interface LazyPage {
  (): React.JSX.Element;
  /** Brings the page's code before it renders, so that it renders at once, with no loading page. */
  preload: () => Promise<void>;
}

/** A page whose code is a file of its own, loaded when the page opens or by `preload`. */
export function lazyPage(load: () => Promise<{ default: ComponentType }>): LazyPage {
  const Lazy = lazy(load);
  let Loaded: ComponentType | undefined;

  const Page = () => {
    // Kept for as long as the page is open: swapping one for the other would mount it again.
    const [Content] = useState<ComponentType>(() => Loaded ?? Lazy);
    return <Content />;
  };
  Page.preload = async () => {
    Loaded = (await load()).default;
  };
  return Page;
}
