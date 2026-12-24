import { motion } from "framer-motion";
import { useState, useMemo } from "react";
import { useTranslation } from 'react-i18next';
import { FiPrinter, FiGithub, FiMail, FiExternalLink, FiAward, FiBriefcase, FiCode, FiFileText, FiLayout, FiLoader } from "react-icons/fi";
import { Linkedin, Palette, MessageSquare } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import SEO from "@/components/SEO";
import { useTheme } from "@/hooks/useTheme";
import { useToast } from "@/hooks/use-toast";
import { jobExperiences, academicExperiences, projects, certificates, languages, publications, formatPublicationSource, skillsData, ContactLinks } from "@/constants";
import { formatDateRange } from "@/lib/dateFormatter";
import { resumeSkillLines } from "@/lib/resumeSkills";

type JobExperience = (typeof jobExperiences)[number];
type ResumeFormat = "visual" | "ats";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const },
});

const projectImageMap: Record<string, string> = {
  "heartopia-guide": "/projects/heartopiaguide.webp",
  "weeb-profile": "/projects/weebprofile.webp",
  "windows-xp-online": "/projects/windows_xp_online.webp",
  "include-gurias": "/projects/include-gurias.webp",
  "botschannel": "/projects/bots-channel.webp",
  "resgate-rs": "/projects/resgate-rs.webp",
  "itemmarketcap": "/projects/itemmarketcap.webp",
  "comunica-mulher": "/projects/comunicamulher.webp",
  "mannco-enhancer": "/projects/mannco-enhancer.webp",
  "hypixel-daily-skip": "/projects/hypixel-auto-join.webp",
  "clearcut": "/projects/clearcut.webp",
  "dropcut": "/projects/dropcut-video.webp",
  "instagram-enhancer": "/projects/instagram-enhancer.webp",
};

const jobFallbackIcons: Record<string, any> = {
  "Autônomo": FiLayout,
};

const lucideIconMap: Record<string, any> = {
  "Palette": Palette,
  "MessageSquare": MessageSquare,
};

// ─── Section Title Component ─────────────────────────────
function SectionTitle({ children, icon: Icon, delay = 0 }: { children: React.ReactNode; icon?: any; delay?: number }) {
  return (
    <motion.div {...fadeUp(delay)} className="flex items-center gap-2.5 mb-4">
      {Icon && <Icon size={17} className="text-brand" />}
      <h2 className="text-[18px] font-extrabold tracking-tight text-main">
        {children}
      </h2>
      <div className="flex-1 h-px ml-2" style={{ backgroundColor: "var(--accent-subtle)" }} />
    </motion.div>
  );
}

// ─── Skill Tag ───────────────────────────────────────────
function SkillTag({ name }: { name: string }) {
  return (
    <span className="text-[13px] font-medium px-2.5 py-1 rounded-lg border bg-field border-base text-sub">
      {name}
    </span>
  );
}

// ─── Bullet List ─────────────────────────────────────────
const BULLET = /^[-•]\s*/;

