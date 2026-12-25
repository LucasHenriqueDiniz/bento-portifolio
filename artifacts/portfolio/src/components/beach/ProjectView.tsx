import { useState, type MouseEvent, type TouchEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiDownload, FiExternalLink, FiGithub } from "react-icons/fi";
import type { Project } from "@/constants";
import { useIsOnScreenAlready } from "@/components/FirstPage";
import { projectDescriptionLines } from "@/lib/seo";
import { Decor } from "./Decor";
import { lookOf } from "./look";
import { leanOf } from "./shelf";
import { STATUS, thumbOf } from "./Sign";
import { useSwipe } from "./useSwipe";

/** Button text for a project's download link: the store's name when it is a store, "Download" otherwise. */
function storeLabel(storeUrl: string, isEn: boolean): string {
  if (new URL(storeUrl).hostname === "play.google.com") return isEn ? "Get it on Google Play" : "Baixar na Google Play";
  if (storeUrl.endsWith(".exe")) return isEn ? "Download for Windows" : "Baixar para Windows";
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
  const pictures = project.images?.length ? project.images : project.image ? [project.image] : [];
  const picture = pictures[index];
  const many = pictures.length > 1;
  const turn = (by: number) => setIndex((i) => (i + by + pictures.length) % pictures.length);
  const swipe = useSwipe(turn, SWIPE_PX);

  return (
    <div className="beach-gallery signpost" style={{ ["--lean" as string]: leanOf(project) }}>
      <div className="signpost-body">
        <div className="signpost-frame">
          <div
            className="signpost-picture beach-screen"
            // The sign's small copy, for the board not to be blank until the picture arrives.
            style={project.image ? { backgroundImage: `url(${thumbOf(project)})` } : undefined}
            {...(many && {
              ...swipe,
              // One finger here turns the pictures, and not the projects.
              onTouchStart: (event: TouchEvent) => {
                if (event.touches.length === 1) event.stopPropagation();
                swipe.onTouchStart(event);
              },
              onTouchEnd: (event: TouchEvent) => {
                event.stopPropagation();
                swipe.onTouchEnd(event);
              },
            })}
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
  const { release } = project;
  const swipe = useSwipe((way) => {
    const beside = way > 0 ? next : previous;
    if (beside) onGo(beside.id);
  }, SWIPE_PX * 1.4);

  // Still links, for a new tab and for whoever has no JavaScript.
  const go = (id: string) => (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onGo(id);
  };

  return (
    <article className="world-project" data-part={project.id} {...swipe}>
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
              {release && (
                <span>
                  {isEn ? `Version ${release.version}, ${release.license} license, ${release.systemEn}` : `Versão ${release.version}, licença ${release.license}, ${release.system}`}
                </span>
              )}
            </p>
          )}

          <div className="beach-actions">
            {project.storeUrl && (
              <a href={project.storeUrl} target="_blank" rel="noreferrer" className="beach-button">
                <FiDownload size={17} aria-hidden />
                {storeLabel(project.storeUrl, isEn)}
              </a>
            )}
            {project.url && (
              <a href={project.url} target="_blank" rel="noopener" className={`beach-button ${project.storeUrl ? "beach-button-quiet" : ""}`}>
                <FiExternalLink size={17} aria-hidden />
                {siteLabel(project.url, isEn)}
              </a>
            )}
            {project.repoUrl && (
              <a href={project.repoUrl} target="_blank" rel="noreferrer" className={`beach-button ${project.url || project.storeUrl ? "beach-button-quiet" : ""}`}>
                <FiGithub size={17} aria-hidden />
                {isEn ? "View Code" : "Ver Código"}
              </a>
            )}
            {project.orgUrl && (
              <a href={project.orgUrl} target="_blank" rel="noreferrer" className={`beach-button ${project.url || project.storeUrl ? "beach-button-quiet" : ""}`}>
                <FiGithub size={17} aria-hidden />
                {isEn ? "GitHub organization" : "Organização no GitHub"}
              </a>
            )}
          </div>
          {release?.isUnsigned && (
            <p className="beach-warning">
              {isEn
                ? "The installer is not signed. If Windows shows a warning, click More info and then Run anyway."
                : "O instalador não é assinado. Se o Windows mostrar um aviso, clique em Mais informações e em Executar assim mesmo."}
            </p>
          )}
          {project.extraLinks && project.extraLinks.length > 0 && (
            <p className="beach-extra">
              {project.extraLinks.map((link) => (
                <a key={link.url} href={link.url} onClick={link.url.startsWith("/projects/") ? go(link.url.slice("/projects/".length)) : undefined}>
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
