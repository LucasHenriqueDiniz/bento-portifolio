---
name: site-content
description: Where the portfolio's content lives and which hardcoded lists go stale when it changes. Use when adding, editing or removing a project, its images or links, or when updating jobs, education, skills or the resume, including a sync with LinkedIn.
---

# Site content

Content lives in `artifacts/portfolio/src/constants/`. Most of the site follows those files, but some
lists elsewhere hold ids by hand, and an id missing from them, or left behind in them, fails silently.
Paths below are relative to `artifacts/portfolio/`.

## What is published is true

The site is Lucas's public resume. Take facts from what he said, the project itself or his LinkedIn
profile, and ask when a date, number or role is missing.

- A private repository gets no `repoUrl`, and a dead deploy gets no `url`.
- Open each link before publishing it: `*.pages.dev` names have belonged to other people before.
- Something missing from a LinkedIn export is not proof it was removed: the export cuts lists short.

## Projects: `src/constants/projects.ts`

The `Project` interface at the top of the file lists the fields. Beyond it:

- Write Portuguese and English together: `description`/`descriptionEn`, `highlight`/`highlightEn`,
  `role`/`roleEn`, `type`/`typeEn`. Descriptions are `• ` bullets joined with `\n`; the first one
  becomes the page's meta description, and `highlight` is the line on the home card.
- `type`/`typeEn` say what the project is in a few words, up to 40 characters ("API de anime e mangá"), and go in the
  page's title: "Jikan Edge: projeto de API de anime e mangá".
- The home carousel shows `featured` projects by ascending `priority` and stops at 9
  (`featuredProjects`). Count them before featuring another: the one with the highest number drops off.
- Images go in `public/projects/` as WebP, about 1440 px wide, named after the project. `image` is the
  cover and `images` the gallery, cover included. With no good image, leave both out: the pages fall
  back to the initial.
- A project with a cover also needs `public/projects/previews/<id>.jpg`, the cover in JPEG and 1200 px
  wide, for link previews. A new cover means a new preview, which no test notices:
  `sips -s format jpeg -s formatOptions 80 --resampleWidth 1200 <cover> --out <preview>`.
- A project that is not `featured` also needs `public/projects/thumbs/<id>.webp`, its cover at 640 px wide,
  for its sign on the projects page. A new cover means a new one here too:
  `magick <cover> -resize 640x -quality 76 <thumb>`.
- The color of a project's sky, and what lies on the sand by it, are in `src/components/beach/look.ts`. A
  project left out of it gets one of six by its id, so add a featured one there with a color of its own.
- `/projects/<id>` and its sitemap entry are generated from the file. Changing an `id` breaks the
  public URL.

The resume picks projects by id, in three lists: `resumeProjectIds` and `atsProjectIds` in
`src/pages/resume.tsx`, and `ATS_PROJECT_IDS` in `src/components/resume/ResumePdfDocument.tsx`. An
unknown id is skipped without an error, so search for the id when removing or renaming a project.
Whether a new project enters the resume is Lucas's choice. `projectImageMap` in `resume.tsx`
overrides `image` for the ids it lists.

## Jobs, education and skills

- Jobs: `jobExperiences.ts`, in both languages. The home resume card shows the first entry with no
  `endDate`, so the current job comes first and a job that ended needs its `endDate`.
- The order of jobs in the printable resume is by hand: `jobPriority` in `resume.tsx` and
  `JOB_PRIORITY` in `ResumePdfDocument.tsx`. A job in neither goes last.
- Only the first five `tags` of a job show on the home card; put the ones that matter first.
- When the current job changes, so do `personSchema.ts` and `header.role` and `header.summary` in
  `src/i18n/locales/{pt,en}/resume.json`.
- Education: `academicExperiences.ts`, in both languages, for the resume and the home card. The card
  shows `highlights` under the description.
- Skills: `skillsData.ts` feeds the resume and the home Tech Stack card, which shows the `featured`
  ones.

## Done when

`pnpm --filter @workspace/portfolio test` passes: it checks that every image path in `src/` exists in
`public/`, and that the resume PDF stays on two pages. Then look at the changed page in both
languages, and at the resume when its content changed.
