import { useRef, useState, type MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiDownload, FiExternalLink, FiGithub } from "react-icons/fi";
import type { Project } from "@/constants";
import { useIsOnScreenAlready } from "@/components/FirstPage";
import { projectDescriptionLines } from "@/lib/seo";
import { Decor } from "./Decor";
import { lookOf } from "./look";
import { leanOf } from "./shelf";
import { STATUS, thumbOf } from "./Sign";

/** Button text for a project's download link: the store's name when it is a store, "Download" otherwise. */
function storeLabel(storeUrl: string, isEn: boolean): string {
  if (new URL(storeUrl).hostname === "play.google.com") return isEn ? "Get it on Google Play" : "Baixar na Google Play";
  return isEn ? "Download" : "Baixar";
}

/** Button text for a project's live address: the address, so it is clear where it leads. */
function siteLabel(url: string, isEn: boolean): string {
  const { hostname } = new URL(url);
  if (hostname === "marketplace.visualstudio.com") return isEn ? "Get it on the VS Code Marketplace" : "Ver no VS Code Marketplace";
  return `${isEn ? "Visit" : "Visitar"} ${hostname}`;
}

const longestWord = (name: string) => Math.max(...name.split(/[\s-]+/).map((word) => word.length));

const SWIPE_PX = 48;

