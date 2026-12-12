// All of the site's words live here. Edit this file to change content;
// the components only handle layout. In headings, wrap a word in *asterisks*
// to set it in the italic serif accent, e.g. "The *path* so far."
// CONTENT.md at the repo root explains every field: where it shows and how long it can be.

export type Link = { label: string; href: string | null };

export type PathEntry = {
  year: string;
  tag: string;
  title: string;
  org: string;
  note?: string;
  current?: boolean;
};

export type WorkArea = {
  title: string;
  summary: string;
  items: { title: string; detail: string }[];
};

export type Project = {
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  /** Screenshot in /public, e.g. "/projects/expensify.webp". Leave out for a placeholder. */
  image?: string;
  /** The main link. href null means "not ready yet" and renders as plain text, never a dead link. */
  primary: Link;
  secondary?: Link;
};

export const site = {
  name: { first: "Hriday", last: "Budhiraja" },
  url: "https://hriday.dev",
  email: "hriday2602@gmail.com",
  // Where you are and what you do now. Not shown as text: search engines read these from the
  // page's structured data (the Person schema in page.tsx). Update them when you change jobs.
  location: { city: "Noida", countryCode: "IN" },
  job: { title: "Tech Lead", company: "RetailOne.ai" },
  timeZone: "Asia/Kolkata",
  timeZoneLabel: "IST",
  resumeUrl: "https://drive.google.com/file/d/144NiEE5Pb9dqhYSF3_rW1v0gRJzwYZmu/view",
  socials: [
    { label: "LinkedIn", href: "https://linkedin.com/in/hriday-budhiraja/" },
    { label: "GitHub", href: "https://github.com/Hriday2406" },
  ],

  // Interface words used in more than one place: the hero, the open menu and the footer.
  labels: {
    resume: "Resume",
    menu: "Menu",
    socials: "Socials",
    localTime: "Local time",
    sayHello: "Say hello",
    copy: "Copy",
    copied: "Copied",
  },

  seo: {
    title: "Hriday Budhiraja · Full-stack engineer building production AI systems",
    description:
      "Tech Lead at RetailOne.ai in Noida, India. I build production AI systems, mobile apps and the platforms around them.",
  },

  // The note shows beside each entry in the open menu; {n} becomes that section's count.
  nav: [
    { label: "About", href: "#about", note: "Self-taught, Noida" },
    { label: "Path", href: "#path", note: "2021 → now" },
    { label: "Work", href: "#work", note: "{n} things built or led" },
    { label: "Projects", href: "#projects", note: "{n} shipped" },
    { label: "Contact", href: "#contact", note: "Email or LinkedIn" },
  ],

  hero: {
    tagline: "Full-stack engineer building production AI systems, and the apps around them.",
    roles: "AI systems · Mobile · Platform",
    // The first two buttons under the tagline. The third is labels.resume.
    buttons: { work: "See my work", contact: "Contact" },
    badge: "TECH LEAD • RETAILONE.AI • NOIDA •",
    // Drafting notes in the hero's bottom corners: where I am, and this page as sheet 00 of
    // the five numbered sections.
    coordinates: "28.5355° N · 77.3910° E",
    sheet: "Sheet 00 / 05",
  },

  about: {
    label: "01 — About",
    heading: "I make LLM features *predictable.*",
    paragraphs: [
      "I'm a full-stack engineer in Noida, India, largely self-taught through The Odin Project. Today I lead engineering at RetailOne.ai, where most of my time goes into AI system architecture, and then the mobile app and backend around it.",
      "I'm most interested in where engineering meets product strategy, and in how AI is changing the way software gets built.",
    ],
    pipeline: ["request", "retrieve", "llm", "validate", "response"],
    pipelineHighlight: "llm",
    principles: ["Thin LLM, thick harness", "Document first", "Simpler wins", "Test prompts like code"],

    // The contributions grid at the bottom of About, and the snake game hidden in today's cell.
    // {placeholders} are filled in by the code.
    contributions: {
      // Every account's day-by-day counts are added together into one grid. The work
      // accounts give per-day numbers only: no repo or project names reach the site.
      // GitHub needs GITHUB_TOKEN on the server. GitLab needs nothing, but only counts work in
      // private projects while "Include private contributions on my profile" is on there.
      accounts: { github: ["Hriday2406", "Hriday24"], gitlab: ["hridayidigizen"] },
      caption: "{total} contributions in the last year · {days} active days · {weeks}",
      everyWeek: "every week of the year",
      someWeeks: "{active} of {all} weeks",
      // By which hosts made it in: if one fails, the grid shows the other for that day.
      sources: {
        both: "GitHub + GitLab, personal and work, combined",
        github: "Personal + work GitHub, combined",
        gitlab: "Work GitLab",
      },
      // Under today's square, for visitors with a mouse or trackpad.
      hint: "click today's square to play snake",
      // The card shown on hovering a day with any activity: its date and total.
      tip: { total: "{n} contributions", one: "1 contribution" },
      game: {
        label: "Play a {s}-second snake game on this grid",
        // The custom cursor's word over today's square.
        cursor: "Play",
        started: "Game started. Arrow keys to move, Escape to end.",
        status: "{time} · {n} contributions eaten · esc to end",
        bite: "merge conflict −{s}s",
        regrow: "committing them back…",
        newBest: "new best",
        // Chosen by the share of the year's contributions eaten.
        endings: {
          none: "You didn't eat anything. Thanks, I guess.",
          few: "{n} contributions. I barely noticed.",
          months: "{n} contributions. That's everything I did from {from} to {to}.",
          month: "{n} contributions. That's everything I did in {month}.",
          most: "{p}% of my year. Please stop.",
          all: "You ate my entire year. Respect. Now give it back.",
        },
      },
    },
  },

  path: {
    label: "02 — Path",
    heading: "The *path* so far.",
    cta: "What I've built there ↓",
    entries: [
      {
        year: "2021–25",
        tag: "Education",
        title: "B.Tech, Computer Science",
        org: "MGM College of Engineering & Technology, Noida",
        note: "AKTU. Taught myself web development alongside it.",
      },
      {
        year: "2024",
        tag: "Industry",
        title: "Software Engineering Intern",
        org: "Behal Joshi Panjiyar & Associates, New Delhi",
        note: "Built and shipped the firm's production website with a small team.",
      },
      {
        year: "2024–25",
        tag: "Leadership",
        title: "Web Lead, GDG on Campus",
        org: "MGM College of Engineering & Technology",
      },
      {
        year: "2024",
        tag: "Recognition",
        title: "Winner, CodeClash",
        org: "GDG on Campus, MGM COET",
        note: "Campus coding competition.",
      },
      {
        year: "2025",
        tag: "Industry",
        title: "Full Stack Intern",
        org: "Vypzee / RetailOne.ai, Noida",
        note: "My first full-time job.",
      },
      {
        year: "2025",
        tag: "Industry",
        title: "Software Development Engineer",
        org: "Vypzee / RetailOne.ai, Noida",
        note: "Converted to full-time.",
      },
      {
        year: "2026 – now",
        tag: "Industry · Now",
        title: "Tech Lead",
        org: "RetailOne.ai, Noida",
        note: "Promoted ten months after joining as an intern. I own architecture across AI, mobile and backend, and lead a small team.",
        current: true,
      },
    ] satisfies PathEntry[],
  },

  work: {
    label: "03 — RetailOne",
    heading: "A lot, in a *short* time.",
    intro:
      "RetailOne builds AI for malls and the shops inside them. This is what I've built and led there, as Tech Lead.",
    // The third number is worked out from the areas below, so it stays correct as you edit.
    stats: [
      { value: "10", unit: "mo", label: "Intern to Tech Lead" },
      { value: "5", label: "Areas I work across" },
    ],
    totalLabel: "Things built or led",
    // Above each area's title, after its number: "01 · 05 items". {n} is the area's item count.
    areaCount: "{n} items",
    // The ruler in the left margin: its ends, with a tick for each month between them.
    ruler: { from: "Intern", to: "Tech lead", months: 10 },
    areas: [
      {
        title: "AI systems",
        summary: "LLM features that behave the same way every time.",
        items: [
          { title: "Mall AI concierge", detail: "Answers shopper questions about stores, offers and directions, grounded in the mall's own data." },
          { title: "Multilingual answers", detail: "Replies in the shopper's own language, chosen at runtime." },
          { title: "Data ingestion pipeline", detail: "Turns messy mall and shop data into clean, searchable records." },
          { title: "Brand name matching", detail: "Misspelled store names still find the right shop." },
          { title: "Demand analytics", detail: "Nightly reports on what shoppers look for and can't find." },
        ],
      },
      {
        title: "WhatsApp platform",
        summary: "The official WhatsApp Business Platform, end to end.",
        items: [
          { title: "Meta Tech Provider setup", detail: "Took the company through Meta's business verification and app review." },
          { title: "Shop onboarding", detail: "Self-serve signup that connects a shop's existing WhatsApp Business number." },
        ],
      },
      {
        title: "Mobile app",
        summary: "The Ionic + React app on iOS and Android.",
        items: [
          { title: "iOS + Android releases", detail: "Ship to both stores, from signing to review." },
          { title: "Over-the-air updates", detail: "Fixes now reach users almost instantly instead of in days." },
          { title: "iOS performance", detail: "Fixed memory leaks and runaway animations that slowed the app on iPhones." },
          { title: "Push notifications", detail: "Reliable delivery across Android and iOS." },
          { title: "Redesigns", detail: "Led several UI redesigns and moved the app to one set of theme variables." },
        ],
      },
      {
        title: "Web and growth",
        summary: "Pages, video and data tools that get work out the door.",
        items: [
          { title: "No-code website builder", detail: "Lets non-technical staff build and publish production pages." },
          { title: "Video streaming pipeline", detail: "Upload, transcoding and adaptive streaming, end to end." },
          { title: "SEO pre-rendering", detail: "Static pages served to search engines for an app-first product." },
          { title: "Market intelligence tools", detail: "Data tools behind sales outreach and brand visibility work." },
        ],
      },
      {
        title: "Team",
        summary: "How the engineering team works.",
        items: [
          { title: "Leading interns", detail: "Run a small team, turning product and marketing asks into shipped work." },
          { title: "AI-assisted development", detail: "Brought AI coding workflows and an in-repo docs system to the team." },
          { title: "Team conventions", detail: "Git workflow, commit standards and migration docs." },
        ],
      },
    ] satisfies WorkArea[],
  },

  // Above the X: a quiet setup line, then the point. *Asterisks* set a word in the italic serif accent.
  quote: {
    label: "On learning",
    setup: "Languages can be learned.",
    point: "Concepts have to be *developed.*",
  },

  // What I've built, on the ticker's text band. The stack band's icons are in stack.ts.
  ticker: [
    "RAG pipelines",
    "Mall AI concierge",
    "WhatsApp Business Platform",
    "Multilingual answers",
    "OTA updates",
    "iOS + Android",
    "Brand name matching",
    "Video streaming",
    "Push notifications",
    "Demand analytics",
    "SEO pre-rendering",
    "No-code site builder",
    "Meta Tech Provider",
    "AI-assisted development",
    "Team leadership",
  ],

  projects: {
    label: "04 — Projects",
    heading: "Things I've *shipped*",
    earlier: { label: "Earlier learning projects on GitHub →", href: "https://github.com/Hriday2406?tab=repositories" },
    // In place of a screenshot, for a project without an image.
    noImage: "Screenshot soon",
    // The custom cursor's word over a project row: with a working main link, and without one.
    cursor: { open: "View", soon: "Soon" },
    // The faint stamp beside the heading, three times round its ring. One short word.
    stamp: "Shipped",
    items: [
      {
        name: "Expensify",
        tagline: "A personal expense tracker",
        description:
          "Expenses log themselves from payment screenshots and bank SMS, and the app keeps working offline until you reconnect.",
        stack: ["Ionic React", "Capacitor", "Node", "PostgreSQL", "~340 tests"],
        primary: { label: "Demo video soon", href: null },
        secondary: { label: "Backend code", href: null },
      },
      {
        name: "Sketchify",
        tagline: "Multiplayer party game",
        description:
          "Game night for 2–15 friends: draw, guess and roast each other over live voice, with AI writing the prompts.",
        stack: ["React", "Socket.io", "LiveKit", "Redis", "OpenAI"],
        primary: { label: "Gameplay video soon", href: null },
        secondary: { label: "Code", href: null },
      },
      {
        name: "tally-xlsx",
        tagline: "Tally → Excel workpapers",
        description:
          "A CA drops in a raw Tally export and gets a formatted Excel audit workpaper back, without the data leaving the browser.",
        stack: ["React", "TypeScript", "ExcelJS"],
        primary: { label: "Open app", href: "https://tally-xlsx.hriday.dev/" },
        secondary: { label: "Code", href: null },
      },
      {
        name: "FemFit",
        tagline: "Cycle-aware fitness app",
        description:
          "Workouts and nutrition that change with the user's cycle phase. Built with collaborators: I built the frontend and co-built the backend.",
        stack: ["React", "TypeScript", "Node", "MongoDB"],
        primary: { label: "Open app", href: "https://femfit-alpha.vercel.app/" },
      },
    ] satisfies Project[],
  },

  contact: {
    label: "05 — Contact",
    heading: "Let's *talk.*",
    footerLine: "Full-stack engineer, Noida, India",
  },
};

/** Everything built or led at RetailOne: the items across the work areas. */
export const workTotal = site.work.areas.reduce((sum, area) => sum + area.items.length, 0);
