export type SkillCategory =
  | 'frontend'
  | 'backend'
  | 'integration'
  | 'automation'
  | 'ai'
  | 'mobile'
  | 'desktop'
  | 'devops'
  | 'database'
  | 'design'
  | 'tools'
  | 'other';

/**
 * The single list of skills. The resume shows it by category on the page and as text
 * lines in the ATS block and the PDF (see resumeSkillLines).
 */
export interface SkillDataType {
  name: string;
  category: SkillCategory;
  /** A programming language: the resume lists these on a line of their own. */
  language?: boolean;
  order?: number;
}

export const skillsData: SkillDataType[] = [
  // Frontend
  { name: 'TypeScript', category: 'frontend', language: true, order: 1 },
  { name: 'React', category: 'frontend', order: 2 },
  { name: 'Next.js', category: 'frontend', order: 3 },
  { name: 'Tailwind CSS', category: 'frontend', order: 4 },
  { name: 'Astro', category: 'frontend', order: 4.5 },
  { name: 'Framer Motion', category: 'frontend', order: 5 },
  { name: 'Zustand', category: 'frontend', order: 6 },
  { name: 'Expo', category: 'frontend', order: 7 },
  { name: 'JavaScript', category: 'frontend', language: true, order: 1.2 },

  // Backend
  { name: 'Node.js', category: 'backend', order: 8 },
  { name: 'Python', category: 'backend', language: true, order: 9 },
  { name: 'Go', category: 'backend', language: true, order: 10 },
  { name: 'FastAPI', category: 'backend', order: 10.5 },
  { name: 'Prisma', category: 'backend', order: 11 },
  { name: 'NestJS', category: 'backend', order: 12 },
  { name: 'Flask', category: 'backend', order: 13 },

  // Integration
  { name: 'REST APIs', category: 'integration', order: 14 },
  { name: 'WebSockets', category: 'integration', order: 15 },
  { name: 'Webhooks', category: 'integration', order: 16 },
  { name: 'Web Serial API', category: 'integration', order: 17 },

  // Automation
  { name: 'GitHub Actions', category: 'automation', order: 18 },
  { name: 'Workflow Automation', category: 'automation', order: 19 },
  { name: 'Playwright', category: 'automation', order: 20 },

  // AI
  { name: 'LLM Integration', category: 'ai', order: 21 },
  { name: 'Ollama', category: 'ai', order: 22 },

  // Database
  { name: 'PostgreSQL', category: 'database', order: 23 },
  { name: 'Supabase', category: 'database', order: 24 },
  { name: 'Redis', category: 'database', order: 25 },
  { name: 'SQL', category: 'database', language: true, order: 22.9 },

  // DevOps
  { name: 'Vercel', category: 'devops', order: 26 },
  { name: 'Docker', category: 'devops', order: 27 },
  { name: 'Vite', category: 'devops', order: 28 },
  { name: 'AWS Lambda', category: 'devops', order: 29 },
  { name: 'Cloudflare', category: 'devops', order: 25.5 },

  // Design
  { name: 'Figma', category: 'design', order: 31 },
  { name: 'SEO', category: 'design', order: 32 },

  // Desktop
  { name: 'Electron', category: 'desktop', order: 33 },

  // Mobile
  { name: 'React Native', category: 'mobile', order: 34 },
];
