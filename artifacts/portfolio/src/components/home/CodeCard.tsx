import { Card } from "@/components/Card";
import { GitHubPanel, type GitHubPanelProps } from "./GitHubCard";
import { ProjectsPanel } from "./ProjectsCard";

/** What he builds in one card: the projects, and beside them the work on them day by day. */
export function CodeCard(props: GitHubPanelProps) {
  return (
    <Card className="h-full border border-base bg-panel" glowColor="var(--accent-glow)">
      <div className="grid h-full grid-rows-2 sm:grid-cols-2 sm:grid-rows-1">
        <ProjectsPanel />
        {/* Its own box to measure: the card is twice as tall as this on a phone. */}
        <div className="home-part">
          <GitHubPanel {...props} />
        </div>
      </div>
    </Card>
  );
}
