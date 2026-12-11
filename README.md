# hriday.dev

Personal site of Hriday Budhiraja: one page, built with Next.js (App Router), TypeScript and Tailwind CSS v4.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint && npm run typecheck
```

## Where things live

| What | Where |
| --- | --- |
| **All text and data** (hero, about, path, RetailOne work, projects, contact) | `src/content/site.ts` |
| Sections, one file each | `src/components/sections/` |
| Header, mobile menu, theme toggle | `src/components/header.tsx`, `src/components/theme.tsx` |
| Scroll animations (GSAP ScrollTrigger + Lenis) | `src/components/motion.tsx` |
| Colours for both themes, fonts, keyframes | `src/app/globals.css` |
| Metadata, fonts, analytics | `src/app/layout.tsx` |
| `/resume` redirect | `next.config.ts` (uses `site.resumeUrl`) |

### Editing content

- In any heading, wrap words in `*asterisks*` to set them in the italic serif accent: `"The *path* so far."`
- Projects: set `href: null` on a link that isn't ready. It shows as plain text, never a dead link.
- Add a screenshot by putting it in `public/projects/` and setting `image: "/projects/name.webp"` on the project.
- The "things built or led" number is counted from the work areas automatically.

### Theme

Dark is the default. Visitors can switch with the sun/moon button; the choice is remembered. Colours for each theme are CSS variables at the top of `globals.css`.

### Motion

Add `data-reveal` to fade an element in, `data-split` to a heading rendered with `<Rich split>` for the word-by-word reveal, and `data-draw` to a vertical line. Everything turns off when the visitor's system asks for reduced motion.

## Credits

The design is closely inspired by [Aitezaz Sikandar's portfolio](https://github.com/aitezazdev/Portfolio) (MIT License).
