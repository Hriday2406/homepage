# hriday.dev

Personal site of Hriday Budhiraja: one page, built with Next.js (App Router), TypeScript and Tailwind CSS v4.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint && npm run typecheck
```

The contributions grid in About reads `GITHUB_TOKEN` from a `.env` file at the root (git ignores it). Without it the grid shows GitLab only. See [Contributions grid](#contributions-grid).

## Where things live

| What | Where |
| --- | --- |
| **All text and data** (hero, about, path, RetailOne work, projects, contact) | `src/content/site.ts` |
| Sections, one file each | `src/components/sections/` |
| Header, menu, theme toggle | `src/components/header.tsx`, `src/components/menu.tsx`, `src/components/theme.tsx` |
| Scroll and pointer animations (GSAP ScrollTrigger + SplitText, Lenis) | `src/components/motion/` |
| Custom cursor | `src/components/cursor.tsx` |
| Contributions grid: data (GitHub + GitLab, fetched on the server, refreshed daily) and markup | `src/lib/contributions.ts`, `src/components/sections/contributions.tsx` |
| Snake game in today's cell: rules, page driver, ending lines and card, trigger | `src/components/snake/` (tuning constants at the top of `game.ts`, the ending's timings at the top of `play.ts`) |
| Text roll (`<Roll>`) and curved section edge (`<Curve>`) | `src/components/ui.tsx` |
| Springs and the frame loop behind the cursor, magnetic pull and project preview | `src/lib/spring.ts` |
| Colours for both themes, fonts, keyframes | `src/app/globals.css` |
| Metadata, fonts, analytics and Speed Insights | `src/app/layout.tsx` |
| Link preview image, drawn from `site.ts` at build time | `src/app/opengraph-image.tsx` |
| `/resume` redirect | `next.config.ts` (uses `site.resumeUrl`) |

### Editing content

**[CONTENT.md](CONTENT.md) explains every field in `site.ts`:** where it shows, how long it can be, and what the code fills in for you. The short version:

- In any heading, wrap words in `*asterisks*` to set them in the italic serif accent: `"How I *got* here."`
- Projects: leave a link out until it works, rather than linking to something not ready. A project can have no links at all.
- Add a screenshot by putting it in `public/projects/` and setting `image: "/projects/name.webp"` on the project.
- The "things built or led" number is counted from the work areas automatically.

### Theme

Dark is the default. Visitors can switch with the sun/moon button; the choice is remembered. Colours for each theme are CSS variables at the top of `globals.css`.

### Fonts

Geist and Geist Mono are cut down to the characters the site uses, which halves their size (`src/app/fonts/`, loaded in `layout.tsx`). A character outside that set, such as another alphabet or an emoji, shows in the fallback font. To add one, put it in the list in `scripts/subset-fonts.sh` and run `sh scripts/subset-fonts.sh` (it needs `pip install fonttools brotli`). Run it again after updating the `geist` package too. Fraunces comes straight from `@fontsource-variable/fraunces`, which already ships a Latin-only file.

### Contributions grid

The grid adds up the accounts in `site.about.contributions.accounts`, day by day, on the server. The page is rebuilt at most once a day to keep it current. If one source fails, the grid shows the others; if nothing loads, it's left out (or, during the daily rebuild, yesterday's page stays up).

- **GitHub** needs `GITHUB_TOKEN`: a fine-grained token on Hriday2406 with public repositories (read-only) and no permissions. It only signs the request in; the calendars are public profile data. Set it in Vercel → Project → Settings → Environment Variables for Production and Preview, and in `.env` locally. Renew it before it expires.
- **GitLab** needs nothing. It reads the profile's public calendar.
- The work accounts only count private work while their profiles share it as anonymous counts: "Private contributions" on in Hriday24's GitHub profile settings, and "Include private contributions on my profile" on in hridayidigizen's GitLab preferences. Turn either off and that account's private work drops out of the grid.

### Motion

Most effects are switched on with an attribute in the markup and run by `src/components/motion/`:

| Attribute | Effect |
| --- | --- |
| `data-split` | A heading's letters rise and tip into place |
| `data-words` | A paragraph lights up word by word as you scroll |
| `data-reveal` / `data-stagger` | Fades and rises in / does that for each child in turn |
| `data-line`, `data-draw` | An accent rule wipes in / a vertical line draws as you scroll |
| `data-count="19"` | The number counts up |
| `data-contrib` | The contributions grid fills in, in a diagonal wave that ends on today's square |
| `data-magnetic` (`="0.3"`) | Leans towards the pointer (optional strength) |
| `class="btn-fill"` + `[--fill:…]` | Colour floods in from where the pointer entered |
| `data-cursor="View"` | The custom cursor grows and shows that label |

The hero intro is plain CSS (`.hero-char`, `.hero-line`, `.rise` in `globals.css`), so it plays before JavaScript loads. The hero stays pinned while About slides over it, the header slides away and the floating menu button takes over. The cursor and magnetic effects only run with a mouse or trackpad. Everything turns off when the visitor's system asks for reduced motion.

The scroll effects are set up a few elements at a time, with breaks for the browser in between, so a phone can still respond while the page loads (`SLICE_MS` in `motion/index.tsx`). A new effect that works through a list of elements should do the same: write it as a generator (`function*`) and `yield` after each element, like the ones in `motion/scroll.ts`.
