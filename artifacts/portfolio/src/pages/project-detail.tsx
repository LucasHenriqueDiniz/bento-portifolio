import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link, useRoute } from "wouter";
import SiteHeader from "@/components/SiteHeader";
import { FiArrowLeft, FiExternalLink, FiGithub, FiChevronLeft, FiChevronRight, FiDownload } from "react-icons/fi";
import { projects } from "@/constants";
import { useTheme } from "@/hooks/useTheme";
import { useIsOnScreenAlready } from "@/components/FirstPage";
import SEO from "@/components/SEO";
import { Decor } from "@/components/beach/Decor";
import { lookOf } from "@/components/beach/look";
import { SandTrail } from "@/components/beach/SandTrail";
import { Scene } from "@/components/beach/Scene";
import { projectDescriptionLines, projectSeo } from "@/lib/seo";
import NotFound from "./not-found";

const statusConfig: Record<string, { color: string; labelPt: string; labelEn: string }> = {
  completed:      { color: "#16935b", labelPt: "Concluído",     labelEn: "Completed" },
  workInProgress: { color: "#e08600", labelPt: "Em Progresso",  labelEn: "In Progress" },
  experimental:   { color: "#7c3aed", labelPt: "Experimental",  labelEn: "Experimental" },
  discontinued:   { color: "#d8283c", labelPt: "Descontinuado", labelEn: "Discontinued" },
};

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

export default function ProjectDetailPage() {
  const [, params] = useRoute("/projects/:id");
  const { i18n } = useTranslation(["home", "common"]);
  const currentLang = i18n.language?.split("-")[0] || "pt";
  const [imgIndex, setImgIndex] = useState(0);
  const { isDark, toggleTheme } = useTheme();
  const onScreen = useIsOnScreenAlready();

  const project = useMemo(() => {
    return projects.find((p) => p.id === params?.id);
  }, [params?.id]);

  // Reset image index when project changes
  useEffect(() => {
    setImgIndex(0);
  }, [params?.id]);

  if (!project) return <NotFound />;

  const status = project.status ? statusConfig[project.status] : null;
  const bullets = projectDescriptionLines(project, currentLang === "en" ? "en" : "pt");

  const allImages = project.images && project.images.length > 0
    ? project.images
    : project.image
      ? [project.image]
      : [];

  const currentImage = allImages[imgIndex] || null;

  // Prev / next project
  const currentIdx = projects.findIndex((p) => p.id === project.id);
  const prevProject = projects[currentIdx - 1] || null;
  const nextProject = projects[currentIdx + 1] || null;

  const isEn = currentLang === "en";
  const look = lookOf(project);
  const turnImage = (by: number) => setImgIndex((i) => (i + by + allImages.length) % allImages.length);

  return (
    <>
      <SEO {...projectSeo(project, isEn ? "en" : "pt")} />
      <div className="beach beach-page" style={{ ["--sky-a" as string]: look.sky, ["--sky-b" as string]: look.sky }}>
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} onBeach />

        <main>
          {/* ─── What it is, where it lives, and what it looks like ─── */}
          <div className="beach-place">
            <Scene />
            <div className="beach-show">
              <div className="beach-text">
                <Link href={`/projects#${project.id}`} className="beach-back">
                  <FiArrowLeft size={17} aria-hidden />
                  {isEn ? "Back to projects" : "Voltar aos projetos"}
                </Link>
                <h1 className="beach-title">{project.name}</h1>
                <p className="beach-line">{isEn ? project.highlightEn : project.highlight}</p>
                {status && (
                  <p className="beach-facts mt-3">
                    <span className="beach-status" style={{ ["--status" as string]: status.color }}>
                      {isEn ? status.labelEn : status.labelPt}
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

              <div className="beach-board beach-gallery">
                <div className="beach-screen">
                  <AnimatePresence initial={false}>
                    {currentImage ? (
                      <motion.img
                        key={currentImage}
                        src={currentImage}
                        alt={`${project.name} — ${imgIndex + 1}`}
                        initial={onScreen ? false : { opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
                      />
                    ) : (
                      <div className="beach-noimage beach-title" aria-hidden="true" style={{ background: look.colors[0] }}>{project.name}</div>
                    )}
                  </AnimatePresence>
                  {allImages.length > 1 && (
                    <>
                      <button type="button" onClick={() => turnImage(-1)} aria-label={isEn ? "Previous image" : "Imagem anterior"}>
                        <FiChevronLeft size={22} aria-hidden />
                      </button>
                      <button type="button" onClick={() => turnImage(1)} aria-label={isEn ? "Next image" : "Próxima imagem"}>
                        <FiChevronRight size={22} aria-hidden />
                      </button>
                      <span className="beach-many">
                        {String(imgIndex + 1).padStart(2, "0")} / {String(allImages.length).padStart(2, "0")}
                      </span>
                    </>
                  )}
                </div>
                {allImages.length > 1 && (
                  <div className="beach-thumbs">
                    {allImages.map((img, i) => (
                      <button
                        key={img}
                        type="button"
                        onClick={() => setImgIndex(i)}
                        aria-label={`${isEn ? "Show image" : "Mostrar imagem"} ${i + 1}`}
                        aria-current={i === imgIndex ? "true" : undefined}
                      >
                        <img src={img} alt="" loading="lazy" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <Decor kind={look.decor} colors={look.colors} className={`beach-beside-${look.decor}`} />
            </div>
          </div>

          {/* ─── In the sand: what was done, and with what ─── */}
          <div className="beach-ground">
            <div className="beach-about">
              <section aria-labelledby="about">
                <h2 id="about" className="beach-title">{isEn ? "About" : "Sobre"}</h2>
                <ul className="beach-list">
                  {bullets.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="tech">
                <h2 id="tech" className="beach-title">{isEn ? "Tech Stack" : "Tecnologias"}</h2>
                <ul className="beach-chips">
                  {project.techStack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Plain links, so the next page opens at its top. */}
            <div className="beach-ways">
              {prevProject && (
                <a href={`/projects/${prevProject.id}`} className="beach-way beach-way-back">
                  <span>{isEn ? "Previous" : "Anterior"}</span>
                  <b className="beach-title">← {prevProject.name}</b>
                </a>
              )}
              {nextProject && (
                <a href={`/projects/${nextProject.id}`} className="beach-way beach-way-on">
                  <span>{isEn ? "Next" : "Próximo"}</span>
                  <b className="beach-title">{nextProject.name} →</b>
                </a>
              )}
            </div>
          </div>
          <SandTrail />
        </main>
      </div>
    </>
  );
}
