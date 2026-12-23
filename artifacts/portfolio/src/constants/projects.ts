export interface Project {
  id: string;
  name: string;

  description: string;
  highlight: string;

  descriptionEn: string;
  highlightEn: string;

  techStack: string[];
  url?: string;
  repoUrl?: string;
  storeUrl?: string;
  /** Secondary links (privacy policy, terms…) shown under the main buttons. */
  extraLinks?: { label: string; labelEn: string; url: string }[];
  featured?: boolean;
  status?: "workInProgress" | "discontinued" | "experimental" | "completed";
  image?: string;
  images?: string[];
  showInDonate?: boolean;
  category: "website" | "software" | "extension";

  role?: string;
  roleEn?: string;
  /** What it is, in a few words that also fit the page's title: "FunSona: projeto de plataforma de quizzes". */
  type: string;
  typeEn: string;
  year?: string;
  priority?: number;
}

export const projects: Project[] = [
  {
    id: "heartopia-guide",
    name: "Heartopia Guide",
    description:
      "• Construí o heartopia.guide, site de guias do jogo Heartopia, com Next.js App Router e rotas dinâmicas\n" +
      "• Estruturei guias, eventos e páginas indexáveis com foco em SEO e manutenção\n" +
      "• Trabalhei em cache, sitemap, metadados e otimizações para reduzir custo de rotas dinâmicas",
    descriptionEn:
      "• Built heartopia.guide, a guide site for the game Heartopia, with Next.js App Router and dynamic routes\n" +
      "• Structured guides, events and indexable pages with SEO and maintainability in mind\n" +
      "• Worked on caching, sitemap, metadata and optimizations to reduce dynamic route cost",
    techStack: ["Next.js", "TypeScript", "SEO", "App Router"],
    highlight: "Plataforma de conteúdo em produção com arquitetura focada em SEO",
    highlightEn: "Production content platform with SEO-focused architecture",
    url: "https://heartopia.guide/en",
    featured: true,
    status: "completed",
    category: "website",
    role: "Desenvolvedor fullstack solo",
    roleEn: "Solo fullstack developer",
    type: "Site de guias de jogo",
    typeEn: "Game guide site",
    year: "2025-2026",
    priority: 1,
    image: "/projects/heartopia-hero.webp",
    showInDonate: true,
    images: [
      "/projects/heartopia-hero.webp",
      "/projects/heartopiaguide.webp",
      "/projects/heartopia-guide-2.webp",
      "/projects/heartopia-guide-3.webp",
      "/projects/heartopia-guide-4.webp",
    ],
  },
  {
    id: "teste-de-qi",
    name: "Teste de QI - Quiz de Lógica",
    description:
      "• Publiquei na Play Store um app Android de quiz de lógica feito com React Native e Expo\n" +
      "• Montei 3 modos (20, 40 ou 90 questões) sorteadas de um banco de 188, em 5 áreas: raciocínio visual, lógica numérica, semelhanças, vocabulário e compreensão\n" +
      "• Resultado com pontuação estimada, faixa provável, curva da população e desempenho por área\n" +
      "• Funciona offline, sem cadastro, em pt-BR, espanhol e inglês, com anúncios via AdMob",
    descriptionEn:
      "• Shipped an Android logic quiz app to the Play Store, built with React Native and Expo\n" +
      "• Built 3 modes (20, 40 or 90 questions) drawn from a bank of 188, across 5 areas: visual reasoning, numerical logic, similarities, vocabulary and comprehension\n" +
      "• Results with an estimated score, likely range, population curve and per-area breakdown\n" +
      "• Works offline, no sign-up, in Portuguese, Spanish and English, with ads via AdMob",
    techStack: ["React Native", "Expo", "TypeScript", "Android", "AdMob"],
    highlight: "App Android de quiz de lógica e QI — offline, sem cadastro, na Play Store",
    highlightEn: "Android logic and IQ quiz app — offline, no sign-up, on the Play Store",
    storeUrl:
      "https://play.google.com/store/apps/details?id=com.lhdiniz.testeqi&referrer=utm_source%3Dlucashdo.com%26utm_medium%3Dportfolio",
    extraLinks: [
      { label: "Política de privacidade", labelEn: "Privacy policy", url: "/teste-de-qi/privacy" },
      { label: "Termos de uso", labelEn: "Terms of use", url: "/teste-de-qi/terms" },
    ],
    featured: true,
    status: "completed",
    category: "software",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Aplicativo Android",
    typeEn: "Android app",
    year: "2026",
    priority: 2,
    image: "/projects/teste-de-qi-hero.webp",
    images: [
      "/projects/teste-de-qi-hero.webp",
      "/projects/teste-de-qi-2.webp",
      "/projects/teste-de-qi-3.webp",
    ],
  },
  {
    id: "clearcut",
    name: "ClearCut",
    description:
      "• Construí um app desktop para remoção de fundo, processamento em lote e exportação de imagens\n" +
      "• Implementei fluxo local com Tauri, FastAPI, Pillow, rembg e controles de exportação\n" +
      "• Adicionei fila por arquivo, editor de máscara, regras de nomeação e saída em pasta ou ZIP",
    descriptionEn:
      "• Built a desktop app for background removal, batch processing and image exports\n" +
      "• Implemented a local workflow with Tauri, FastAPI, Pillow, rembg and export controls\n" +
      "• Added per-file queue states, mask editor, naming rules and folder/ZIP output",
    techStack: ["Tauri", "Next.js", "TypeScript", "FastAPI", "Image Processing"],
    highlight: "App desktop para processamento de imagens, remoção de fundo e exportação em lote",
    highlightEn: "Desktop image processing app for background removal and batch exports",
    repoUrl: "https://github.com/LucasHenriqueDiniz/clearcut",
    featured: true,
    status: "completed",
    category: "software",
    role: "Desenvolvedor fullstack solo",
    roleEn: "Solo fullstack developer",
    type: "App desktop de remoção de fundo",
    typeEn: "Desktop background removal app",
    year: "2026",
    priority: 5,
    image: "/projects/clearcut.webp",
  },
  {
    id: "dropcut",
    name: "DropCut",
    description:
      "• Desenvolvi um app desktop para compactar e cortar vídeos localmente no Windows com fluxo simples\n" +
      "• Integrei Tauri, Rust e FFmpeg para processar arquivos offline com presets prontos para Discord\n" +
      "• Adicionei recursos de exportação, build de instalador e pipeline de release automatizado no GitHub Actions",
    descriptionEn:
      "• Built a desktop app to compress and trim videos locally on Windows with a simple workflow\n" +
      "• Integrated Tauri, Rust and FFmpeg for fully offline processing with Discord-ready presets\n" +
      "• Added export features, installer builds and an automated GitHub Actions release pipeline",
    techStack: ["Tauri", "Rust", "TypeScript", "React", "FFmpeg"],
    highlight: "App desktop offline para compactação e corte de vídeos com FFmpeg",
    highlightEn: "Offline desktop app for video compression and trimming with FFmpeg",
    url: "https://dropcut.pages.dev",
    repoUrl: "https://github.com/LucasHenriqueDiniz/dropcut",
    featured: true,
    status: "workInProgress",
    category: "software",
    role: "Desenvolvedor fullstack solo",
    roleEn: "Solo fullstack developer",
    type: "App desktop de compressão de vídeo",
    typeEn: "Desktop video compression app",
    year: "2026",
    priority: 4,
    image: "/projects/dropcut-video.webp",
    images: [
      "/projects/dropcut-video.webp",
      "/projects/dropcut-novideo.webp",
      "/projects/dropcut-landing.png",
      "/projects/dropcut-banner.png",
    ],
    showInDonate: true,
  },
  {
    id: "lucas-ui-vault",
    name: "Lucas UI Vault",
    description:
      "• Reuni em um acervo único componentes que eu criei em projetos reais e experimentos paralelos\n" +
      "• Estruturei previews interativos, docs de props, snippets de uso e index navegável por categoria\n" +
      "• Configurei pipeline de deploy separado para publicar a biblioteca sem impactar o portfólio principal",
    descriptionEn:
      "• Consolidated components I built across real projects and side experiments into a single archive\n" +
      "• Structured interactive previews, prop docs, usage snippets and a navigable category index\n" +
      "• Set up an isolated deployment pipeline so the library ships without impacting the main portfolio",
    techStack: ["React", "TypeScript", "Vite", "Framer Motion", "Cloudflare Pages"],
    highlight: "Acervo pessoal de componentes com previews ao vivo, documentação e deploy isolado",
    highlightEn: "Personal component archive with live previews, docs and isolated deployment",
    url: "https://ui.lucashdo.com/",
    repoUrl: "https://github.com/LucasHenriqueDiniz/lucas-ui-database",
    featured: false,
    status: "workInProgress",
    category: "website",
    role: "Desenvolvedor frontend solo",
    roleEn: "Solo frontend developer",
    type: "Biblioteca de componentes de interface",
    typeEn: "UI component library",
    year: "2026",
    priority: 0,
    image: "/projects/lucas-ui-vault.webp",
    images: [
      "/projects/lucas-ui-vault.webp",
      "/projects/uivault-home.png",
      "/gallery/portfolio-character-component.png",
    ],
    showInDonate: false,
  },
  {
    id: "weeb-profile",
    name: "Weeb Profile",
    description:
      "• Construí um sistema de geração dinâmica de SVG para GitHub README com plugins configuráveis\n" +
      "• Integrei GitHub, Last.fm e MyAnimeList para renderizar estatísticas e cards customizados\n" +
      "• Automatizei coleta, geração e publicação via GitHub Actions e armazenamento em Gist/repositório",
    descriptionEn:
      "• Built a dynamic SVG generation system for GitHub READMEs with configurable plugins\n" +
      "• Integrated GitHub, Last.fm and MyAnimeList to render statistics and custom cards\n" +
      "• Automated collection, generation and publishing through GitHub Actions and Gist/repository storage",
    techStack: ["Node.js", "TypeScript", "GitHub Actions", "SVG", "API Integration"],
    highlight: "Geração dinâmica de SVG com plugins, múltiplas APIs e pipeline no GitHub Actions",
    highlightEn: "Dynamic SVG generation with plugins, multiple APIs and GitHub Actions pipeline",
    url: "https://weebprofile-dashboard.pages.dev",
    repoUrl: "https://github.com/LucasHenriqueDiniz/WeebProfile",
    featured: false,
    status: "workInProgress",
    category: "website",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Gerador de cards para README do GitHub",
    typeEn: "GitHub README card generator",
    year: "2024-2026",
    priority: 8,
    image: "/projects/weebprofile-dashboard.jpg",
    images: ["/projects/weebprofile-dashboard.jpg", "/projects/weebprofile.webp"],
    showInDonate: true,
  },
  {
    id: "context-tools",
    name: "Context Tools",
    description:
      "• Publiquei uma extensão VS Code para copiar contexto de código em formato amigável para LLMs\n" +
      "• Implementei cópia de arquivo atual, seleção, editores abertos, arquivos selecionados e árvore do projeto\n" +
      "• Adicionei suporte a Problems/diagnostics, filtros de árvore e formatação em blocos Markdown",
    descriptionEn:
      "• Published a VS Code extension for copying code context in LLM-friendly formats\n" +
      "• Implemented copying for current file, selection, open editors, selected files and project tree\n" +
      "• Added Problems/diagnostics support, tree filters and Markdown block formatting",
    techStack: ["TypeScript", "VS Code API", "Extension"],
    highlight: "Extensão VS Code para copiar contexto de código para LLMs e issues",
    highlightEn: "VS Code extension for copying code context into LLMs and issues",
    url: "https://marketplace.visualstudio.com/items?itemName=lucashenriquediniz.vscode-context-tools",
    repoUrl: "https://github.com/LucasHenriqueDiniz/vscode-context-tools",
    featured: false,
    status: "completed",
    category: "extension",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Extensão VS Code",
    typeEn: "VS Code extension",
    year: "2025",
    priority: 6,
    image: "/projects/contexttools.webp",
    showInDonate: true,
  },
  {
    id: "mannco-enhancer",
    name: "Mannco Enhancer",
    description:
      "• Construí uma extensão Manifest V3 para melhorar fluxos de trading na Mannco.store\n" +
      "• Adicionei overlays, atalhos de inventário, referência de preços externos e calculadoras de lucro\n" +
      "• Implementei toggles por feature, defaults seguros e proteção contra ações destrutivas automáticas",
    descriptionEn:
      "• Built a Manifest V3 extension to improve trading workflows on Mannco.store\n" +
      "• Added overlays, inventory shortcuts, external price references and profit calculators\n" +
      "• Implemented per-feature toggles, safe defaults and protection against destructive automatic actions",
    techStack: ["TypeScript", "Manifest V3", "Browser Extension", "Chrome API"],
    highlight: "Extensão para otimizar trading e navegação na Mannco.store",
    highlightEn: "Browser extension improving trading and navigation on Mannco.store",
    repoUrl: "https://github.com/LucasHenriqueDiniz/mannco-enhancer",
    featured: false,
    status: "completed",
    category: "extension",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Extensão para a Mannco.store",
    typeEn: "Mannco.store browser extension",
    year: "2026",
    priority: 12,
    image: "/projects/mannco-enhancer.webp",
    showInDonate: true,
  },
  {
    id: "instagram-enhancer",
    name: "Instagram Enhancer",
    description:
      "• Construí uma extensão Manifest V3 para adicionar controles avançados ao Instagram Web\n" +
      "• Implementei download de mídia, controles de vídeo, customização visual e filtros de distração\n" +
      "• Adicionei exportação de seguidores/comentários e modo de performance com bloqueio seguro de requests",
    descriptionEn:
      "• Built a Manifest V3 extension that adds advanced controls to Instagram Web\n" +
      "• Implemented media downloads, video controls, visual customization and distraction filters\n" +
      "• Added follower/comment exports and a performance mode with safe request blocking behavior",
    techStack: ["TypeScript", "Manifest V3", "Browser Extension", "Chrome API"],
    highlight: "Extensão para download de mídia, ajustes visuais e controles avançados no Instagram Web",
    highlightEn: "Extension for media downloads, visual tweaks and advanced controls on Instagram Web",
    repoUrl: "https://github.com/LucasHenriqueDiniz/instagram-enhancer",
    featured: false,
    status: "completed",
    category: "extension",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Extensão para o Instagram Web",
    typeEn: "Instagram Web browser extension",
    year: "2026",
    priority: 4,
    image: "/projects/instagram-enhancer.webp",
    showInDonate: true,
  },
  {
    id: "include-gurias",
    name: "Include Gurias",
    description:
      "• Construí uma plataforma institucional fullstack com abordagem de headless CMS customizado\n" +
      "• Implementei autenticação, dashboard administrativo e CRUD para gerenciamento de conteúdo\n" +
      "• Modelei banco no Supabase/PostgreSQL com políticas RLS e camada de cache estratégica",
    descriptionEn:
      "• Built a fullstack institutional platform with a custom headless CMS approach\n" +
      "• Implemented authentication, admin dashboard and CRUD for content management\n" +
      "• Modeled Supabase/PostgreSQL data with RLS policies and a strategic caching layer",
    techStack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL"],
    highlight: "Plataforma institucional fullstack com CMS customizado e dashboard administrativo",
    highlightEn: "Fullstack institutional platform with custom CMS and admin dashboard",
    repoUrl: "https://github.com/include-gurias/includegurias-website",
    featured: false,
    status: "completed",
    category: "website",
    role: "Desenvolvedor fullstack",
    roleEn: "Fullstack developer",
    type: "Site institucional com CMS",
    typeEn: "Institutional website and CMS",
    year: "2024",
    priority: 5,
    image: "/projects/include-gurias.webp",
    images: [
      "/projects/include-gurias.webp",
      "/projects/include-gurias-2.webp",
      "/projects/include-gurias-3.webp",
    ],
  },
  {
    id: "windows-xp-online",
    name: "Windows XP Online",
    description:
      "• Construí uma recriação do Windows XP no navegador com janelas arrastáveis e redimensionáveis\n" +
      "• Implementei estado compartilhado em tempo real usando Firebase\n" +
      "• Recriei interações clássicas de desktop, multitarefa, temas, sons e comportamento visual nostálgico",
    descriptionEn:
      "• Built a Windows XP recreation in the browser with draggable and resizable windows\n" +
      "• Implemented realtime shared state using Firebase\n" +
      "• Recreated classic desktop interactions, multitasking, themes, sounds and nostalgic visual behavior",
    techStack: ["Next.js", "React", "TypeScript", "Firebase"],
    highlight: "Recriação do Windows XP no navegador com janelas e sincronização em tempo real",
    highlightEn: "Browser-based Windows XP recreation with windows and realtime sync",
    url: "https://w-xp-online.web.app/",
    repoUrl: "https://github.com/LucasHenriqueDiniz/windowx-xp-online",
    featured: false,
    status: "experimental",
    category: "website",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Recriação do Windows XP no navegador",
    typeEn: "Browser-based Windows XP recreation",
    year: "2025",
    priority: 13,
    image: "/projects/winxp-desktop.png",
    images: ["/projects/winxp-desktop.png", "/projects/windows_xp_online.webp"],
  },
  {
    id: "simple-overlay-timer",
    name: "Overlay Timer",
    description:
      "• Construí um timer/cronômetro overlay para Windows usando Tauri, React e TypeScript\n" +
      "• Implementei atalhos globais, múltiplos timers, repetições, presets Pomodoro e notificações\n" +
      "• Adicionei customização de posição, monitor, cores, ícones e modo compacto para uso em jogos ou trabalho",
    descriptionEn:
      "• Built a Windows overlay timer/stopwatch using Tauri, React and TypeScript\n" +
      "• Implemented global shortcuts, multiple timers, repeats, Pomodoro presets and notifications\n" +
      "• Added customization for position, monitor, colors, icons and compact mode for games or work",
    techStack: ["Tauri", "React", "TypeScript", "Rust"],
    highlight: "Timer overlay desktop com atalhos globais, presets e notificações",
    highlightEn: "Desktop overlay timer with global shortcuts, presets and notifications",
    repoUrl: "https://github.com/LucasHenriqueDiniz/simple-overlay-timer",
    storeUrl: "https://github.com/LucasHenriqueDiniz/simple-overlay-timer/releases/tag/v0.1.3",
    status: "completed",
    category: "software",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Timer para Windows",
    typeEn: "Windows timer app",
    year: "2025",
    featured: false,
    priority: 9,
    image: "/projects/simple-overlay-timer.webp",
    images: ["/projects/simple-overlay-timer.webp", "/projects/simple-overlay-timer-2.webp"],
  },
  {
    id: "simple-extension-boilerplate",
    name: "Simple Extension Boilerplate",
    description:
      "• Construí um boilerplate reutilizável para extensões Chrome com Manifest V3\n" +
      "• Estruturei popup, options, background, content scripts, i18n, changelog e registry de features\n" +
      "• Adicionei CLI de scaffolding para gerar novas extensões rapidamente a partir do template",
    descriptionEn:
      "• Built a reusable Chrome extension boilerplate with Manifest V3\n" +
      "• Structured popup, options, background, content scripts, i18n, changelog and feature registry\n" +
      "• Added a scaffolding CLI to quickly generate new extensions from the template",
    techStack: ["Manifest V3", "Vite", "React", "TypeScript", "Tailwind"],
    highlight: "Boilerplate Manifest V3 para criar extensões Chrome com menos repetição",
    highlightEn: "Manifest V3 boilerplate for building Chrome extensions with less repetition",
    repoUrl: "https://github.com/LucasHenriqueDiniz/simple-extension-boilerplate",
    status: "completed",
    category: "extension",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Modelo de extensão Chrome",
    typeEn: "Chrome extension template",
    year: "2026",
    priority: 11,
    image: "/projects/simple-extension-boilerplate.webp",
  },
  {
    id: "resgate-rs",
    name: "Resgate RS",
    description:
      "• Construí uma plataforma para cadastro e busca de pessoas desaparecidas durante a tragédia no RS\n" +
      "• Implementei fluxo de registro, consulta e atualização usando Next.js e Supabase\n" +
      "• Disponibilizei o projeto como iniciativa open-source para resposta comunitária emergencial\n" +
      "• Sem ambiente de produção ativo: a emergência passou e o deploy foi desligado — o código segue aberto no repositório",
    descriptionEn:
      "• Built a platform for registering and searching missing people during the RS tragedy\n" +
      "• Implemented registration, lookup and update flows using Next.js and Supabase\n" +
      "• Open-sourced the project as a community emergency response initiative\n" +
      "• No live production environment: the emergency passed and the deployment was shut down — the code remains open in the repository",
    techStack: ["Next.js", "TypeScript", "Supabase"],
    highlight: "Plataforma emergencial de desaparecidos no RS — sem produção ativa, código aberto no repositório",
    highlightEn: "RS missing-people emergency platform — no live production, source open in the repository",
    repoUrl: "https://github.com/BotsChannel/resgate-rs",
    featured: false,
    status: "completed",
    category: "website",
    role: "Desenvolvedor fullstack",
    roleEn: "Fullstack developer",
    type: "Plataforma de busca de desaparecidos",
    typeEn: "Missing people search platform",
    year: "2024",
    priority: 12,
    image: "/projects/resgate-rs.webp",
    images: ["/projects/resgate-rs.webp", "/projects/resgate-rs-2.webp"],
  },
  {
    id: "comunica-mulher",
    name: "ComunicaMulher",
    description:
      "• Construí um sistema de denúncias com fluxo de triagem, moderação e dashboard administrativo\n" +
      "• Implementei validação, sanitização de dados, filtros e visualização de registros\n" +
      "• Modelei Supabase RLS e PostgreSQL para separar permissões públicas e administrativas",
    descriptionEn:
      "• Built a complaint system with intake, moderation and admin dashboard workflow\n" +
      "• Implemented validation, data sanitization, filters and record visualization\n" +
      "• Modeled Supabase RLS and PostgreSQL to separate public and admin permissions",
    techStack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL"],
    highlight: "Sistema de denúncias com moderação, filtros e dashboard administrativo",
    highlightEn: "Complaint management system with moderation, filters and admin dashboard",
    url: "https://reclame-mulher.vercel.app/",
    status: "workInProgress",
    category: "website",
    role: "Desenvolvedor fullstack",
    roleEn: "Fullstack developer",
    type: "Sistema de denúncias",
    typeEn: "Complaint management system",
    year: "2025",
    priority: 14,
    image: "/projects/comunicamulher-hero.jpg",
    images: [
      "/projects/comunicamulher-hero.jpg",
      "/projects/comunicamulher.webp",
      "/projects/comunica-mulher-2.webp",
      "/projects/comunica-mulher-3.webp",
    ],
  },
  {
    id: "itemmarketcap",
    name: "ItemMarketCap",
    description:
      "• Construí uma plataforma de análise para mercado de itens Steam com múltiplas integrações\n" +
      "• Implementei coleta, normalização e agregação de dados de preços\n" +
      "• Adicionei cache com Redis para métricas agregadas e consultas recorrentes",
    descriptionEn:
      "• Built an analytics platform for Steam item markets with multiple integrations\n" +
      "• Implemented price data collection, normalization and aggregation\n" +
      "• Added Redis caching for aggregated metrics and repeated queries",
    techStack: ["Next.js", "TypeScript", "API Integration", "Redis", "Data Processing"],
    highlight: "Analytics de mercado Steam com coleta de dados, normalização e cache Redis",
    highlightEn: "Steam market analytics with data collection, normalization and Redis caching",
    url: "https://item-marketcap.vercel.app/",
    featured: false,
    status: "workInProgress",
    category: "website",
    role: "Desenvolvedor fullstack solo",
    roleEn: "Solo fullstack developer",
    type: "Análise do mercado Steam",
    typeEn: "Steam market analytics",
    year: "2025",
    priority: 15,
    image: "/projects/itemmarketcap-hero.png",
    images: [
      "/projects/itemmarketcap-hero.png",
      "/projects/itemmarketcap.webp",
      "/projects/item-market-cap-2.webp",
      "/projects/item-market-cap-3.webp",
    ],
  },
  {
    id: "botschannel",
    name: "BotsChannel",
    description:
      "• Construí uma base SaaS serverless para automação de chatbots multi-canal\n" +
      "• Modelei arquitetura com AWS Lambda, processamento assíncrono e webhooks customizados\n" +
      "• Integrei APIs de mensageria para fluxos em WhatsApp, Telegram e Instagram",
    descriptionEn:
      "• Built a serverless SaaS base for multi-channel chatbot automation\n" +
      "• Designed architecture with AWS Lambda, async processing and custom webhooks\n" +
      "• Integrated messaging APIs for WhatsApp, Telegram and Instagram workflows",
    techStack: ["Node.js", "TypeScript", "AWS Lambda", "PostgreSQL", "API Integration"],
    highlight: "SaaS serverless para automação de chatbots multi-canal",
    highlightEn: "Serverless SaaS for multi-channel chatbot automation",
    url: "https://botschannel-showcase.pages.dev/",
    repoUrl: "https://github.com/LucasHenriqueDiniz/botschannel",
    status: "discontinued",
    category: "software",
    role: "Desenvolvedor fullstack",
    roleEn: "Fullstack developer",
    type: "SaaS de automação de chatbots",
    typeEn: "Chatbot automation SaaS",
    year: "2024",
    priority: 16,
    image: "/projects/botschannel-hero.png",
    images: [
      "/projects/botschannel-hero.png",
      "/projects/bots-channel.webp",
      "/projects/bots-channel-2.webp",
    ],
  },
  {
    id: "hypixel-daily-skip",
    name: "Hypixel Daily Skip",
    description:
      "• Publiquei uma extensão Manifest V3 para automatizar etapas repetitivas do reward diário do Hypixel\n" +
      "• Implementei auto-skip, hover automático de cartas e popup com toggles por automação\n" +
      "• Adicionei i18n, build de release, empacotamento ZIP e artefatos via GitHub Actions",
    descriptionEn:
      "• Published a Manifest V3 extension to automate repetitive steps in the Hypixel daily reward flow\n" +
      "• Implemented auto-skip, automatic reward card hover and a popup with per-automation toggles\n" +
      "• Added i18n, release builds, ZIP packaging and artifacts through GitHub Actions",
    techStack: ["TypeScript", "Manifest V3", "Browser Extension", "i18n"],
    highlight: "Extensão Chrome para simplificar o fluxo de daily reward do Hypixel",
    highlightEn: "Chrome extension that simplifies the Hypixel daily reward flow",
    repoUrl: "https://github.com/LucasHenriqueDiniz/hypixel-daily-skip",
    status: "completed",
    category: "extension",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Extensão Chrome para o Hypixel",
    typeEn: "Hypixel Chrome extension",
    year: "2026",
    priority: 18,
    image: "/projects/hypixel-auto-join.webp",
  },
  {
    id: "funsona",
    name: "FunSona",
    description:
      "• Construí uma plataforma de quizzes SEO-first para criar, jogar e compartilhar quizzes de trivia e personalidade\n" +
      "• Estruturei monorepo com Astro + React no frontend e API Hono em Cloudflare Workers, com auth via Clerk\n" +
      "• Implementei gamificação (XP, streaks, leaderboards, achievements), busca full-text em Postgres e premium via Stripe",
    descriptionEn:
      "• Built an SEO-first quiz platform for creating, playing and sharing trivia and personality quizzes\n" +
      "• Structured a monorepo with Astro + React frontend and a Hono API on Cloudflare Workers, with Clerk auth\n" +
      "• Implemented gamification (XP, streaks, leaderboards, achievements), Postgres full-text search and Stripe premium",
    techStack: ["Astro", "React", "TypeScript", "Hono", "Cloudflare Workers", "Supabase", "Stripe"],
    highlight: "Plataforma de quizzes SEO-first com gamificação e monetização — sucessora do QuizHub",
    highlightEn: "SEO-first quiz platform with gamification and monetization — successor to QuizHub",
    url: "https://funsona.com/",
    repoUrl: "https://github.com/LucasHenriqueDiniz/funsona",
    featured: true,
    status: "workInProgress",
    category: "website",
    role: "Desenvolvedor fullstack solo",
    roleEn: "Solo fullstack developer",
    type: "Plataforma de quizzes",
    typeEn: "Quiz platform",
    year: "2025-2026",
    priority: 2,
    image: "/projects/funsona.webp",
    images: [
      "/projects/funsona.webp",
      "/projects/funsona-explore.png",
      "/projects/funsona-quiz.jpg",
      "/projects/funsona-leaderboard.png",
    ],
  },
  {
    id: "koto-by-pingo", // the old name: the id is the public address
    name: "Pingo Japonês",
    description:
      "• Desenvolvi uma app interativa de aprendizado de japonês com 7 modos de treinamento (Hiragana, Katakana, Kanji, vocabulário)\n" +
      "• Implementei simulados JLPT, rastreamento de progresso e interface responsiva com Framer Motion\n" +
      "• Otimizei performance com Vite, TypeScript strict e deploy em Cloudflare Pages",
    descriptionEn:
      "• Built an interactive Japanese learning app with 7 training modes (Hiragana, Katakana, Kanji, vocabulary)\n" +
      "• Implemented JLPT mock exams, progress tracking and responsive UI with Framer Motion\n" +
      "• Optimized performance with Vite, strict TypeScript and Cloudflare Pages deployment",
    techStack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Framer Motion"],
    highlight: "Plataforma de aprendizado de japonês com múltiplos modos de treinamento",
    highlightEn: "Japanese learning platform with multiple training modes",
    url: "https://japones.pingoestudos.com/",
    repoUrl: "https://github.com/LucasHenriqueDiniz/koto-by-pingo",
    featured: false,
    status: "completed",
    category: "website",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "App para aprender japonês",
    typeEn: "Japanese learning app",
    year: "2025-2026",
    priority: 5,
    image: "/projects/koto-by-pingo.png",
    images: [
      "/projects/koto-by-pingo.png",
      "/projects/koto-home.png",
      "/projects/koto-vocab.png",
      "/projects/koto-simulados.png",
      "/projects/koto-escuta.png",
    ],
  },
  {
    id: "tubetrace",
    name: "TubeTrace",
    description:
      "• Criei um analisador de histórico do YouTube com processamento 100% local no navegador\n" +
      "• Implementei 8 arcétipos de personalidade de visualização, mapas de calor (horário/diário/mensal/anual) e detecção de binges\n" +
      "• Adicionei suporte multi-idiomas (EN, PT, ES, FR, DE, IT), exportação de arquivos e modo demo com Recharts",
    descriptionEn:
      "• Built a YouTube watch history analyzer with 100% local browser-side processing\n" +
      "• Implemented 8 viewing personality archetypes, heatmaps (hourly/daily/monthly/yearly) and binge detection\n" +
      "• Added multilingual support (EN, PT, ES, FR, DE, IT), file export and demo mode with Recharts",
    techStack: ["React", "TypeScript", "Vite", "Recharts", "Framer Motion"],
    highlight: "Analisador de histórico do YouTube com processamento totalmente local",
    highlightEn: "Privacy-focused YouTube history analyzer with local processing",
    repoUrl: "https://github.com/LucasHenriqueDiniz/tubetrace",
    featured: true,
    status: "completed",
    category: "website",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Analisador de histórico do YouTube",
    typeEn: "YouTube history analyzer",
    year: "2025-2026",
    priority: 8,
    image: "/projects/tubetrace.png",
    images: ["/projects/tubetrace.png", "/projects/tubetrace2.png", "/projects/tubetrace3.png"],
  },
  {
    id: "small-web-apps",
    name: "Small Web Apps",
    description:
      "• Compilei uma coleção de 136+ ferramentas gratuitas de navegador (JSON formatter, JWT decoder, ferramentas PDF, processamento de imagens, utilidades do YouTube)\n" +
      "• Implementei arquitetura com Astro + React, processamento 100% local e interface intuitiva\n" +
      "• Otimizei para performance, acessibilidade e SEO com Tailwind CSS e deploy em Cloudflare Pages",
    descriptionEn:
      "• Compiled a collection of 136+ free browser-based tools (JSON formatter, JWT decoder, PDF tools, image processing, YouTube utilities)\n" +
      "• Implemented Astro + React architecture with 100% local processing and intuitive UI\n" +
      "• Optimized for performance, accessibility and SEO with Tailwind CSS and Cloudflare Pages deployment",
    techStack: ["Astro", "React", "TypeScript", "Tailwind CSS"],
    highlight: "Coleção de ferramentas web gratuitas sem contas, uploads ou servidores",
    highlightEn: "Free web tools collection - no accounts, uploads, or servers",
    url: "https://smallwebapps.com/",
    repoUrl: "https://github.com/LucasHenriqueDiniz/smallwebapps",
    featured: true,
    status: "completed",
    category: "website",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Coleção de ferramentas web gratuitas",
    typeEn: "Free web tools collection",
    year: "2025-2026",
    priority: 6,
    image: "/projects/smallwebapps-hero.webp",
    images: [
      "/projects/smallwebapps-hero.webp",
      "/projects/smallwebapps-apps.png",
      "/projects/smallwebapps.png",
      "/projects/smallwebapps2.png",
      "/projects/smallwebapps3.png",
    ],
  },
  {
    id: "calculebrasil",
    name: "Calcule Brasil",
    description:
      "• Desenvolvi um hub de 12 calculadoras brasileiras (custos de carro, vida solo, eletricidade, IRPF, INSS autônomo, CLT vs PJ)\n" +
      "• Estruturei 15 artigos de blog, 4 comparativos lado-a-lado, 6 páginas institucionais com otimização SEO completa\n" +
      "• Implementei com React, TanStack Start e deploy em Cloudflare Workers com performance de edge computing",
    descriptionEn:
      "• Developed a hub of 12 Brazilian calculators (car costs, solo living, electricity, IRPF, autonomous INSS, CLT vs PJ)\n" +
      "• Structured 15 blog articles, 4 side-by-side comparisons, 6 institutional pages with complete SEO optimization\n" +
      "• Implemented with React, TanStack Start and Cloudflare Workers deployment with edge computing performance",
    techStack: ["React", "TypeScript", "TanStack Start", "Cloudflare Workers"],
    highlight: "12 calculadoras interativas para decisões financeiras no Brasil",
    highlightEn: "12 interactive calculators for financial decisions in Brazil",
    url: "https://calculebrasil.com/",
    repoUrl: "https://github.com/LucasHenriqueDiniz/calculadoras-brasil",
    featured: true,
    status: "completed",
    category: "website",
    role: "Desenvolvedor fullstack",
    roleEn: "Fullstack developer",
    type: "Calculadoras financeiras do Brasil",
    typeEn: "Brazilian financial calculator",
    year: "2025-2026",
    priority: 7,
    image: "/projects/calculebrasil-hero.webp",
    images: [
      "/projects/calculebrasil-hero.webp",
      "/projects/calculebrasil.png",
      "/projects/calculebrasil-2.png",
    ],
  },
  {
    id: "tglinks",
    name: "TG Links",
    description:
      "• Criei um diretório de grupos e canais públicos do Telegram em inglês e português, com rankings por membros e atividade\n" +
      "• Dividi o projeto em três partes: site em Astro com SSR em Cloudflare Workers, API em um Worker separado e um coletor em Python com Telethon\n" +
      "• Mantenho uma política de catálogo que recusa conteúdo adulto, com um monitor diário que confere o sitemap e as páginas indexáveis",
    descriptionEn:
      "• Built a directory of public Telegram groups and channels in English and Portuguese, ranked by members and activity\n" +
      "• Split the project in three: an Astro site with SSR on Cloudflare Workers, an API on its own Worker and a Python collector built on Telethon\n" +
      "• Keep a catalog policy that refuses adult content, with a daily monitor that checks the sitemap and the indexable pages",
    techStack: ["Astro", "TypeScript", "Cloudflare Workers", "Python", "PostgreSQL"],
    highlight: "Diretório de comunidades públicas do Telegram, em inglês e português",
    highlightEn: "Directory of public Telegram communities, in English and Portuguese",
    url: "https://tglinks.net/",
    status: "workInProgress",
    category: "website",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Diretório de grupos do Telegram",
    typeEn: "Telegram group directory",
    year: "2026",
    priority: 11,
  },
  {
    id: "adsense-site-auditor",
    name: "AdSense Site Auditor",
    description:
      "• Criei um Skill do Claude Code que avalia sites contra critérios de elegibilidade do Google AdSense\n" +
      "• Implementei 73 verificações de requisitos da documentação oficial, crawling de sites com controle de profundidade e validação SEO técnica\n" +
      "• Adicionei 6 modos de auditoria (pré-aplicação, pós-rejeição, verificação, análise de repo, geração de tarefas, health checks)",
    descriptionEn:
      "• Created a Claude Code skill that evaluates websites against Google AdSense eligibility criteria\n" +
      "• Implemented 73 requirement checks from official documentation, site crawling with depth control and technical SEO validation\n" +
      "• Added 6 audit modes (pre-application, post-rejection, verification, repo analysis, task generation, health checks)",
    techStack: ["Python", "Claude Code", "Web Scraping"],
    highlight: "Auditor de elegibilidade do AdSense alimentado por Claude",
    highlightEn: "Claude-powered AdSense eligibility auditor",
    repoUrl: "https://github.com/LucasHenriqueDiniz/adsense-site-auditor",
    status: "completed",
    category: "software",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Skill do Claude Code",
    typeEn: "Claude Code skill",
    year: "2025-2026",
    priority: 10,
    image: "/projects/adsense-site-auditor.png",
  },
  {
    id: "arca",
    name: "Arca",
    description:
      "• Plataforma web moderna construída com foco em experiência do usuário e performance\n" +
      "• Implementei com React, TypeScript e deploy em Cloudflare Pages\n" +
      "• Arquitetura escalável e componentes reutilizáveis",
    descriptionEn:
      "• Modern web platform built with focus on user experience and performance\n" +
      "• Implemented with React, TypeScript and Cloudflare Pages deployment\n" +
      "• Scalable architecture and reusable components",
    techStack: ["React", "TypeScript", "Cloudflare Pages"],
    highlight: "Aplicação web moderna com arquitetura escalável",
    highlightEn: "Modern web application with scalable architecture",
    url: "https://arca-web.pages.dev/",
    status: "completed",
    category: "website",
    role: "Desenvolvedor fullstack",
    roleEn: "Fullstack developer",
    type: "Aplicação web",
    typeEn: "Web application",
    year: "2025",
    priority: 11,
    image: "/projects/arca.png",
    images: ["/projects/arca.png", "/projects/arca-2.png", "/projects/arca-3.png"],
  },
  {
    id: "argo-studios",
    name: "Argo Studios",
    description:
      "• Cuidei do design e do frontend de um estúdio indie de games que fundei com o Gabriel em 2024\n" +
      "• Assinei a camada de interface dos três projetos: Date! (visual novel de romance mobile), Tidehollow (dungeon crawler roguelite) e Sora Engine (editor de visual novel desktop)\n" +
      "• Construí o site do estúdio com estética pixel art, animações de scroll e páginas de cada projeto\n" +
      "• O estúdio encerrou em 2025 e o site segue no ar como arquivo do que construímos",
    descriptionEn:
      "• Led design and frontend for an indie game studio I co-founded with Gabriel in 2024\n" +
      "• Owned the interface layer across all three projects: Date! (mobile romance visual novel), Tidehollow (roguelite dungeon crawler) and Sora Engine (desktop visual novel editor)\n" +
      "• Built the studio site with a pixel-art aesthetic, scroll animations and per-project pages\n" +
      "• The studio wrapped up in 2025 and the site remains online as an archive of what we built",
    techStack: ["React", "TypeScript", "Cloudflare Pages", "UI Design", "Pixel Art"],
    highlight: "Estúdio indie de games que co-fundei — site-arquivo dos três projetos que enviamos",
    highlightEn: "Indie game studio I co-founded — archive site of the three projects we shipped",
    url: "https://argo-studios.pages.dev",
    status: "discontinued",
    category: "website",
    role: "Co-fundador · design e frontend",
    roleEn: "Co-founder · design and frontend",
    type: "Site de estúdio de jogos indie",
    typeEn: "Indie game studio website",
    year: "2024-2025",
    priority: 9,
    image: "/projects/argo-studios-hero.png",
    images: [
      "/projects/argo-studios-hero.png",
      "/projects/argo-studios.png",
      "/projects/argo-studios-2.png",
      "/projects/argo-studios-3.png",
    ],
  },
  {
    id: "gocronometer-mcp",
    name: "Cronometer MCP",
    description:
      "• Construí um servidor MCP (Model Context Protocol) local para automação do Cronometer e integração com assistentes de IA\n" +
      "• Implementei rastreamento de nutrição, cálculo de macros, registro de peso e dados de exercícios\n" +
      "• Estruturei com Go e protocolo stdio MCP para comunicação com Claude e outros assistentes",
    descriptionEn:
      "• Built a local MCP (Model Context Protocol) server for Cronometer automation and AI assistant integration\n" +
      "• Implemented nutrition tracking, macro calculation, weight logging and exercise data management\n" +
      "• Structured with Go and stdio MCP protocol for communication with Claude and other AI assistants",
    techStack: ["Go", "MCP", "CLI"],
    highlight: "Servidor MCP para automação de nutrição com assistentes de IA",
    highlightEn: "MCP server for nutrition automation with AI assistants",
    repoUrl: "https://github.com/LucasHenriqueDiniz/gocronometer-mcp",
    status: "completed",
    category: "software",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Servidor MCP de nutrição",
    typeEn: "Nutrition MCP server",
    year: "2025-2026",
    priority: 12,
    image: "/projects/gocronometer-mcp.png",
  },
  {
    id: "jikan-edge",
    name: "Jikan Edge",
    description:
      "• Construí uma API REST de anime/mangá com paridade funcional com o Jikan, rodando inteira em Cloudflare Workers\n" +
      "• Implementei 97 rotas cobrindo 96 dos 100 endpoints do Jikan v4, com cache em D1, stale fallback e rate limiting por IP\n" +
      "• Escrevi testes de contrato por rota, benchmarks de parser e setup de self-hosting com um comando",
    descriptionEn:
      "• Built an anime/manga REST API with functional parity with Jikan, running entirely on Cloudflare Workers\n" +
      "• Implemented 97 routes covering 96 of Jikan v4's 100 endpoints, with D1 caching, stale fallback and per-IP rate limiting\n" +
      "• Wrote per-route contract tests, parser benchmarks and one-command self-hosting setup",
    techStack: ["Cloudflare Workers", "TypeScript", "D1", "REST API", "Web Scraping"],
    highlight: "API de dados do MyAnimeList servida na edge com cache D1 — alimenta este próprio portfólio",
    highlightEn: "MyAnimeList data API served at the edge with D1 caching — powers this very portfolio",
    url: "https://jikan.lucashdo.com",
    repoUrl: "https://github.com/LucasHenriqueDiniz/jikan-edge",
    featured: true,
    status: "completed",
    category: "software",
    role: "Desenvolvedor backend solo",
    roleEn: "Solo backend developer",
    type: "API de anime e mangá",
    typeEn: "Anime and manga API",
    year: "2026",
    priority: 3,
    image: "/projects/jikan-edge.webp",
    images: ["/projects/jikan-edge.webp", "/projects/jikan-edge-docs.png"],
  },
  {
    id: "word-genie",
    name: "Word Genie",
    description:
      "• Construí um solver de palavras em tempo real para Gartic Phone e Guess The Build com resposta em milissegundos\n" +
      "• Curei dicionários com 26 mil+ palavras em 5 idiomas (PT, EN, ES, FR, IT) com i18n completo e hreflang\n" +
      "• Implementei com Astro + React islands para JS mínimo, Lighthouse 95+ e Core Web Vitals verdes",
    descriptionEn:
      "• Built a real-time word solver for Gartic Phone and Guess The Build with millisecond responses\n" +
      "• Curated dictionaries with 26k+ words across 5 languages (PT, EN, ES, FR, IT) with full i18n and hreflang\n" +
      "• Implemented with Astro + React islands for minimal JS, Lighthouse 95+ and green Core Web Vitals",
    techStack: ["Astro", "React", "TypeScript", "Tailwind CSS", "Cloudflare Pages"],
    highlight: "Solver de palavras multilíngue com pattern matching instantâneo no navegador",
    highlightEn: "Multilingual word solver with instant in-browser pattern matching",
    url: "https://wordgenie.lucashdo.com",
    repoUrl: "https://github.com/LucasHenriqueDiniz/word-genie",
    status: "completed",
    category: "website",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Solucionador de jogos de palavras",
    typeEn: "Word game solver",
    year: "2026",
    priority: 10,
    image: "/projects/word-genie-hero.png",
    images: [
      "/projects/word-genie-hero.png",
      "/projects/word-genie-gartic.png",
      "/projects/word-genie-gtb.png",
      "/projects/word-genie.png",
    ],
  },
  {
    id: "sounddeck", // the old name: the id is the public address
    name: "Chimer",
    description:
      "• Construí um seletor de esquemas de som para Windows 10/11: escolha um pack, ouça a prévia e aplique\n" +
      "• Incluí os esquemas clássicos do XP, Vista e 7 mais dois originais, com editor evento a evento\n" +
      "• Implementei backup automático do esquema atual antes de cada aplicação, tornando toda mudança reversível\n" +
      "• Escrevi a escrita no registro do Windows em Rust via Tauri, com landing page bilíngue PT/EN",
    descriptionEn:
      "• Built a sound scheme picker for Windows 10/11: choose a pack, hear the preview, apply it\n" +
      "• Included the classic XP, Vista and 7 schemes plus two originals, with a per-event editor\n" +
      "• Implemented automatic backup of the current scheme before each apply, making every change reversible\n" +
      "• Wrote the Windows registry layer in Rust through Tauri, with a bilingual PT/EN landing page",
    techStack: ["Tauri", "Rust", "React", "TypeScript", "Windows Registry"],
    highlight: "Troca os sons do Windows por packs do XP, Vista e 7 — com prévia e backup reversível",
    highlightEn: "Swaps Windows sounds for XP, Vista and 7 packs — with preview and reversible backup",
    url: "https://chimer.lucashdo.com/",
    repoUrl: "https://github.com/LucasHenriqueDiniz/chimer",
    status: "workInProgress",
    category: "software",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Trocador de sons do Windows",
    typeEn: "Windows sound scheme changer",
    year: "2026",
    priority: 16,
    image: "/projects/sounddeck.png",
  },
  {
    id: "bento-portfolio",
    name: "Bento Portfolio",
    description:
      "• Construí este portfólio em estilo bento com React, Vite e Cloudflare Pages Functions\n" +
      "• Integrei GitHub, ListenBrainz, MyAnimeList (via Jikan Edge), Steam e Lyfta server-side com cache em KV\n" +
      "• Adicionei currículo em PDF e i18n PT/EN",
    descriptionEn:
      "• Built this bento-style portfolio with React, Vite and Cloudflare Pages Functions\n" +
      "• Integrated GitHub, ListenBrainz, MyAnimeList (via Jikan Edge), Steam and Lyfta server-side with KV caching\n" +
      "• Added PDF resume generation and PT/EN i18n",
    techStack: ["React", "Vite", "TypeScript", "Tailwind CSS", "Cloudflare Pages Functions"],
    highlight: "Este site: cards bento com integrações ao vivo e backend serverless",
    highlightEn: "This site: bento cards with live integrations and a serverless backend",
    url: "https://lucashdo.com/",
    repoUrl: "https://github.com/LucasHenriqueDiniz/bento-portifolio",
    status: "completed",
    category: "website",
    role: "Desenvolvedor fullstack solo",
    roleEn: "Solo fullstack developer",
    type: "Site de portfólio",
    typeEn: "Portfolio website",
    year: "2025-2026",
    priority: 14,
    image: "/projects/bento-portfolio.jpg",
  },
];

export const featuredProjects = projects
  .filter((project) => project.featured)
  .sort((a, b) => (a.priority ?? 999) - (b.priority ?? 999))
  .slice(0, 9);