/** A description: the lines the data marks with "• " are a list, and a line without it introduces them. */
function BulletList({ text, className = "text-[14px]" }: { text: string; className?: string }) {
  const lines = text.split('\n');
  const points = lines.filter((line) => BULLET.test(line));
  return (
    <div className={`mt-1 space-y-0.5 leading-relaxed text-main ${className}`}>
      {lines.filter((line) => !BULLET.test(line)).map((line) => (
        <p key={line}>{line}</p>
      ))}
      {points.length > 0 && (
        <ul className="space-y-0.5 list-disc pl-5">
          {points.map((line) => (
            <li key={line}>{line.replace(BULLET, '')}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ─── Visual Resume ───────────────────────────────────────
function VisualResume() {
  const { t, i18n } = useTranslation(['resume', 'common']);
  const currentLang = i18n.language?.split("-")[0] || "pt";
  const dateLocale = currentLang === 'en' ? 'en-US' : 'pt-BR';
  const presentLabel = t('status.present');
  const formatRange = (start: string, end: string | null | undefined) =>
    formatDateRange(start, end, dateLocale, presentLabel);
  const getEducationTitle = (ed: any) => currentLang === 'en' ? (ed.titleEn || ed.title) : (ed.title || ed.titleEn);

  const activeJobs = useMemo(() => jobExperiences
    .filter(exp => exp.showInTimeline)
    .sort((a, b) => {
      const dateA = a.startDate ? new Date(a.startDate).getTime() : 0;
      const dateB = b.startDate ? new Date(b.startDate).getTime() : 0;
      return dateB - dateA;
    }), []);
  const activeEducation = useMemo(() => academicExperiences
    .filter(ed => ed.showInTimeline)
    .sort((a, b) => {
      const dateA = a.startDate ? new Date(a.startDate).getTime() : 0;
      const dateB = b.startDate ? new Date(b.startDate).getTime() : 0;
      return dateB - dateA;
    }), []);
  const resumeProjectIds = [
    "heartopia-guide",
    "clearcut",
    "instagram-enhancer",
    "resgate-rs",
    "itemmarketcap",
  ];
  const featuredProjects = useMemo(
    () =>
      resumeProjectIds
        .map((id) => projects.find((p) => p.id === id))
        .filter((p): p is (typeof projects)[number] => Boolean(p)),
    []
  );

  const skillsByCategory = useMemo(() => {
    const cats = ['frontend', 'backend', 'integration', 'automation', 'database', 'devops', 'ai'];
    return cats.map(cat => ({
      category: cat,
      skills: skillsData.filter(s => s.category === cat).slice(0, 6),
    })).filter(g => g.skills.length > 0);
  }, []);

  const renderJobLogo = (job: any) => {
    if (job.icon && job.icon.startsWith("/")) {
      return (
        <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center shrink-0 bg-gray-100 dark:bg-white/5">
          <img src={job.icon} alt="" className="w-full h-full object-cover" />
        </div>
      );
    }
    const LucideIcon = job.icon && lucideIconMap[job.icon];
    if (LucideIcon) {
      return (
        <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-gray-100 dark:bg-white/5">
          <LucideIcon size={20} className="text-brand" />
        </div>
      );
    }
    const FallbackIcon = jobFallbackIcons[job.institution];
    if (FallbackIcon) {
      return (
        <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-gray-100 dark:bg-white/5">
          <FallbackIcon size={20} className="text-brand" />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 bg-gray-100 dark:bg-white/5">
        <FiBriefcase size={16} className="text-brand" />
      </div>
    );
  };

  const getJobTitle = (job: any) => currentLang === 'en' ? (job.titleEn || job.title) : (job.title || job.titleEn);
  const getInstitution = (job: JobExperience) => currentLang === 'en' ? (job.institutionEn || job.institution) : job.institution;
  const getJobDescription = (job: any) => currentLang === 'en' ? (job.descriptionEn || job.description) : (job.description || job.descriptionEn);
  const getProjectDescription = (proj: any) => currentLang === 'en' ? (proj.descriptionEn || proj.description) : (proj.description || proj.descriptionEn);

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* ── HEADER ── */}
      <motion.section {...fadeUp(0)} className="flex flex-col gap-5 items-start sm:flex-row">
        <img src="/selfie.webp" alt="Lucas" className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 shrink-0 border-brand" />
        <div className="flex-1 min-w-0">
          <h1 className="text-[32px] sm:text-[38px] leading-none font-black tracking-tight text-main">Lucas Henrique Diniz</h1>
          <p className="text-[16px] font-bold mt-1 text-brand">{t('header.role')}</p>
          <p className="text-[15px] leading-relaxed mt-2 text-sub">{t('header.summary')}</p>
          
          <div className="flex flex-wrap gap-x-5 mt-2 text-[14px]">
            <a href={`mailto:${ContactLinks.email}`} className="flex min-h-9 items-center gap-2 underline-offset-4 hover:underline text-main pointer-coarse:min-h-11">
              <FiMail size={15} style={{ color: "#EA4335" }} /> <span>{ContactLinks.email}</span>
            </a>
            <a href={ContactLinks.github} target="_blank" rel="noreferrer" className="flex min-h-9 items-center gap-2 underline-offset-4 hover:underline text-main pointer-coarse:min-h-11">
              <FiGithub size={15} className="text-[#333] dark:text-[#ccc]" /> <span>github.com/LucasHenriqueDiniz</span>
            </a>
            <a href={ContactLinks.linkedin} target="_blank" rel="noreferrer" className="flex min-h-9 items-center gap-2 underline-offset-4 hover:underline text-main pointer-coarse:min-h-11">
              <Linkedin size={15} style={{ color: "#0A66C2" }} /> <span>linkedin.com/in/lucas-diniz-ostroski</span>
            </a>
          </div>
        </div>
      </motion.section>

      {/* ── EXPERIENCE ── */}
      <section>
        <SectionTitle icon={FiBriefcase} delay={0.05}>{t('sections.experience')}</SectionTitle>
        <div className="relative space-y-3">
          <div
            className="pointer-events-none absolute left-3 top-0 bottom-0 z-0"
            style={{ width: "2px", backgroundColor: "color-mix(in srgb, var(--accent) 35%, transparent)" }}
            aria-hidden
          />
          {activeJobs.map((job, i) => (
            <motion.div
              key={job.id}
              {...fadeUp(0.08 + i * 0.03)}
              className="relative z-10 ml-9 rounded-2xl border p-4 bg-panel border-base"
            >
              <div className="absolute -left-[31px] top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-brand bg-canvas shadow-[0_0_0_3px_var(--color-canvas)]" />

              <div className="flex gap-3">
                <div className="w-10 shrink-0 mt-0.5">{renderJobLogo(job)}</div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-[16px] font-bold leading-snug text-main">{getJobTitle(job)}</h3>
                    {!job.endDate && (
                      <span className="text-[12px] font-bold px-2 py-0.5 rounded-md text-brand bg-(--accent)/10">
                        {t('common:status.current')}
                      </span>
                    )}
                  </div>
                  {job.url ? (
                    <a href={job.url} target="_blank" rel="noreferrer" className="relative text-[14px] font-medium hover:underline text-sub after:absolute after:-inset-x-2 after:-inset-y-3.5">{getInstitution(job)}</a>
                  ) : (
                    <p className="text-[14px] font-medium text-sub">{getInstitution(job)}</p>
                  )}
                  <p className="text-[13px] mb-1.5 text-faint">{formatRange(job.startDate, job.endDate)}</p>
                  <BulletList text={getJobDescription(job)} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── PROJECTS ── */}
      <section>
        <motion.div {...fadeUp(0.15)} className="flex items-center gap-2.5 mb-4">
          <FiCode size={17} className="text-brand" />
          <h2 className="text-[18px] font-extrabold tracking-tight text-main">
            {t('sections.projects')}
          </h2>
          <div className="flex-1 h-px ml-2" style={{ backgroundColor: "var(--accent-subtle)" }} />
          <a
            href="/projects"
            aria-label={currentLang === "en" ? "View all projects" : "Ver todos os projetos"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors border-base text-sub hover:text-main hover:border-hovered pointer-coarse:h-11 pointer-coarse:w-11"
          >
            <FiExternalLink size={15} />
          </a>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {featuredProjects.map((proj, i) => {
            const imageSrc = projectImageMap[proj.id] || proj.image || "/logo.svg";
            return (
              <motion.a key={proj.id} href={proj.url ?? `/projects/${proj.id}`} target="_blank" rel="noreferrer" {...fadeUp(0.18 + i * 0.04)} className="group block rounded-2xl border overflow-hidden transition-colors bg-panel border-base hover:border-(--accent)/50 md:last:odd:col-span-2 md:last:odd:grid md:last:odd:grid-cols-2">
                <div className="h-40 overflow-hidden bg-gray-100 dark:bg-gray-800 md:group-last:group-odd:h-full">
                  <img src={imageSrc} alt="" className="w-full h-full object-cover object-left-top transition-transform duration-300 group-hover:scale-105" onError={(e) => { (e.target as HTMLImageElement).src = "/logo.svg"; }} />
                </div>
                <div className="p-4">
                  <h3 className="mb-2 text-[16px] font-bold leading-snug text-main">{proj.name}</h3>
                  <div className="flex gap-1.5 flex-wrap mb-2">
                    {proj.techStack.slice(0, 3).map(t => <span key={t} className="text-[12px] px-2 py-0.5 rounded-md font-medium text-sub bg-gray-100 dark:bg-white/10">{t}</span>)}
                  </div>
                  <BulletList text={getProjectDescription(proj)} />
                </div>
              </motion.a>
            );
          })}
        </div>
      </section>

      {/* ── SKILLS ── */}
      <section>
        <SectionTitle icon={FiLayout} delay={0.22}>{t('sections.skills')}</SectionTitle>
        <div className="space-y-2.5">
          {skillsByCategory.map((group) => (
            <motion.div key={group.category} {...fadeUp(0.24)} className="flex items-baseline gap-x-2 gap-y-1.5 flex-wrap sm:flex-nowrap">
              <span className="text-[14px] font-semibold shrink-0 w-full sm:w-28 text-sub">{t(`categories.${group.category}`)}</span>
              <div className="flex flex-wrap gap-1.5">
                {group.skills.map(s => <SkillTag key={s.name} name={s.name} />)}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── EDUCATION ── */}
      <section>
        <SectionTitle icon={FiAward} delay={0.28}>{t('sections.education')}</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeEducation.map((ed, i) => (
            <motion.div key={ed.id} {...fadeUp(0.30 + i * 0.03)} className="flex gap-3.5 p-4 rounded-2xl border bg-panel border-base">
              {ed.icon?.startsWith("/") ? (
                <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-[rgba(61,114,204,0.2)] dark:border-[rgba(61,114,204,0.3)]">
                  <img src={ed.icon} alt="" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-2 border-[rgba(61,114,204,0.2)] bg-gray-100 dark:border-[rgba(61,114,204,0.3)] dark:bg-white/5">
                  <FiAward size={20} className="text-brand" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] font-bold leading-snug text-main">{getEducationTitle(ed)}</h3>
                <p className="text-[14px] text-sub">{ed.institution}</p>
                <p className="text-[13px] text-faint">{formatRange(ed.startDate, ed.endDate)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── LANGUAGES ── */}
      <section>
        <SectionTitle icon={FiCode} delay={0.35}>{t('sections.languages')}</SectionTitle>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {languages.map((lang) => (
            <div key={lang.name} className="flex items-center gap-2">
              <span className="text-[15px] font-medium text-main">{lang.name}</span>
              <span className="text-[13px] font-medium px-2 py-0.5 rounded-md text-sub bg-gray-100 dark:bg-white/10">
                {currentLang === 'en' ? lang.levelLabel.en : lang.levelLabel.pt}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ── CERTIFICATES ── */}
      <section>
        <SectionTitle icon={FiAward} delay={0.40}>{t('sections.certifications')}</SectionTitle>
        <div className="grid grid-cols-1 gap-y-1">
          {certificates.map((cert) => (
            <a key={cert.title} href={cert.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[14px] py-1 underline-offset-4 hover:underline group text-main pointer-coarse:min-h-11">
              <span className="text-brand">•</span>
              <span className="min-w-0 flex-1">{currentLang === 'en' ? (cert.titleEn || cert.title) : cert.title}</span>
              <span className="text-[13px] shrink-0 text-faint">({cert.issueDate})</span>
              {cert.url && <FiExternalLink size={13} className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-brand" />}
            </a>
          ))}
        </div>
      </section>

      {/* ── PUBLICATIONS ── */}
      {publications.length > 0 && (
        <section>
          <SectionTitle icon={FiFileText} delay={0.45}>{t('sections.publications')}</SectionTitle>
          <div className="grid grid-cols-1 gap-y-1">
            {publications.map((publication) => {
              const source = formatPublicationSource(publication);
              const content = (
                <>
                  <span className="text-brand">•</span>
                  <span className="flex-1">{publication.title}</span>
                  {source && <span className="text-[13px] shrink-0 text-faint">({source})</span>}
                </>
              );
              return publication.url ? (
                <a key={publication.title} href={publication.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[14px] py-1 underline-offset-4 hover:underline group text-main pointer-coarse:min-h-11">
                  {content}
                  <FiExternalLink size={13} className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-brand" />
                </a>
              ) : (
                <div key={publication.title} className="flex items-center gap-2 text-[14px] py-1 text-main">
                  {content}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

// ─── ATS Resume (Print-only) ─────────────────────────────
function ATSResume() {
  const { t, i18n } = useTranslation(['resume', 'common']);
  const currentLang = i18n.language?.split("-")[0] || "pt";
  const dateLocale = currentLang === 'en' ? 'en-US' : 'pt-BR';
  const presentLabel = t('status.present');
  const formatRange = (start: string, end: string | null | undefined) =>
    formatDateRange(start, end, dateLocale, presentLabel);

  const jobPriority: Record<string, number> = {
    "appmax": 1,
    "comunica-mulher-work": 2,
    "policia-federal-it": 3,
    "eng-futuro": 4,
    "bots-channel": 5,
    "eng-futuro-vol": 6,
    "include-gurias-work": 7,
    "freelance-design": 8,
  };

  const activeJobs = useMemo(() => jobExperiences
    .filter(exp => exp.showInTimeline)
    .sort((a, b) => (jobPriority[a.id] || 99) - (jobPriority[b.id] || 99)), []);

  const activeEducation = useMemo(() => academicExperiences
    .filter(ed => ed.showInTimeline)
    .sort((a, b) => {
      const dateA = a.startDate ? new Date(a.startDate).getTime() : 0;
      const dateB = b.startDate ? new Date(b.startDate).getTime() : 0;
      return dateB - dateA;
    }), []);

  const atsProjectIds = ["botschannel", "heartopia-guide", "weeb-profile", "context-tools"];
  const atsProjects = useMemo(() => atsProjectIds
    .map(id => projects.find(p => p.id === id))
    .filter(Boolean), []);

  const topCertificates = useMemo(() => certificates.slice(0, 4), []);

  const getJobTitle = (job: any) => currentLang === 'en' ? (job.titleEn || job.title) : (job.title || job.titleEn);
  const getInstitution = (job: JobExperience) => currentLang === 'en' ? (job.institutionEn || job.institution) : job.institution;
  const getJobDescription = (job: any) => currentLang === 'en' ? (job.descriptionEn || job.description) : (job.description || job.descriptionEn);
  const getEducationTitle = (ed: any) => currentLang === 'en' ? (ed.titleEn || ed.title) : (ed.title || ed.titleEn);

  return (
    <div className="resume-content max-w-[800px] mx-auto px-5 py-7 sm:my-8 sm:p-10 space-y-6 bg-panel text-main sm:rounded-md sm:border sm:border-base sm:shadow-token-md print:border-0">
      <section className="resume-header">
        <h1 className="text-[28px] leading-tight font-black">Lucas Henrique Diniz</h1>
        <p className="text-[15px] font-bold mt-0.5">{t('header.role')}</p>
        <p className="text-[13px] mt-1 text-sub">
          {ContactLinks.email} | github.com/LucasHenriqueDiniz | linkedin.com/in/lucas-diniz-ostroski
        </p>
      </section>

      <section>
        <h2 className="text-[15px] font-extrabold border-b border-current/40 pb-1 mb-3">
          {t('sections.experience')}
        </h2>
        <div className="space-y-3">
          {activeJobs.map(job => (
            <article key={job.id} className="experience-item">
              <h3 className="text-[14px] font-bold">{getJobTitle(job)} - {getInstitution(job)}</h3>
              <p className="text-[13px] text-sub">{formatRange(job.startDate, job.endDate)}</p>
              <BulletList text={getJobDescription(job)} className="text-[13px]" />
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-[15px] font-extrabold border-b border-current/40 pb-1 mb-3">
          {t('sections.projects')}
        </h2>
        <div className="space-y-2.5">
          {atsProjects.map(proj => (
            <article key={proj!.id} className="project-item">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <h3 className="text-[14px] font-bold">{proj!.name}</h3>
                {proj!.url && <span className="text-[13px] text-sub">{proj!.url.replace('https://', '')}</span>}
              </div>
              <BulletList text={currentLang === 'en' && proj!.descriptionEn ? proj!.descriptionEn : proj!.description} className="text-[13px]" />
              <p className="mt-1 text-[13px] text-sub">{t('ats.tech')}: {proj!.techStack.join(", ")}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-[15px] font-extrabold border-b border-current/40 pb-1 mb-3">
          {t('sections.skills')}
        </h2>
        <div className="space-y-1 text-[13px]">
          {resumeSkillLines().map((line) => (
            <p key={line.key}><span className="font-semibold">{t(`ats.skills.${line.key}`)}:</span> {line.skills.join(", ")}</p>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-[15px] font-extrabold border-b border-current/40 pb-1 mb-3">
          {t('sections.education')}
        </h2>
        <div className="space-y-1.5">
          {activeEducation.map(ed => (
            <article key={ed.id} className="flex items-baseline justify-between gap-2">
              <div>
                <span className="text-[14px] font-bold">{getEducationTitle(ed)}</span>
                <span className="text-[13px]"> - {ed.institution}</span>
              </div>
              <span className="text-[13px] text-sub shrink-0">{formatRange(ed.startDate, ed.endDate)}</span>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-[15px] font-extrabold border-b border-current/40 pb-1 mb-3">
          {t('sections.certifications')}
        </h2>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
          {topCertificates.map(cert => (
            <span key={cert.title}>- {currentLang === 'en' ? (cert.titleEn || cert.title) : cert.title} ({cert.issueDate})</span>
          ))}
        </div>
      </section>

      {publications.length > 0 && (
        <section>
          <h2 className="text-[15px] font-extrabold border-b border-current/40 pb-1 mb-3">
            {t('sections.publications')}
          </h2>
          <div className="space-y-1 text-[13px]">
            {publications.map(publication => {
              const source = formatPublicationSource(publication);
              return (
                <p key={publication.title}>- {publication.title}{source && ` (${source})`}</p>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

// ─── Main Page ───────────────────────────────────────────
export default function ResumePage() {
  const { isDark, toggleTheme } = useTheme();
  const [format, setFormat] = useState<ResumeFormat>("visual");
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const { t, i18n } = useTranslation('common');
  const { toast } = useToast();
  const currentLang = i18n.language?.split("-")[0] || "pt";

  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      const { downloadResumePdf } = await import("@/components/resume/ResumePdfDocument");
      await downloadResumePdf(currentLang === "en" ? "en" : "pt");
    } catch (error) {
      console.error("Failed to generate resume PDF:", error);
      toast({
        variant: "destructive",
        title: currentLang === "en" ? "Couldn't generate the PDF" : "Não foi possível gerar o PDF",
        description: currentLang === "en" ? "Reload the page and try again." : "Recarregue a página e tente de novo.",
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <>
      <SEO title={t("seo.resume.title")} description={t("seo.resume.description")} url="/resume" />
      <div className="min-h-screen pt-14 transition-colors duration-300 bg-canvas text-main">
      <div className="no-print print-hidden">
        <SiteHeader isDark={isDark} onToggleTheme={toggleTheme} />
      </div>

      <header className="no-print print-hidden sticky top-14 z-40 h-14 pointer-coarse:h-16 border-b border-base bg-header backdrop-blur-sm">
        <div className="max-w-[900px] mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-1 p-1 rounded-xl border border-base bg-panel">
            <button
              onClick={() => setFormat("visual")}
              aria-pressed={format === "visual"}
              className={`min-h-9 px-4 text-[13px] font-semibold border pointer-coarse:min-h-11 transition-colors rounded-lg ${
                format === "visual"
                  ? "bg-brand text-on-brand border-brand"
                  : "text-sub border-transparent hover:text-main"
              }`}
            >
              Visual
            </button>
            <button
              onClick={() => setFormat("ats")}
              aria-pressed={format === "ats"}
              className={`min-h-9 px-4 text-[13px] font-semibold border pointer-coarse:min-h-11 transition-colors rounded-lg ${
                format === "ats"
                  ? "bg-brand text-on-brand border-brand"
                  : "text-sub border-transparent hover:text-main"
              }`}
            >
              ATS
            </button>
          </div>

          <button
            onClick={handleDownloadPdf}
            disabled={isGeneratingPdf}
            className="flex min-h-10 items-center gap-2 text-[13px] pointer-coarse:min-h-11 font-semibold px-3.5 rounded-lg border transition-colors disabled:opacity-60 disabled:cursor-wait text-sub border-base hover:text-main"
            title={currentLang === 'en' ? 'Download ATS PDF' : 'Baixar PDF ATS'}
          >
            {isGeneratingPdf ? <FiLoader size={13} className="animate-spin" /> : <FiPrinter size={13} />}
            <span>
              {isGeneratingPdf
                ? (currentLang === 'en' ? 'Generating…' : 'Gerando…')
                : (currentLang === 'en' ? 'ATS PDF' : 'PDF ATS')}
            </span>
          </button>
        </div>
      </header>

      {/* Screen-only: switches between visual and ATS view */}
      <main className="screen-only">
        <motion.div key={format} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
          {format === "visual" ? <VisualResume /> : <ATSResume />}
        </motion.div>
      </main>

      {/* Print-only: always ATS, always in the browser's DOM. The server's HTML goes without it, or it
          would say the whole resume twice. */}
      {typeof document !== "undefined" && (
        <div className="print-only">
          <ATSResume />
        </div>
      )}

      <div className="no-print print-hidden text-center text-[13px] pt-5 pb-4 border-t border-base text-faint">
        {t('footer.generatedFrom')} <span className="font-semibold text-brand">lucashdo.com</span>
        <SiteFooter />
      </div>
    </div>
    </>
  );
}
