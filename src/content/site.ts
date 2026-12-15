// All of the site's words live here. Edit this file to change content;
// the components only handle layout. In headings, wrap a word in *asterisks*
// to set it in the italic serif accent, e.g. "How I *got* here."
// CONTENT.md at the repo root explains every field: where it shows and how long it can be.

export type Link = { label: string; href: string };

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
  /** The main link: the live app or a demo video. Leave it out until there's one that works. */
  primary?: Link;
  /** A second link, usually the code. Leave it out until the repo is public. */
  secondary?: Link;
};

export const site = {
  name: { first: "Hriday", last: "Budhiraja" },
  url: "https://hriday.dev",
  email: "hriday2602@gmail.com",
  // Where you are, what you do now, where you studied and what you work on. Not shown as text:
  // search engines read these from the page's structured data (the Person schema in page.tsx).
  // Update them when you change jobs.
  location: { city: "Noida", countryCode: "IN" },
  job: {
    title: "Tech Lead",
    company: "retailone.ai",
    companyUrl: "https://retailone.ai",
  },
  school: "MGM College of Engineering & Technology",
  knowsAbout: [
    "AI systems",
    "Retrieval-augmented generation",
    "Full-stack development",
    "Mobile app development",
    "WhatsApp automation",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "Ionic",
    "Capacitor",
    "PostgreSQL",
  ],
  timeZone: "Asia/Kolkata",
  timeZoneLabel: "IST",
  // The PDF is served from the site itself: put it in public/ under this name.
  // Restart `npm run dev` after changing this line.
  resumeUrl: "/Hriday-Budhiraja-Resume.pdf",
  socials: [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/hriday-budhiraja/",
    },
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
    title: "Hriday Budhiraja · Full-stack engineer shipping AI systems",
    description:
      "Tech Lead at retailone.ai in Noida, India. I build production AI systems, like a mall concierge live at malls and open markets, and the apps around them.",
  },

  // The note shows beside each entry in the open menu; {n} becomes that section's count.
  nav: [
    { label: "About", href: "#about", note: "How I build" },
    { label: "Path", href: "#path", note: "2021 → now" },
    { label: "Work", href: "#work", note: "{n} things built or led" },
    { label: "Projects", href: "#projects", note: "{n} side projects" },
    { label: "Contact", href: "#contact", note: "Email, LinkedIn, GitHub" },
  ],

  hero: {
    tagline:
      "Full-stack engineer who ships production AI systems, and the apps around them.",
    roles: "AI systems · Mobile · Platforms",
    // The first two buttons under the tagline. The third is labels.resume.
    buttons: { work: "See my work", contact: "Get in touch" },
    badge: "TECH LEAD • RETAILONE.AI • NOIDA •",
    // Drafting notes in the hero's bottom corners: where I am, and this page as sheet 00 of
    // the five numbered sections.
    coordinates: "28.5355° N · 77.3910° E",
    sheet: "Sheet 00 / 05",
  },

  about: {
    label: "01 — About",
    heading: "AI that behaves the *same way twice.*",
    paragraphs: [
      "I'm Tech Lead at retailone.ai in Noida, India, where I lead engineering across our AI systems, the mobile app and the backend. Eva, the concierge I architected, answers over 12,500 shopper questions a month across multiple malls and open markets.",
      "I joined as an intern in March 2025 and was Tech Lead ten months later. I taught myself to code through The Odin Project, alongside a B.Tech in computer science.",
      "In AI work, I keep the model's job small. Anything that can be decided in code is decided before the model runs, and the prompt stays short enough to read top to bottom.",
    ],
    principles: [
      "Move decisions upstream",
      "Keep prompts simple",
      "Know the prompt ceiling",
    ],

    // The contributions grid at the bottom of About, and the snake game hidden in today's cell.
    // {placeholders} are filled in by the code.
    contributions: {
      // Every account's day-by-day counts are added together into one grid. The work
      // accounts give per-day numbers only: no repo or project names reach the site.
      // GitHub needs GITHUB_TOKEN on the server. GitLab needs nothing, but only counts work in
      // private projects while "Include private contributions on my profile" is on there.
      accounts: {
        github: ["Hriday2406", "Hriday24"],
        gitlab: ["hridayidigizen"],
      },
      caption:
        "{total} contributions in the last year · {days} active days · {weeks}",
      everyWeek: "active every week of the year",
      someWeeks: "active {active} of {all} weeks",
      // By which hosts made it in: if one fails, the grid shows the other for that day.
      sources: {
        both: "GitHub + GitLab, personal and work combined",
        github: "GitHub, personal and work combined",
        gitlab: "GitLab, work only",
      },
      // Under today's square: a line for visitors with a mouse or trackpad, a button on touch screens.
      hint: "click today's square for a game of snake",
      hintTouch: "play snake on this grid",
      // The card shown on hovering, or tapping, a day with any activity: its date and total.
      tip: { total: "{n} contributions", one: "1 contribution" },
      game: {
        label: "Play snake on this grid",
        // The custom cursor's word over today's square.
        cursor: "Play",
        // The card above the grid before a game starts. {s} is the game's length and {bite}
        // the seconds a bite costs. Key caps go before `steer` and `stop`.
        intro: {
          title: "Snake · {s} seconds",
          line: "Eat my commit history.",
          rules: [
            "Each square is a day. Eat it for its contributions.",
            "Bite your own tail and you lose {bite} seconds.",
            "The edges wrap round. Nothing can kill you.",
          ],
          steer: "or WASD to steer",
          stop: "to stop",
          start: "Start",
          orKeys: "or press any arrow",
          orPad: "or tap a direction below",
          cancel: "Not now",
        },
        // The touch pad under the grid during a game.
        pad: {
          up: "Up",
          down: "Down",
          left: "Left",
          right: "Right",
          stop: "Stop",
        },
        started: "Game started. Arrow keys to move, Escape to end.",
        status: "{time} · {n} eaten · esc to stop",
        statusTouch: "{time} · {n} eaten",
        bite: "circular dependency −{s}s",
        regrow: "git revert in progress…",
        // The end card: its small title, and the visitor's best when this game didn't beat it.
        over: "Game over",
        best: "your best: {n}",
        newBest: "new personal best",
        // Chosen by the share of the year's contributions eaten.
        endings: {
          none: "Nothing eaten. My commit history thanks you.",
          few: "{n} contributions. Barely a hotfix.",
          months: "{n} contributions. {from} to {to}, gone.",
          month: "{n} contributions. That was all of {month}.",
          most: "{p}% of my year. Leave some for the standup.",
          all: "You ate the entire year. My GitHub is a desert now.",
        },
      },
    },
  },

  path: {
    label: "02 — Path",
    heading: "How I *got* here.",
    cta: "See what I built there ↓",
    entries: [
      {
        year: "2021–25",
        tag: "Education",
        title: "B.Tech, Computer Science",
        org: "MGM College of Engineering & Technology, Noida",
        note: "Affiliated to AKTU.",
      },
      {
        year: "2023",
        tag: "Self-taught",
        title: "Started The Odin Project",
        org: "The Odin Project, online",
        note: "Began on 29 August 2023 and taught myself web development alongside college.",
      },
      {
        year: "2024",
        tag: "Industry",
        title: "Software Engineering Intern",
        org: "Behal Joshi Panjiyar & Associates, New Delhi",
        note: "Built and launched the firm's website with a small team.",
      },
      {
        year: "2024–25",
        tag: "Leadership",
        title: "Web Lead, GDG on Campus",
        org: "MGM College of Engineering & Technology, Noida",
      },
      {
        year: "2025",
        tag: "Industry",
        title: "Full-Stack Intern",
        org: "retailone.ai, Noida",
        note: "Joined in March 2025.",
      },
      {
        year: "2025",
        tag: "Recognition",
        title: "Certificate of Appreciation",
        org: "retailone.ai, from the founder & CEO",
        note: "Under three months into my internship, for the no-code website builder, end-to-end video support and the app roll-out.",
      },
      {
        year: "2025",
        tag: "Industry",
        title: "Software Development Engineer",
        org: "retailone.ai, Noida",
        note: "Hired full-time in September.",
      },
      {
        year: "2026 – now",
        tag: "Industry · Now",
        title: "Tech Lead",
        org: "retailone.ai, Noida",
        note: "Promoted in January 2026, ten months after joining. I lead engineering across AI, mobile and backend.",
        current: true,
      },
    ] satisfies PathEntry[],
  },

  work: {
    label: "03 — retailone.ai",
    heading: "Built in *production.*",
    intro:
      "retailone.ai builds AI for malls and the shops inside them, and its concierge, Eva, is live at multiple malls and open markets. This is what I've built and led there.",
    // The third number is worked out from the areas below, so it stays correct as you edit.
    stats: [
      { value: "10", unit: "mo", label: "Intern to Tech Lead" },
      { value: "~2,300", label: "Commits in 20 months" },
    ],
    totalLabel: "Things built or led",
    // Above each area's title, after its number: "01 · 05 items". {n} is the area's item count.
    areaCount: "{n} items",
    // The ruler in the left margin: its ends, with a tick for each month between them.
    ruler: { from: "Intern", to: "Tech lead", months: 10 },
    areas: [
      {
        title: "AI systems",
        summary: "Predictable pipelines, with the LLM as one small step.",
        items: [
          {
            title: "Eva, the AI concierge",
            detail:
              "Answers 12,500+ shopper questions a month across multiple malls and open markets, in the shopper's own language.",
          },
          {
            title: "Conversational shopping UI",
            detail:
              "Streamed answers with product cards, voice in and out, and add-to-cart from the chat.",
          },
          {
            title: "Product and offer search",
            detail:
              "Shoppers find products, variants and offers across the mall's stores, straight from the chat.",
          },
          {
            title: "Answer guardrails",
            detail:
              "Confidence checks and post-processing catch weak answers before a shopper sees them.",
          },
        ],
      },
      {
        title: "WhatsApp automation",
        summary:
          "WhatsApp handling that converts more leads with less manual work.",
        items: [
          {
            title: "Inbound message handling",
            detail:
              "Every incoming WhatsApp message handled and logged, with daily activity updates for the team.",
          },
          {
            title: "Automation engine",
            detail:
              "Automated replies, interactive menus and templates, run by a predictable state machine.",
          },
          {
            title: "Lead capture and alerts",
            detail:
              "Leads captured from chats and sent to sales instantly, saving the team 2–3 hours a day.",
          },
          {
            title: "Self-serve onboarding",
            detail:
              "Businesses sign up and connect WhatsApp themselves, without help from the team.",
          },
        ],
      },
      {
        title: "Mobile app",
        summary: "One Ionic + React codebase, on iOS and Android.",
        items: [
          {
            title: "Store releases",
            detail:
              "Run iOS and Android releases end to end, from signing to store review.",
          },
          {
            title: "Over-the-air updates",
            detail: "Fixes reach users in about 2 minutes, down from 1–2 days.",
          },
          {
            title: "Push notifications",
            detail:
              "Reliable push on Android and iOS, with images and custom alerts for new orders.",
          },
          {
            title: "Redesigns",
            detail:
              "Led several redesigns and moved the app onto one set of theme variables.",
          },
        ],
      },
      {
        title: "Payments & auth",
        summary: "The money and sign-in layer of the app.",
        items: [
          {
            title: "Subscriptions and payments",
            detail:
              "Razorpay subscriptions, per-shop payments, refunds and UPI QR.",
          },
          {
            title: "Wallet and coupons",
            detail:
              "Prepaid and pay-later wallets, with market- and shop-level coupons and cashback.",
          },
          {
            title: "Auth hardening",
            detail:
              "Cookie sessions with token revocation, and encrypted API responses.",
          },
        ],
      },
      {
        title: "Web and growth",
        summary: "Pages and media that bring in shops and shoppers.",
        items: [
          {
            title: "No-code website builder",
            detail:
              "Lets non-technical staff build and publish production pages. Earned a certificate of appreciation.",
          },
          {
            title: "Video and image pipeline",
            detail:
              "Upload to delivery for video and images, optimized at every step, with adaptive-bitrate streaming.",
          },
          {
            title: "SEO pre-rendering",
            detail:
              "Static pages for search engines, in front of an app-first product.",
          },
        ],
      },
      {
        title: "Team",
        summary: "How the engineering team grows and works.",
        items: [
          {
            title: "Growing engineers",
            detail:
              "Led two interns through to full-time roles, and recruited one of them.",
          },
          {
            title: "AI-assisted development",
            detail:
              "AI coding workflows, agent-ready docs and shared Git conventions for the team.",
          },
          {
            title: "Internal developer tools",
            detail:
              "Tools that make deploys, environment changes and monitoring safer for the team.",
          },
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
    "Production RAG",
    "Eva AI concierge",
    "WhatsApp Business Platform",
    "WhatsApp automation",
    "Lead capture",
    "OTA updates",
    "iOS + Android",
    "Razorpay + UPI",
    "Answer guardrails",
    "Video + image pipeline",
    "No-code site builder",
    "SEO pre-rendering",
    "Server-side rendering",
    "Static site generation",
    "Push notifications",
    "AI-assisted development",
  ],

  projects: {
    label: "04 — Projects",
    heading: "Built in my *own* time.",
    earlier: {
      label: "Earlier learning projects on GitHub →",
      href: "https://github.com/Hriday2406?tab=repositories",
    },
    // In place of a screenshot, for a project without an image.
    noImage: "Screenshot coming",
    // The custom cursor's word over a project row that has a main link.
    cursor: "Open",
    // The faint stamp beside the heading, three times round its ring. One short word.
    stamp: "Shipped",
    items: [
      {
        name: "Expensify",
        tagline: "A personal expense tracker",
        description:
          "Logs payments automatically from bank SMS, and keeps working offline until you reconnect. Built spec-first, with about 340 backend tests.",
        stack: ["Ionic React", "Capacitor", "Node", "PostgreSQL", "~340 tests"],
        image: "/projects/expensify.webp",
      },
      {
        name: "Sketchify",
        tagline: "Multiplayer party game",
        description:
          "Draw, guess and roast your friends over live voice, for 2–15 players, with AI writing the prompts and describing the drawings.",
        stack: ["React", "Socket.io", "LiveKit", "Redis", "OpenAI"],
        image: "/projects/sketchify.webp",
      },
      {
        name: "tally-xlsx",
        tagline: "Tally exports to Excel workpapers",
        description:
          "Built for a CA friend, who used it heavily: drop in a Tally export and get a formatted audit workpaper back, without the data leaving the browser.",
        stack: ["React", "TypeScript", "ExcelJS", "Runs in-browser"],
        image: "/projects/tally-xlsx.webp",
        primary: { label: "Open app", href: "https://tally-xlsx.hriday.dev/" },
        secondary: {
          label: "Code",
          href: "https://github.com/Hriday2406/tally-xlsx",
        },
      },
      {
        name: "Second Serve Delhi",
        tagline: "Site for a food-rescue non-profit",
        description:
          "A Delhi non-profit that gets surplus food from cafés and restaurants to people who need it, the same day. I built its website to bring in volunteers and food partners.",
        stack: ["React", "Vite", "TypeScript"],
        image: "/projects/second-serve-delhi.webp",
        primary: {
          label: "Visit site",
          href: "https://secondservedelhi.com/",
        },
      },
      {
        name: "FemFit",
        tagline: "Cycle-aware women's fitness",
        description:
          "Workouts and nutrition that adapt to the menstrual cycle. My neighbour and I took a vibe-coded app to a working prototype, and her pitch was 1 of 8 picked from ~40 at Kellogg.",
        stack: ["React", "TypeScript", "Node", "MongoDB"],
        image: "/projects/femfit.webp",
      },
    ] satisfies Project[],
  },

  contact: {
    label: "05 — Contact",
    heading: "Let's *talk.*",
    footerLine: "Tech Lead at retailone.ai, Noida",
  },
};

/** Everything built or led at retailone.ai: the items across the work areas. */
export const workTotal = site.work.areas.reduce(
  (sum, area) => sum + area.items.length,
  0,
);
