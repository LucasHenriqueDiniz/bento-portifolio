import { hasDefaultTitle } from "@/lib/defaultSeoTags";

/** The blank page that shows while the code of the next one loads. */
export function LoadingPage() {
  return (
    <div className="min-h-screen">
      {/* On the first page the title the server sent is still there, and it is the right one. After
          that, the page being left took its title with it, and the tab would show the address. */}
      {!hasDefaultTitle() && <title>Lucas Diniz</title>}
    </div>
  );
}
