import { useEffect, useState, type HTMLAttributes, type ReactNode } from "react";
import { useIsOnScreenAlready } from "@/components/FirstPage";
import type { Project } from "@/constants";
import { Decor } from "./Decor";
import { leanOf } from "./shelf";
import { thumbOf } from "./Sign";

interface BoardProps {
  project: Project;
  /** What is in the frame, over the sign's small copy, for the board not to be blank until it arrives. */
  screen: ReactNode;
  screenProps?: HTMLAttributes<HTMLDivElement>;
  /** The screen has a picture as light as the sign's small copy: a visit that opens here shows it alone. */
  isScreenLight?: boolean;
  /** What is on the plank under it, in one element: on the way from the map it takes the place of the name (entrances.ts). */
  plank: ReactNode;
}

/** The sign of a project as it stands on the project's page. */
export function Board({ project, screen, screenProps, isScreenLight = false, plank }: BoardProps) {
  const isOnScreen = useIsOnScreenAlready();
  const [isAlone] = useState(isOnScreen && isScreenLight);
  const thumb = project.image && thumbOf(project);

  // The sign on the map shows the copy, and the way back there has no time to wait for it.
  useEffect(() => {
    if (isAlone && thumb) new Image().src = thumb;
  }, [isAlone, thumb]);

  return (
    <div className="beach-gallery signpost" style={{ ["--lean" as string]: leanOf(project) }}>
      <div className="signpost-body">
        <div className="signpost-frame">
          <div
            {...screenProps}
            className={`signpost-picture beach-screen ${screenProps?.className ?? ""}`}
            style={thumb && !isAlone ? { backgroundImage: `url(${thumb})` } : undefined}
          >
            {screen}
          </div>
        </div>
        <div className="signpost-plank beach-plank">{plank}</div>
        {project.featured && <Decor kind="starfish" colors={["#ff6542", "#ffd9c2"]} className="signpost-star" />}
      </div>
    </div>
  );
}
