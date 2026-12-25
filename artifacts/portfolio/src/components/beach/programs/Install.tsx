import type { MouseEvent } from "react";
import { FiDownload, FiExternalLink, FiGithub } from "react-icons/fi";
import type { Project } from "@/constants";
import type { Lang } from "@/constants/programs";
import { prefersStill } from "@/lib/motion";
import { STATUS } from "../Sign";

const titleOf = ({ id }: Project) => `install-${id}`;

/** Down to the steps, without an address in between: Back still goes to where the visitor came from. */
function goToSteps(event: MouseEvent, project: Project) {
  const title = document.getElementById(titleOf(project));
  if (!title || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  title.scrollIntoView({ behavior: prefersStill() ? "instant" : "smooth" });
  title.focus({ preventScroll: true });
}

function Download({ project, lang }: { project: Project; lang: Lang }) {
  const { storeUrl, release } = project;
  return (
    <a href={storeUrl} className="beach-button beach-download">
      <FiDownload size={21} aria-hidden />
      <span>
        {lang === "en" ? "Download for Windows" : "Baixar para Windows"}
        <small>{lang === "en" ? `Version ${release?.version}, ${release?.size}, free` : `Versão ${release?.version}, ${release?.size}, grátis`}</small>
      </span>
    </a>
  );
}

/** The ways to a program, on the first screen of its page: the download, and then its site and its code. */
export function ProgramActions({ project, lang }: { project: Project; lang: Lang }) {
  const isEn = lang === "en";
  return (
    <>
      <div className="beach-actions">
        <Download project={project} lang={lang} />
        <a href={project.url} target="_blank" rel="noopener" className="beach-button beach-button-quiet beach-button-short" aria-label={isEn ? `Site of ${project.name}` : `Site do ${project.name}`}>
          <FiExternalLink size={19} aria-hidden />
          <span>Site</span>
        </a>
        <a href={project.repoUrl} target="_blank" rel="noreferrer" className="beach-button beach-button-quiet beach-button-short" aria-label={isEn ? "Code on GitHub" : "Código no GitHub"}>
          <FiGithub size={19} aria-hidden />
          <span>{isEn ? "Code" : "Código"}</span>
        </a>
      </div>
      {project.release?.isUnsigned && (
        <p className="beach-warning">
          {isEn ? "Windows may show a warning. " : "O Windows pode mostrar um aviso. "}
          <a href={`#${titleOf(project)}`} onClick={(event) => goToSteps(event, project)}>{isEn ? "What to do" : "O que fazer"}</a>
        </p>
      )}
    </>
  );
}

/** How to install it, with the warning of Windows on the way, and what it runs on. */
export function Install({ project, lang }: { project: Project; lang: Lang }) {
  const isEn = lang === "en";
  const { release, status } = project;
  if (!release) return null;
  const steps = isEn
    ? ["Download the installer and open it.", "If Windows shows a warning, click More info.", "Click Run anyway."]
    : ["Baixe o instalador e abra.", "Se o Windows mostrar um aviso, clique em Mais informações.", "Clique em Executar assim mesmo."];

  return (
    <section className="install" aria-labelledby={titleOf(project)}>
      <div>
        <h2 id={titleOf(project)} tabIndex={-1} className="beach-title">{isEn ? "Installing" : "Instalar"}</h2>
        <ol className="install-steps">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
      <div className="install-side">
        <p>
          {isEn
            ? "The warning shows up because the installer is not signed. The code is open, and it is GitHub that builds each version from it."
            : "O aviso aparece porque o instalador não é assinado. O código é aberto, e é o GitHub que monta cada versão a partir dele."}
        </p>
        <Download project={project} lang={lang} />
        <p className="beach-facts">
          {status && (
            <span className="beach-status" style={{ ["--status" as string]: STATUS[status].color }}>
              {STATUS[status][lang]}
            </span>
          )}
          <span>{isEn ? release.systemEn : release.system}</span>
          <span>{isEn ? `${release.license} license` : `Licença ${release.license}`}</span>
        </p>
      </div>
    </section>
  );
}
