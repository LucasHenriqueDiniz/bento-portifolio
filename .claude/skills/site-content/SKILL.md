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
- On the beach a starfish marks the `featured` projects. `featuredProjects`, by ascending `priority`, keeps up to 9 of
  them. Count them before featuring another: the one with the highest number drops off.
- `/projects` opens with the ones listed in `showcase.ts`, and the rest is in "all". The home shows the first 5 of the
  same list. Who enters it is Lucas's choice, and a test fails on an id there that no project has.
- `causes.ts` says what the money given to a project pays for. Say only a cost it has today. Other sites link to
  `/doar/<slug>`, so a slug does not change.
- An app in a store has its page in `apps.ts`, with pictures of the store in `public/apps/<slug>/`. A new one also goes
  in `ROUTE_SOURCES` of the sitemap script. What it says of data follows the app's privacy policy.
- Images go in `public/projects/` as WebP, about 1440 px wide, named after the project. `image` is the
  cover and `images` the gallery, cover included. With no good image, leave both out: the pages fall
  back to the initial.
- A project with a cover also needs `public/projects/previews/<id>.jpg`, the cover in JPEG and 1200 px
  wide, for link previews. A new cover means a new preview, which no test notices. LinkedIn
  keeps the one before by its address, so give it a new name, say it in `preview` of the project, and add the name before to
  `MOVED` of `functions/_middleware.ts`:
  `sips -s format jpeg -s formatOptions 80 --resampleWidth 1200 <cover> --out <preview>`.
- It also needs its cover twice more, small, for its sign on the projects page. A new cover means new ones:
  `magick <cover> -resize 640x -quality 76 public/projects/thumbs/<id>.webp` and
  `magick <cover> -resize 320x -quality 72 public/projects/thumbs/small/<id>.webp`.
- Where a project is on the beach is in `src/components/beach/look.ts`: the color of its sky, the hour, rain,
  a pier, a lighthouse, an island, a meadow or the seafloor, and what lies on the sand by it. One left out of it
  gets one of six by its id. Give a new one a place that goes with its color and is not its neighbor's: the test
  beside the file says when two in a row are alike.
- `/projects/<id>` and its sitemap entry are generated from the file. Changing an `id` breaks the
  public URL.
- One that became part of another leaves the list, and its address goes in `MOVED` of `functions/_middleware.ts`,
  with its preview and its two thumbs deleted.
- A picture of a live site shows nobody's name or data: leave out rankings, profiles and comments, and refuse its cookies
  first.

The resume picks projects by id, in three lists: `resumeProjectIds` and `atsProjectIds` in
`src/pages/resume.tsx`, and `ATS_PROJECT_IDS` in `src/components/resume/ResumePdfDocument.tsx`. An
unknown id is skipped without an error, so search for the id when removing or renaming a project.
Whether a new project enters the resume is Lucas's choice. `projectImageMap` in `resume.tsx`
overrides `image` for the ids it lists.

## Jobs, education and skills

- Jobs: `jobExperiences.ts`, in both languages. The current job comes first, and a job that ended
  needs its `endDate`: without one the home shows it as going on.
- The order of jobs in the printable resume is by hand: `jobPriority` in `resume.tsx` and
  `JOB_PRIORITY` in `ResumePdfDocument.tsx`. A job in neither goes last.
- When the current job changes, so do `personSchema.ts` and `header.role` and `header.summary` in
  `src/i18n/locales/{pt,en}/resume.json`.
- Education: `academicExperiences.ts`, in both languages, for the resume and the home card.
- The home draws jobs, courses and certificates on a line of time by their dates (`showInTimeline`). On a bar the
  name of a place goes up to its first " - ", and one longer than some 20 letters may not fit.
- The home's photos are listed in `src/components/home/photos.ts`, with their size and a caption in both languages.
- Skills: `skillsData.ts` feeds the resume.

## Drawings

- The gallery's pieces are in `src/constants/gallery.ts`: a room of ropes for the drawings, `FILMS` for what moves, and
  `SENSITIVE` for what only opens after a warning. The title and the year are Lucas's to say: leave nothing guessed.
- Never delete or shrink a file of `public/gallery/`: it is the original, which the close-up opens. One over some 100 KB
  hangs as lighter copies, named by their width and listed in `copies`:
  `magick <file> -resize '640x>' -quality 80 public/gallery/web/<name>-640.webp`, and the same with 1280.

## Done when

`pnpm --filter @workspace/portfolio test` passes: it checks that every image path in `src/` exists in
`public/`, and that the resume PDF stays on two pages. Then look at the changed page in both
languages, and at the resume when its content changed.