/** The pictures of a project, one at a time on its board. A swipe turns them. */
function Pictures({ project, isEn }: { project: Project; isEn: boolean }) {
  const [index, setIndex] = useState(0);
  const onScreen = useIsOnScreenAlready();
  const from = useRef<number | null>(null);
  const pictures = project.images?.length ? project.images : project.image ? [project.image] : [];
  const picture = pictures[index];
  const many = pictures.length > 1;
  const turn = (by: number) => setIndex((i) => (i + by + pictures.length) % pictures.length);

  return (
    <div className="beach-gallery signpost" style={{ ["--lean" as string]: leanOf(project) }}>
      <div className="signpost-body">
        <div className="signpost-frame">
          <div
            className="signpost-picture beach-screen"
            // The sign's small copy, for the board not to be blank until the picture arrives.
            style={project.image ? { backgroundImage: `url(${thumbOf(project)})` } : undefined}
            onTouchStart={many ? (event) => { event.stopPropagation(); from.current = event.touches[0].clientX; } : undefined}
            onTouchEnd={many ? (event) => {
              event.stopPropagation();
              const moved = event.changedTouches[0].clientX - (from.current ?? 0);
              if (Math.abs(moved) > SWIPE_PX) turn(moved < 0 ? 1 : -1);
            } : undefined}
          >
            <AnimatePresence initial={false}>
              {picture ? (
                <motion.img
                  key={picture}
                  src={picture}
                  alt={`${project.name} — ${index + 1}`}
                  draggable={false}
                  initial={onScreen ? false : { opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
                />
              ) : (
                <div className="beach-noimage beach-title" aria-hidden="true" style={{ background: lookOf(project).colors[0] }}>{project.name}</div>
              )}
            </AnimatePresence>
            {many && (
              <>
                <button type="button" onClick={() => turn(-1)} aria-label={isEn ? "Previous image" : "Imagem anterior"}>
                  <FiChevronLeft size={22} aria-hidden />
                </button>
                <button type="button" onClick={() => turn(1)} aria-label={isEn ? "Next image" : "Próxima imagem"}>
                  <FiChevronRight size={22} aria-hidden />
                </button>
                <span className="beach-many">
                  {String(index + 1).padStart(2, "0")} / {String(pictures.length).padStart(2, "0")}
                </span>
              </>
            )}
          </div>
        </div>
        <div className="signpost-plank beach-plank">
          {many ? (
            <div className="beach-thumbs">
              {pictures.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`${isEn ? "Show image" : "Mostrar imagem"} ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                >
                  <img src={img} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          ) : (
            <p>{[isEn ? project.typeEn : project.type, project.year].filter(Boolean).join(" · ")}</p>
          )}
        </div>
        {project.featured && <Decor kind="starfish" colors={["#ff6542", "#ffd9c2"]} className="signpost-star" />}
      </div>
    </div>
  );
}

interface ProjectViewProps {
  project: Project;
  isEn: boolean;
  previous: Project | null;
  next: Project | null;
  /** Goes to a project beside this one, or back to the map with "". */
  onGo: (id: string) => void;
}

/** One project, seen from the sand in front of its sign: what it is and looks like, and then what was done in it. */
export function ProjectView({ project, isEn, previous, next, onGo }: ProjectViewProps) {
  const look = lookOf(project);
  const status = project.status && STATUS[project.status];
  const start = useRef<{ x: number; y: number } | null>(null);

  // Still links, for a new tab and for whoever has no JavaScript.
  const go = (id: string) => (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onGo(id);
  };

  return (
    <article
      className="world-project"
      data-part={project.id}
      onTouchStart={(event) => (start.current = { x: event.touches[0].clientX, y: event.touches[0].clientY })}
      onTouchEnd={(event) => {
        if (!start.current) return;
        const x = event.changedTouches[0].clientX - start.current.x;
        const y = event.changedTouches[0].clientY - start.current.y;
        const beside = x < 0 ? next : previous;
        if (beside && Math.abs(x) > SWIPE_PX * 1.4 && Math.abs(x) > Math.abs(y) * 2) onGo(beside.id);
      }}
    >
      {/* ─── What it is, where it lives, and what it looks like ─── */}
      <div className="beach-show">
        <div className="beach-text">
          <a href="/projects" className="beach-back" onClick={go("")}>
            <FiArrowLeft size={17} aria-hidden />
            {isEn ? "Back to projects" : "Voltar aos projetos"}
          </a>
          <h1 tabIndex={-1} className="beach-title" style={{ ["--word" as string]: longestWord(project.name) }}>{project.name}</h1>
          <p className="beach-line">{isEn ? project.highlightEn : project.highlight}</p>
          {status && (
            <p className="beach-facts mt-3">
              <span className="beach-status" style={{ ["--status" as string]: status.color }}>
                {isEn ? status.en : status.pt}
              </span>
            </p>
          )}

          <div className="beach-actions">
            {project.url && (
              <a href={project.url} target="_blank" rel="noopener" className="beach-button">
                <FiExternalLink size={17} aria-hidden />
                {siteLabel(project.url, isEn)}
              </a>
            )}
            {project.storeUrl && (
              <a href={project.storeUrl} target="_blank" rel="noreferrer" className="beach-button">
                <FiDownload size={17} aria-hidden />
                {storeLabel(project.storeUrl, isEn)}
              </a>
            )}
            {project.repoUrl && (
              <a href={project.repoUrl} target="_blank" rel="noreferrer" className={`beach-button ${project.url || project.storeUrl ? "beach-button-quiet" : ""}`}>
                <FiGithub size={17} aria-hidden />
                {isEn ? "View Code" : "Ver Código"}
              </a>
            )}
          </div>
          {project.extraLinks && project.extraLinks.length > 0 && (
            <p className="beach-extra">
              {project.extraLinks.map((link) => (
                <a key={link.url} href={link.url}>
                  {isEn ? link.labelEn : link.label}
                </a>
              ))}
            </p>
          )}
        </div>

        <Pictures project={project} isEn={isEn} />
        <Decor kind={look.decor} colors={look.colors} className={`beach-beside-${look.decor}`} />
      </div>

      {/* ─── In the sand: what was done, and with what ─── */}
      <div className="beach-ground">
        <div className="beach-about">
          <section aria-labelledby={`about-${project.id}`}>
            <h2 id={`about-${project.id}`} className="beach-title">{isEn ? "About" : "Sobre"}</h2>
            <ul className="beach-list">
              {projectDescriptionLines(project, isEn ? "en" : "pt").map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
          <section aria-labelledby={`tech-${project.id}`}>
            <h2 id={`tech-${project.id}`} className="beach-title">{isEn ? "Tech Stack" : "Tecnologias"}</h2>
            <ul className="beach-chips">
              {project.techStack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className="beach-ways">
          {previous && (
            <a href={`/projects/${previous.id}`} className="beach-way beach-way-back" onClick={go(previous.id)}>
              <span>{isEn ? "Previous" : "Anterior"}</span>
              <b className="beach-title">← {previous.name}</b>
            </a>
          )}
          {next && (
            <a href={`/projects/${next.id}`} className="beach-way beach-way-on" onClick={go(next.id)}>
              <span>{isEn ? "Next" : "Próximo"}</span>
              <b className="beach-title">{next.name} →</b>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
