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
  /** The organization on GitHub, for a project whose code is not open: it is no repository. */
  orgUrl?: string;
  storeUrl?: string;
  /** Of a program to install: its last version, how large its installer is, and whether Windows warns that its installer is not signed. */
  release?: { version: string; size: string; system: string; systemEn: string; license: string; isUnsigned?: boolean };
  /** Secondary links (privacy policy, terms, a project of the same team…) shown under the main buttons. */
  extraLinks?: { label: string; labelEn: string; url: string }[];
  featured?: boolean;
  status?: "workInProgress" | "discontinued" | "experimental" | "completed";
  image?: string;
  images?: string[];
  /** The name of its picture in previews/, when it is not the id. Who shows a link keeps a copy by address, so a new picture gets a new name. */
  preview?: string;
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
      "• Construí o heartopia.guide, guia do jogo Heartopia com o mapa da ilha, receitas, criaturas, personagens e o que falta colecionar\n" +
      "• Refiz em React com Vite o site que era em Next.js, com cada página já pronta no HTML e entregue pelo Cloudflare Pages\n" +
      "• Organizei mais de 1.000 itens em dados tipados, sem consultar um banco para abrir uma página",
    descriptionEn:
      "• Built heartopia.guide, a guide to the game Heartopia with the island map, recipes, creatures, characters and what is left to collect\n" +
      "• Rebuilt in React with Vite a site that was in Next.js, with every page ready in the HTML and served by Cloudflare Pages\n" +
      "• Organized over 1,000 items as typed data, with no database query to open a page",
    techStack: ["React", "TypeScript", "Vite", "Leaflet", "Cloudflare Pages"],
    highlight: "Mapa da ilha, receitas, criaturas e o que falta colecionar no jogo Heartopia",
    highlightEn: "Island map, recipes, creatures and collection tracker for the game Heartopia",
    url: "https://heartopia.guide/",
    featured: true,
    status: "completed",
    category: "website",
    role: "Desenvolvedor fullstack solo",
    roleEn: "Solo fullstack developer",
    type: "Site de guias de jogo",
    typeEn: "Game guide site",
    year: "2025-2026",
    priority: 1,
    showInDonate: true,
    image: "/projects/heartopia-home.webp",
    images: [
      "/projects/heartopia-home.webp",
      "/projects/heartopia-map.webp",
      "/projects/heartopia-npcs.webp",
      "/projects/heartopia-tracker.webp",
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
      { label: "Página do app", labelEn: "App page", url: "/apps/teste-de-qi" },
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
      "• Fiz um programa grátis para Windows: botão direito no vídeo, 20 MB, e ele cabe no Discord, sem abrir editor\n" +
      "• O vídeo pronto já sai copiado, e o original fica como estava. Vários vídeos entram na fila\n" +
      "• Também corta, tira o som e faz outros tamanhos, com a tela em português, inglês ou espanhol\n" +
      "• Tudo acontece no PC, com Rust e FFmpeg: sem conta, e o vídeo não vai para a internet. O código é aberto\n" +
      "• Não é um produto do Discord",
    descriptionEn:
      "• Made a free Windows program: right-click the video, pick 20 MB, and it fits Discord, with no editor to open\n" +
      "• The finished video is already copied, and the original stays as it was. Several videos wait in line\n" +
      "• It also trims, drops the sound and makes other sizes, with the screen in English, Portuguese or Spanish\n" +
      "• Everything happens on the PC, with Rust and FFmpeg: no account, and the video never goes online. The code is open\n" +
      "• Not a product of Discord",
    techStack: ["Tauri", "Rust", "TypeScript", "React", "FFmpeg"],
    highlight: "Deixa o vídeo no tamanho que o Discord aceita, com o botão direito do Windows",
    highlightEn: "Right-click a video on Windows and make it fit Discord",
    url: "https://dropcut.pages.dev",
    storeUrl: "https://github.com/LucasHenriqueDiniz/dropcut/releases/latest/download/DropCut-setup.exe",
    repoUrl: "https://github.com/LucasHenriqueDiniz/dropcut",
    release: { version: "0.3.0", size: "32 MB", system: "Windows 10 e 11", systemEn: "Windows 10 and 11", license: "MIT", isUnsigned: true },
    featured: true,
    status: "completed",
    category: "software",
    role: "Desenvolvedor fullstack solo",
    roleEn: "Solo fullstack developer",
    type: "App desktop de compressão de vídeo",
    typeEn: "Desktop video compression app",
    year: "2026",
    priority: 4,
    image: "/projects/dropcut/pt-start.webp",
    images: [
      "/projects/dropcut/pt-start.webp",
      "/projects/dropcut/pt-click.webp",
      "/projects/dropcut/pt-wait.webp",
      "/projects/dropcut/pt-send.webp",
      "/projects/dropcut/pt-menu.webp",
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
    repoUrl: "https://github.com/LucasHenriqueDiniz/ui-vault",
    featured: false,
    status: "workInProgress",
    category: "website",
    role: "Desenvolvedor frontend solo",
    roleEn: "Solo frontend developer",
    type: "Biblioteca de componentes de interface",
    typeEn: "UI component library",
    year: "2026",
    priority: 0,
    showInDonate: false,
    image: "/projects/uivault-index.webp",
    images: [
      "/projects/uivault-index.webp",
      "/projects/uivault-timeline.webp",
      "/projects/uivault-button.webp",
      "/gallery/portfolio-character-component.png",
    ],
  },
  {
    id: "weeb-profile",
    name: "Weeb Profile",
    description:
      "• Criei um painel que monta um card com o seu código, anime, jogos e música para o README do GitHub, sem Action nem YAML\n" +
      "• Escrevi 20 plugins com mais de 100 seções, com dados de GitHub, MyAnimeList, ListenBrainz, Steam e Duolingo\n" +
      "• Gero cada SVG com React em um Cloudflare Worker, sem navegador, e atualizo todos sozinho a cada dia",
    descriptionEn:
      "• Built a dashboard that makes a card with your code, anime, games and music for the GitHub README, with no Action and no YAML\n" +
      "• Wrote 20 plugins with over 100 sections, fed by GitHub, MyAnimeList, ListenBrainz, Steam and Duolingo\n" +
      "• Render each SVG with React in a Cloudflare Worker, with no browser, and refresh all of them every day",
    techStack: ["React", "TypeScript", "Cloudflare Workers", "D1", "SVG"],
    highlight: "O seu código, anime, jogos e música em um card no README do GitHub",
    highlightEn: "Your code, anime, games and music on a card in your GitHub README",
    url: "https://weebprofile-dashboard.pages.dev",
    repoUrl: "https://github.com/LucasHenriqueDiniz/WeebProfile",
    featured: false,
    status: "workInProgress",
    category: "website",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Cards para README do GitHub",
    typeEn: "GitHub README card generator",
    year: "2024-2026",
    priority: 8,
    showInDonate: true,
    image: "/projects/weebprofile-home.webp",
    images: [
      "/projects/weebprofile-home.webp",
      "/projects/weebprofile-plugins.webp",
      "/projects/weebprofile-github.webp",
    ],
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
    repoUrl: "https://github.com/LucasHenriqueDiniz/windows-xp-online",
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
      "• Construí um timer e cronômetro que fica por cima das outras janelas do Windows, com atalhos globais, presets e notificações\n" +
      "• Implementei atalhos globais, múltiplos timers, repetições, presets Pomodoro e notificações\n" +
      "• Adicionei customização de posição, monitor, cores, ícones e modo compacto para uso em jogos ou trabalho",
    descriptionEn:
      "• Built a timer and stopwatch that stays on top of your other windows on Windows, with global shortcuts, presets and notifications\n" +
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
    extraLinks: [{ label: "Da mesma equipe: BotsChannel", labelEn: "By the same team: BotsChannel", url: "/projects/botschannel" }],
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
      "• Construí o site em que mulheres atingidas por obras de infraestrutura registram denúncias e acompanham a resposta da empresa responsável\n" +
      "• Validei os dados de cada formulário e montei listas com filtros e um painel em que a administração verifica empresas e atende pedidos de senha\n" +
      "• Modelei o banco em PostgreSQL e separei no servidor o que pessoa, empresa e administração podem fazer",
    descriptionEn:
      "• Built the site where women affected by infrastructure works file complaints and follow the reply of the company responsible\n" +
      "• Validated the data of every form, and built lists with filters and a dashboard where admins verify companies and handle password requests\n" +
      "• Modeled the PostgreSQL database and separated on the server what people, companies and admins can do",
    techStack: ["Next.js", "TypeScript", "PostgreSQL"],
    highlight: "Site de denúncias sobre obras, com a resposta da empresa e painel administrativo",
    highlightEn: "Site for complaints about infrastructure works, with the company's reply and an admin dashboard",
    url: "https://reclame-mulher.vercel.app/",
    status: "completed",
    category: "website",
    role: "Desenvolvedor fullstack",
    roleEn: "Fullstack developer",
    type: "Sistema de denúncias",
    typeEn: "Complaint management system",
    year: "2025",
    priority: 14,
    image: "/projects/comunicamulher-home.webp",
    images: [
      "/projects/comunicamulher-home.webp",
      "/projects/comunicamulher-perfil.webp",
      "/projects/comunicamulher-blog.webp",
    ],
  },
  {
    id: "itemmarketcap",
    name: "ItemMarketCap",
    description:
      "• Montei um site para comparar itens do mercado da Steam, com busca, filtros, lista de favoritos e a página de cada item com gráfico e ofertas\n" +
      "• Os nomes e as fotos dos 6.000 itens de CS2, Dota 2 e TF2 são da Steam, mas os preços ainda são de exemplo\n" +
      "• Escrevi a API em Next.js, com os itens guardados em SQLite e JSON",
    descriptionEn:
      "• Built a site to compare items from the Steam market, with search, filters, a watchlist and a page for each item with its chart and offers\n" +
      "• The names and pictures of the 6,000 items of CS2, Dota 2 and TF2 come from Steam, but the prices are still sample data\n" +
      "• Wrote the API in Next.js, with the items kept in SQLite and JSON",
    techStack: ["Next.js", "TypeScript", "SQLite", "Highcharts"],
    highlight: "Site para comparar itens do mercado da Steam, ainda com preços de exemplo",
    highlightEn: "Site to compare items from the Steam market, still with sample prices",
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
    image: "/projects/itemmarketcap-overview.webp",
    images: [
      "/projects/itemmarketcap-overview.webp",
      "/projects/itemmarketcap-item.webp",
      "/projects/itemmarketcap-search.webp",
    ],
  },
  {
    id: "botschannel",
    name: "BotsChannel",
    description:
      "• Cofundei uma plataforma para montar chatbots sem programar, e fui o CTO dela de janeiro a dezembro de 2024\n" +
      "• O mesmo fluxo, montado em blocos em um editor com React Flow, respondia no WhatsApp, no Telegram e no Instagram\n" +
      "• Cada mensagem acordava funções na AWS Lambda, e o PostgreSQL guardava em que ponto a conversa parou\n" +
      "• A empresa encerrou em dezembro de 2024. No site dá para testar uma demonstração da plataforma, com dados fictícios",
    descriptionEn:
      "• Co-founded a platform to build chatbots without code, and was its CTO from January to December 2024\n" +
      "• The same flow, put together in blocks in an editor made with React Flow, answered on WhatsApp, Telegram and Instagram\n" +
      "• Each message woke up functions on AWS Lambda, and PostgreSQL kept the point where the conversation stopped\n" +
      "• The company closed in December 2024. On its site you can try a demo of the platform, with made-up data",
    techStack: ["TypeScript", "React", "React Flow", "Node.js", "AWS Lambda", "PostgreSQL"],
    highlight: "Plataforma para montar chatbots em blocos, sem programar, que funcionou até dezembro de 2024",
    highlightEn: "No-code platform to build chatbots in blocks, which ran until December 2024",
    url: "https://botschannel-showcase.pages.dev/",
    orgUrl: "https://github.com/BotsChannel",
    extraLinks: [{ label: "Da mesma equipe: Resgate RS", labelEn: "By the same team: Resgate RS", url: "/projects/resgate-rs" }],
    status: "discontinued",
    category: "software",
    role: "Cofundador e CTO",
    roleEn: "Co-founder and CTO",
    type: "SaaS de automação de chatbots",
    typeEn: "Chatbot automation SaaS",
    year: "2024",
    priority: 16,
    image: "/projects/bots-channel-home.webp",
    images: [
      "/projects/bots-channel-home.webp",
      "/projects/bots-channel-editor.webp",
      "/projects/bots-channel-chat.webp",
      "/projects/bots-channel-bots.webp",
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
      "• Construí uma plataforma para criar, jogar e compartilhar quizzes de personalidade e de conhecimento\n" +
      "• Estruturei um monorepo com Astro e React no site e uma API em Hono no Cloudflare Workers, com D1 e login pelo Clerk\n" +
      "• Implementei XP, sequência de dias, conquistas e ranking, e um resultado com imagem pronta para compartilhar",
    descriptionEn:
      "• Built a platform to create, play and share personality and trivia quizzes\n" +
      "• Structured a monorepo with an Astro and React site and a Hono API on Cloudflare Workers, with D1 and Clerk sign-in\n" +
      "• Implemented XP, streaks, achievements and a leaderboard, and a result with an image ready to share",
    techStack: ["Astro", "React", "TypeScript", "Hono", "Cloudflare Workers", "D1"],
    highlight: "Quizzes para criar, jogar e compartilhar, com XP, conquistas e ranking",
    highlightEn: "Quizzes to create, play and share, with XP, achievements and a leaderboard",
    url: "https://funsona.com/",
    repoUrl: "https://github.com/LucasHenriqueDiniz/funsona",
    featured: true,
    status: "completed",
    category: "website",
    role: "Desenvolvedor fullstack solo",
    roleEn: "Solo fullstack developer",
    type: "Plataforma de quizzes",
    typeEn: "Quiz platform",
    year: "2025-2026",
    priority: 2,
    image: "/projects/funsona-home.webp",
    images: [
      "/projects/funsona-home.webp",
      "/projects/funsona-explorar.webp",
      "/projects/funsona-pergunta.webp",
    ],
  },
  {
    id: "koto-by-pingo", // the old name: the id is the public address
    name: "Pingo Japonês",
    description:
      "• Desenvolvi um site para aprender japonês em treinos curtos, com hiragana, katakana, kanji e vocabulário\n" +
      "• Criei sete jeitos de treinar o kana, do traçado com o dedo à escuta, e simulados do JLPT N5 e N4\n" +
      "• O progresso fica no navegador, sem cadastro, e uma conta opcional leva tudo para outro aparelho",
    descriptionEn:
      "• Built a site to learn Japanese in short sessions, with hiragana, katakana, kanji and vocabulary\n" +
      "• Created seven ways to practice kana, from tracing with a finger to listening, and JLPT N5 and N4 mock exams\n" +
      "• Progress stays in the browser, with no sign-up, and an optional account takes it to another device",
    techStack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Cloudflare Workers"],
    highlight: "Japonês em treinos curtos com o Pingo: kana, kanji, vocabulário e simulados",
    highlightEn: "Japanese in short sessions with Pingo: kana, kanji, vocabulary and mock exams",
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
    image: "/projects/pingo-japones-home.webp",
    images: [
      "/projects/pingo-japones-home.webp",
      "/projects/pingo-japones-trilha.webp",
      "/projects/pingo-japones-kana.webp",
      "/projects/pingo-japones-kanji.webp",
    ],
  },
  {
    id: "pingo-estudos",
    name: "Pingo Estudos",
    description:
      "• Criei um site para treinar de graça com as provas do ENEM de 2009 a 2026 e as 1.494 questões oficiais da CNH, com a correção na hora\n" +
      "• Uso um código só, em Expo, para o site, com uma página por questão, e para os apps do ENEM, da CNH e de concursos\n" +
      "• Mostro só provas oficiais, com o crédito da banca, do órgão e do ano",
    descriptionEn:
      "• Built a free site to practice with every ENEM exam from 2009 to 2026 and the 1,494 official questions of the Brazilian driving test, corrected on the spot\n" +
      "• Use one Expo codebase for the site, with a page for each question, and for the ENEM, driving test and civil service apps\n" +
      "• Show only official exams, crediting the board, the agency and the year",
    techStack: ["Expo", "React Native", "TypeScript", "Hono", "Cloudflare Workers"],
    highlight: "Questões do ENEM, da CNH e de concursos, grátis e com a correção na hora",
    highlightEn: "Free practice for Brazilian exams, corrected on the spot",
    url: "https://pingoestudos.com/",
    featured: true,
    status: "completed",
    category: "website",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Questões do ENEM, CNH e concursos",
    typeEn: "Practice for Brazilian exams",
    year: "2026",
    priority: 3,
    image: "/projects/pingo-estudos-home.webp",
    images: [
      "/projects/pingo-estudos-home.webp",
      "/projects/pingo-estudos-enem.webp",
      "/projects/pingo-estudos-cnh.webp",
      "/projects/pingo-estudos-concursos.webp",
    ],
  },
  {
    id: "small-web-apps",
    name: "Small Web Apps",
    description:
      "• Criei ferramentas de PDF, imagem, vídeo e histórico do YouTube que rodam inteiras no navegador: o arquivo nunca sai do computador\n" +
      "• Extraio o texto de fotos e de PDFs digitalizados com OCR local, e devolvo o PDF pronto para pesquisar\n" +
      "• Trouxe para cá o TubeTrace, que lê a exportação do Google Takeout e mostra como você assiste ao YouTube",
    descriptionEn:
      "• Built PDF, image, video and YouTube history tools that run entirely in the browser: the file never leaves the computer\n" +
      "• Extract the text of photos and scanned PDFs with local OCR, and give back a searchable PDF\n" +
      "• Brought in TubeTrace, which reads the Google Takeout export and shows how you watch YouTube",
    techStack: ["Astro", "React", "TypeScript", "Tailwind CSS"],
    highlight: "Ferramentas de PDF, imagem e YouTube que não enviam o seu arquivo",
    highlightEn: "PDF, image and YouTube tools that never upload your file",
    url: "https://smallwebapps.com/",
    repoUrl: "https://github.com/LucasHenriqueDiniz/smallwebapps",
    featured: true,
    status: "completed",
    category: "website",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Ferramentas de arquivo no navegador",
    typeEn: "In-browser file tools",
    year: "2025-2026",
    priority: 6,
    image: "/projects/smallwebapps-home.webp",
    images: [
      "/projects/smallwebapps-home.webp",
      "/projects/smallwebapps-tools.webp",
      "/projects/smallwebapps-tubetrace.webp",
      "/projects/smallwebapps-ocr.webp",
    ],
  },
  {
    id: "calculebrasil",
    name: "Calcule Brasil",
    description:
      "• Desenvolvi um hub de 12 calculadoras brasileiras (custos de carro, vida solo, eletricidade, IRPF, INSS autônomo, CLT vs PJ)\n" +
      "• Publiquei artigos sobre impostos e gastos do dia a dia, e um ranking da tarifa de luz das distribuidoras do Brasil, com dados abertos da ANEEL\n" +
      "• Implementei com React, TanStack Start e deploy em Cloudflare Workers com performance de edge computing",
    descriptionEn:
      "• Developed a hub of 12 Brazilian calculators (car costs, solo living, electricity, IRPF, autonomous INSS, CLT vs PJ)\n" +
      "• Published articles on taxes and everyday costs, and a ranking of the electricity rates of Brazil's distributors, from the open data of ANEEL, the regulator\n" +
      "• Implemented with React, TanStack Start and Cloudflare Workers deployment with edge computing performance",
    techStack: ["React", "TypeScript", "TanStack Start", "Cloudflare Workers"],
    highlight: "12 calculadoras interativas para decisões financeiras no Brasil",
    highlightEn: "12 interactive calculators for financial decisions in Brazil",
    url: "https://calculebrasil.com/",
    repoUrl: "https://github.com/LucasHenriqueDiniz/calcule-brasil",
    featured: true,
    status: "completed",
    category: "website",
    role: "Desenvolvedor fullstack",
    roleEn: "Fullstack developer",
    type: "Calculadoras financeiras do Brasil",
    typeEn: "Brazilian financial calculator",
    year: "2025-2026",
    priority: 7,
    image: "/projects/calculebrasil-home.webp",
    images: [
      "/projects/calculebrasil-home.webp",
      "/projects/calculebrasil-carro.webp",
      "/projects/calculebrasil-lista.webp",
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
    status: "completed",
    category: "website",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Diretório de grupos do Telegram",
    typeEn: "Telegram group directory",
    year: "2026",
    priority: 11,
    image: "/projects/tglinks-categorias.webp",
    images: [
      "/projects/tglinks-categorias.webp",
      "/projects/tglinks-programacao.webp",
    ],
  },
  {
    id: "adsense-site-auditor",
    name: "AdSense Site Auditor",
    description:
      "• Reescrevi para o Claude Code o skill que yantoumu fez para o Codex, que confere se um site está pronto para o Google AdSense\n" +
      "• Às 73 verificações do original, tiradas das políticas do Google, somei 8 da minha leitura delas\n" +
      "• Escrevi scripts em Python que percorrem o site e medem o texto, as páginas repetidas e a parte técnica, e regras para sites de ferramenta e de quiz",
    descriptionEn:
      "• Rewrote for Claude Code the skill yantoumu made for Codex, which checks whether a site is ready for Google AdSense\n" +
      "• To the 73 checks of the original, taken from Google's policies, I added 8 from my own reading of them\n" +
      "• Wrote Python scripts that crawl the site and measure its text, its repeated pages and its technical side, and rules for tool sites and quiz sites",
    techStack: ["Python", "Claude Code", "Web Scraping"],
    highlight: "Auditor de elegibilidade do AdSense alimentado por Claude",
    highlightEn: "Claude-powered AdSense eligibility auditor",
    repoUrl: "https://github.com/LucasHenriqueDiniz/adsense-site-auditor",
    extraLinks: [{ label: "Skill original, de yantoumu", labelEn: "Original skill, by yantoumu", url: "https://github.com/yantoumu/adsense-site-auditor-skill" }],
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
      "• Construí um espaço de finanças pessoais para acompanhar contas, cartões, metas e gastos\n" +
      "• Implementei o site em React e a API em Cloudflare Workers com D1, com login pelo Clerk",
    descriptionEn:
      "• Built a personal finance space to track accounts, cards, goals and spending\n" +
      "• Implemented the site in React and the API on Cloudflare Workers with D1, with Clerk sign-in",
    techStack: ["React", "TypeScript", "Cloudflare Workers", "D1", "Clerk"],
    highlight: "Contas, cartões, metas e gastos em um lugar calmo",
    highlightEn: "Accounts, cards, goals and spending in one calm place",
    url: "https://arca-web.pages.dev/",
    status: "completed",
    category: "website",
    role: "Desenvolvedor fullstack",
    roleEn: "Fullstack developer",
    type: "App de finanças pessoais",
    typeEn: "Personal finance app",
    year: "2025",
    priority: 11,
    image: "/projects/arca-home.webp",
    images: [
      "/projects/arca-home.webp",
      "/projects/arca-2.png",
      "/projects/arca-3.png",
    ],
  },
  {
    id: "argo-studios",
    name: "Argo Studios",
    description:
      "• Cofundei com o Gabriel, em 2024, um estúdio de jogos de duas pessoas, e cuidei do design e da interface\n" +
      "• Date!, um jogo de namoro para celular, chegou a protótipo. Tidehollow, um roguelite em ruínas alagadas, ficou no conceito\n" +
      "• O Sora Engine, nosso editor de visual novels para computador, tem o código aberto\n" +
      "• O estúdio fechou em 2025. O site conta essa história como uma viagem de navio em pixel art, com um porto para cada projeto",
    descriptionEn:
      "• Co-founded a two-person game studio with Gabriel in 2024, and did its design and interface\n" +
      "• Date!, a dating sim for phones, got to a prototype. Tidehollow, a roguelite in flooded ruins, stayed a concept\n" +
      "• Sora Engine, our visual novel editor for the desktop, is open source\n" +
      "• The studio closed in 2025. The site tells its story as a voyage by ship in pixel art, with a harbor for each project",
    techStack: ["React", "TypeScript", "Cloudflare Pages", "UI Design", "Pixel Art"],
    highlight: "Estúdio de jogos que cofundei: um protótipo, um conceito e um editor de código aberto",
    highlightEn: "Game studio I co-founded: a prototype, a concept and an open-source editor",
    url: "https://argo-studios.pages.dev",
    status: "discontinued",
    category: "website",
    role: "Cofundador · design e frontend",
    roleEn: "Co-founder · design and frontend",
    type: "Site de estúdio de jogos indie",
    typeEn: "Indie game studio website",
    year: "2024-2025",
    priority: 9,
    image: "/projects/argo-studios-harbor.webp",
    images: [
      "/projects/argo-studios-harbor.webp",
      "/projects/argo-studios-date.webp",
      "/projects/argo-studios-tidehollow.webp",
      "/projects/argo-studios-sora.webp",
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
    image: "/projects/jikan-edge-home.webp",
    images: [
      "/projects/jikan-edge-home.webp",
      "/projects/jikan-edge-docs.webp",
    ],
  },
  {
    id: "gold-reckon",
    name: "Gold Reckon",
    description:
      "• Construí um site com os preços do leilão de World of Warcraft: Forever, atualizados de hora em hora em 24 mercados das Américas e da Europa\n" +
      "• Comparo cada retrato do leilão com o seguinte para separar o que vendeu do que venceu ou foi cancelado\n" +
      "• Escrevi a coleta em Node com SQLite, no meu servidor, e o site em um Cloudflare Worker com D1, sem framework",
    descriptionEn:
      "• Built a site with auction house prices for World of Warcraft: Forever, refreshed every hour across 24 markets in the Americas and Europe\n" +
      "• Compare each snapshot of the auction house with the next to tell what sold from what expired or was cancelled\n" +
      "• Wrote the collector in Node with SQLite, on my own server, and the site as a Cloudflare Worker with D1, with no framework",
    techStack: ["Node.js", "TypeScript", "SQLite", "Cloudflare Workers", "D1"],
    highlight: "Por quanto as coisas vendem de verdade no leilão do WoW, hora a hora",
    highlightEn: "What things really sell for in the WoW auction house, hour by hour",
    url: "https://goldreckon.com/",
    status: "completed",
    category: "website",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Preços do leilão do WoW",
    typeEn: "WoW auction house prices",
    year: "2026",
    priority: 1,
    image: "/projects/goldreckon-home.webp",
    images: [
      "/projects/goldreckon-home.webp",
      "/projects/goldreckon-armor.webp",
      "/projects/goldreckon-flips.webp",
    ],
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
    image: "/projects/word-genie-home.webp",
    images: [
      "/projects/word-genie-home.webp",
      "/projects/word-genie-games.webp",
      "/projects/word-genie-solver.webp",
    ],
  },
  {
    id: "chimer",
    name: "Chimer",
    description:
      "• Fiz um programa grátis que troca os sons do Windows 10 e 11 de uma vez: escolha um pacote, ouça antes e aplique\n" +
      "• São 32 pacotes, do Windows 95 ao 10, com os do Microsoft Plus! e os temas do Vista e do 7. Cada um é um cartucho, com um quadrado para cada um dos 28 momentos do Windows\n" +
      "• Dá para trocar um som só, ou montar o seu pacote: misture sons de qualquer Windows com arquivos seus\n" +
      "• Antes de cada troca ele guarda os seus sons, devolve todos quando você quiser e pergunta se quer voltar a eles ao desinstalar\n" +
      "• Escrevi em Rust, com Tauri, a parte que mexe no registro do Windows. O programa e o site estão em cinco idiomas",
    descriptionEn:
      "• Made a free program that swaps the sounds of Windows 10 and 11 at once: choose a pack, hear it first, apply it\n" +
      "• It has 32 packs, from Windows 95 to 10, with the ones of Microsoft Plus! and the themes of Vista and 7. Each one is a cartridge, with a square for each of the 28 moments of Windows\n" +
      "• You can swap a single sound, or build a pack of your own: mix sounds from any Windows with your own files\n" +
      "• It keeps your sounds before each swap, gives them all back when you want, and offers to when you uninstall it\n" +
      "• Wrote in Rust, with Tauri, the part that works on the Windows registry. The program and the site are in five languages",
    techStack: ["Tauri", "Rust", "React", "TypeScript", "Windows Registry"],
    highlight: "Troca os sons do Windows pelos do 95, 98, XP, Vista e 7",
    highlightEn: "Brings back the sounds of Windows 95, 98, XP, Vista and 7",
    url: "https://chimer.lucashdo.com/",
    storeUrl: "https://github.com/LucasHenriqueDiniz/chimer/releases/latest/download/Chimer-setup.exe",
    repoUrl: "https://github.com/LucasHenriqueDiniz/chimer",
    release: { version: "0.7.1", size: "3 MB", system: "Windows 10 e 11", systemEn: "Windows 10 and 11", license: "MIT", isUnsigned: true },
    status: "workInProgress",
    category: "software",
    role: "Desenvolvedor solo",
    roleEn: "Solo developer",
    type: "Trocador de sons do Windows",
    typeEn: "Windows sound scheme changer",
    year: "2026",
    priority: 16,
    image: "/projects/chimer/pt-xp.webp",
    preview: "chimer-0.7.1",
    images: [
      "/projects/chimer/pt-xp.webp",
      "/projects/chimer/pt-site.webp",
      "/projects/chimer/pt-apply.webp",
      "/projects/chimer/pt-editor.webp",
      "/projects/chimer/pt-backups.webp",
      "/projects/chimer/pt-create.webp",
    ],
  },
  {
    id: "bento-portfolio",
    name: "Bento Portfolio",
    description:
      "• Construí este portfólio em estilo bento, com os projetos numa praia ilustrada e a galeria como exposição na areia\n" +
      "• Integrei GitHub, ListenBrainz, MyAnimeList (via Jikan Edge), Steam e Lyfta no servidor, com cache em KV\n" +
      "• Adicionei currículo em PDF e o site inteiro em português e inglês",
    descriptionEn:
      "• Built this portfolio in bento style, with the projects on an illustrated beach and the gallery as an exhibition on the sand\n" +
      "• Integrated GitHub, ListenBrainz, MyAnimeList (via Jikan Edge), Steam and Lyfta on the server, with KV caching\n" +
      "• Added a PDF resume and the whole site in Portuguese and English",
    techStack: ["React", "Vite", "TypeScript", "Tailwind CSS", "Cloudflare Pages Functions"],
    highlight: "Este site: cards com dados ao vivo e uma praia com todos os projetos",
    highlightEn: "This site: cards with live data and a beach with all the projects",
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
    image: "/projects/portfolio-home.webp",
    images: [
      "/projects/portfolio-home.webp",
      "/projects/portfolio-projects.webp",
      "/projects/portfolio-gallery.webp",
      "/projects/portfolio-contact.webp",
    ],
  },
];

export const featuredProjects = projects
  .filter((project) => project.featured)
  .sort((a, b) => (a.priority ?? 999) - (b.priority ?? 999))
  .slice(0, 9);
