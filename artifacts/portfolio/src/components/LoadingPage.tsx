import { Crab } from "@/components/crab/Crab";
import { hasDefaultTitle } from "@/lib/defaultSeoTags";

/** What shows while the code of the next page loads: the crab, walking, once it takes long enough to notice. */
export function LoadingPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas">
      {/* On the first page the title the server sent is still there, and it is the right one. After
          that, the page being left took its title with it, and the tab would show the address. */}
      {!hasDefaultTitle() && <title>Lucas Diniz</title>}
      <Crab walking className="crab-late w-28" />
    </div>
  );
}
