# Content guide

Every word on hriday.dev comes from one file, **`src/content/site.ts`**. The stack icons in the ticker come from a second one, **`src/content/stack.ts`**. The components only handle layout, so you never need to open one to change what the site says. Change a value, save, and the page updates. With `npm run dev` running, the browser refreshes by itself.

This guide goes through `site.ts` from top to bottom. For each field it says what the field is, where it shows on the page, and how much text fits before the layout suffers. The lengths are guides, not hard limits. Check the result at phone width and on desktop.

- [Before you start](#before-you-start)
- [Site-wide details](#site-wide-details)
- [SEO and link previews](#seo-and-link-previews)
- [Navigation](#navigation)
- [Interface labels](#interface-labels)
- [Hero](#hero)
- [01 About](#01-about)
- [Contributions grid and snake game](#contributions-grid-and-snake-game)
- [02 Path](#02-path)
- [03 Work (RetailOne)](#03-work-retailone)
- [Quote](#quote)
- [Ticker](#ticker)
- [04 Projects](#04-projects)
- [05 Contact](#05-contact)
- [Worked out by the code](#worked-out-by-the-code)
- [What stays in the components](#what-stays-in-the-components)
- [Recipes](#recipes)
- [Before you publish](#before-you-publish)

---

## Before you start

**The file is TypeScript, not JSON.** Text goes in double quotes (`"like this"`), lists go in square brackets, and each entry ends with a comma. Apostrophes are fine inside double quotes (`"I'm"`). For a double quote inside text, use curly quotes (“ ”).

**Check your work** with `npm run typecheck`. It catches a missing required field, a misspelt field name and the wrong kind of value, such as a number where text belongs. It names the line it's unhappy with.

### Rules that apply everywhere

1. **Accent words.** In the six section headings marked **✱** in this guide, wrap words in asterisks to set them in the italic serif, in the accent colour: `"The *path* so far."`. Anywhere else the asterisks show up as typed.
2. **Placeholders.** Text in braces, such as `{n}` or `{total}`, is filled in by the code. Keep the braces and the name exactly as they are, but move them anywhere in the sentence. Each field lists the placeholders it understands. An unknown one is shown as typed.
3. **Unique within a list.** The page uses some text to tell list entries apart: path titles, work area titles, work item titles, project names, a project's stack chips, ticker phrases, About paragraphs, pipeline steps, stat labels, nav links and social links. Within each list, no two may be the same. Two the same cause a warning in the browser console and odd animation.
4. **Order is display order.** Lists show top to bottom, or left to right, in the order you write them.
5. **Some labels get their arrows added for you:** project links, social links, the hero buttons and the Resume button in the menu. Don't type arrows into those. Other labels, such as `path.cta`, show exactly what you type, arrows included.
6. **Section numbers are typed by hand.** These are the `"01 — About"` labels and `hero.sheet`. If you add, remove or reorder a section, renumber them. The numbers in the menu are automatic.
7. **Uppercase is automatic** wherever a field is marked _(caps)_: write normal case and the page sets it in capitals. The hero badge is the only exception: write it in capitals yourself.

---

## Site-wide details

These are used in several places across the page.

| Field           | What it is                      | Where it shows                                                                                                                                  | Notes                                                                                                                       |
| --------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `name.first` | Your first name | Hero, first line of the big name, letter by letter. Also the header logo's hover text and the footer. | One word. It's set very large: each extra letter widens the hero. |
| `name.last` | Your last name | Hero, second line, in the serif italic. Its weight follows the cursor. Also the header logo's hover text, the footer and the copyright line. | One word. |
| `url` | The live address | The header logo (the address without `https://`), canonical link, sitemap, `robots.txt`, link previews, structured data | With `https://`, without a trailing slash. |
| `email`         | Your public email               | Contact section (large link and Copy button) and the menu ("Say hello")                                                                         | Anyone visiting can see it.                                                                                                 |
| `location` | `{ city, countryCode }`: where you live | Not shown as text. Search engines read it from the page's structured data. | `countryCode` is the two-letter code, such as `"IN"`. |
| `job` | `{ title, company }`: your current role | Not shown as text. Search engines read it from the page's structured data. | Update it when you change jobs: the hero badge, SEO and Path text don't update it, and it doesn't update them. |
| `timeZone`      | Your time zone, as an IANA name | Runs the live clock in the footer and menu. Also decides which day counts as "today" in the contributions grid.                                 | For example `"Asia/Kolkata"`. Full list: [IANA time zones](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones).   |
| `timeZoneLabel` | Short name of the zone          | After the clock: "4:05 pm IST"                                                                                                                  | A few capital letters.                                                                                                      |
| `resumeUrl`     | Where your resume lives         | `hriday.dev/resume` redirects here. The hero, footer and menu all link to `/resume`, so this is the only place to change when the resume moves. | **Restart `npm run dev`** after changing it: redirects are only read at startup.                                            |
| `socials`       | List of `{ label, href }`       | Footer "Socials" column, the menu, and the structured data (it tells Google these profiles are yours)                                           | `label` is the site's name, such as `"GitHub"`. `href` is the full profile URL. Two or three fit best.                      |

---

## SEO and link previews

`seo` is what Google and link previews show. It doesn't appear on the page itself.

| Field             | What it is    | Where it shows                                                                                             | Notes                                                                                                           |
| ----------------- | ------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `seo.title`       | Page title    | Browser tab, the headline of the Google result, and the title of link previews on LinkedIn, WhatsApp and X | Google shows about the first 60 characters and cuts the rest. Put your name and the most important words first. |
| `seo.description` | Short summary | Text under the title in Google results and link previews                                                   | 120–160 characters. One or two plain sentences.                                                                 |

The preview image is a fixed file, `public/og-image.png` (1200 × 630). It doesn't change with `seo`. If it shows an old title or job, replace the file.

---

## Navigation

`nav` is a list of five `{ label, href, note }` entries, one per section. It drives:

- the pill bar in the hero header (desktop),
- the floating menu (all screen sizes), with a number and the note beside each entry,
- the ring on the floating menu button, with one arc per entry,
- the footer's "Menu" column. It shows the **first four** entries and then Resume, and leaves out the last entry because you're already in the contact section. Keep Contact last.

| Field   | What it is                                                            | Notes                                                                                                                                                                         |
| ------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label` | The link text                                                         | One word.                                                                                                                                                                     |
| `href`  | `#` followed by the section's id                                      | The ids are fixed in the components: `#about`, `#path`, `#work`, `#projects`, `#contact`. Only change one together with its section's id.                                     |
| `note`  | Small text at the right of the entry in the open menu (tablet and up) | A few words. `{n}` works on two entries only. On Work it becomes the number of things built or led, counted from `work.areas`. On Projects it becomes the number of projects. |

---

## Interface labels

`labels` holds small interface words used in more than one place, so each one is changed once.

| Field | Where it shows | Notes |
| --- | --- | --- |
| `labels.resume` | Third hero button, the footer's Menu column and the button in the open menu. All of them link to `/resume`. | One word. |
| `labels.menu` | Above the links in the open menu *(caps)*, and the footer's column heading *(caps)* | |
| `labels.socials` | Column heading in the menu and the footer *(caps)* | |
| `labels.localTime` | Heading above the clock in the menu and the footer *(caps)* | |
| `labels.sayHello` | Heading above your email in the open menu *(caps)* | |
| `labels.copy` | The copy-email button in the contact section and the menu *(caps)*, and the cursor's word over it | One short word: it sits in a small button. |
| `labels.copied` | The same button for two seconds after copying | Same length as `copy`. |

---

## Hero

`hero` is the first screen: your name, very large, on the blueprint grid.

| Field              | What it is                                       | Where it shows                                             | Notes                                                                                                                                                                       |
| ------------------ | ------------------------------------------------ | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `hero.tagline`     | One sentence on what you do                      | Under your name, about 20–25 px, at most 540 px wide       | About 90 characters at most (two or three lines). Plain text.                                                                                                               |
| `hero.roles`       | Your areas, as a short list                      | Small line in the accent colour under the tagline _(caps)_ | Separate the items with `·`. Three items fit on one phone line.                                                                                                             |
| `hero.buttons` | `{ work, contact }`: the first two buttons under the tagline | Pill buttons *(caps)*. `work` jumps to Work and `contact` to Contact. The third button is `labels.resume`. | One to three words each. On hover each rolls to the same words with an arrow: ↓, → and ↗. |
| `hero.badge`       | Text around the spinning circle beside your name | Large screens only                                         | **Write it in capitals.** The ring holds **about 34 characters**: fewer leaves a gap, more overlaps itself. End with a separator (` •`) so the loop runs on into the start. |
| `hero.coordinates` | Drafting note                                    | Bottom-left corner of the hero, tablet and up _(caps)_     | Your coordinates, or any short note.                                                                                                                                        |
| `hero.sheet`       | Drafting note                                    | Bottom-right corner, tablet and up _(caps)_                | `"Sheet 00 / 05"`: the hero is sheet 00 of the five numbered sections. Change `05` if the number of sections changes.                                                       |

---

## 01 About

`about` is the rounded sheet that slides up over the hero.

| Field                     | What it is                              | Where it shows                                                  | Notes                                                                                                                   |
| ------------------------- | --------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `about.label`             | Section label                           | Above the heading _(caps)_                                      | `"01 — About"`.                                                                                                         |
| `about.heading` ✱         | Section heading                         | Left column, 44–80 px                                           | About 40 characters at most (two or three lines).                                                                       |
| `about.paragraphs`        | List of paragraphs                      | Right column. Each one lights up word by word as you scroll.    | Two or three paragraphs of one to three sentences each. Plain text: asterisks don't work here.                          |
| `about.pipeline`          | List of steps                           | Row of chips joined by arrows: `request → retrieve → llm → …`   | Four to six steps, one short word each, lower case. They wrap on phones.                                                |
| `about.pipelineHighlight` | The step to fill with the accent colour | One chip in the pipeline                                        | Must match one of the `pipeline` steps **exactly**, same spelling and case. If it matches none, no chip is highlighted. |
| `about.principles`        | List of short phrases                   | One line of small grey text under the pipeline, joined with `·` | Three to five phrases of two to five words each.                                                                        |

### Contributions grid and snake game

`about.contributions` holds the contribution grid at the bottom of About and the lines of the snake game hidden in today's square. Most of it is game copy you'll rarely need to change. For the grid's setup (token, private contributions settings), see the README's [Contributions grid](README.md#contributions-grid) section.

| Field                                  | What it is                                                                                           | Placeholders                                                                    |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `accounts`                             | `{ github: [...], gitlab: [...] }`: the usernames whose day-by-day counts are added together         | —                                                                               |
| `caption`                              | The line above the grid. Separate its parts with `·`: on narrow screens it only wraps between parts. | `{total}` (counts up), `{days}`, `{weeks}` (becomes `everyWeek` or `someWeeks`) |
| `everyWeek`                            | Replaces `{weeks}` when every week of the year had activity                                          | —                                                                               |
| `someWeeks`                            | Replaces `{weeks}` otherwise                                                                         | `{active}`, `{all}`                                                             |
| `sources.both` / `.github` / `.gitlab` | Line naming where the numbers came from. Which one shows depends on which hosts answered.            | —                                                                               |
| `hint`                                 | Small text under today's square (mouse or trackpad only)                                             | —                                                                               |
| `tip.total`                            | Hover card on a day with activity                                                                    | `{n}`                                                                           |
| `tip.one`                              | The same card for a day with exactly one contribution                                                | —                                                                               |
| `game.label`                           | What screen readers say for today's square                                                           | `{s}`: game length in seconds                                                   |
| `game.cursor` | The custom cursor's word over today's square (mouse or trackpad) | — |
| `game.started`                         | Announced to screen readers when a game starts                                                       | —                                                                               |
| `game.status`                          | Replaces the caption while playing                                                                   | `{time}`: time left. `{n}`: contributions eaten.                                |
| `game.bite`                            | Flashes when the snake bites itself                                                                  | `{s}`: seconds lost                                                             |
| `game.regrow`                          | Shown after the ending line while the grid fills back in                                             | —                                                                               |
| `game.newBest`                         | Added to the ending line on a personal best (remembered in the visitor's browser)                    | —                                                                               |
| `game.endings`                         | The line shown when the game ends. See below for which one is picked.                                | See below                                                                       |

The game picks one ending by how much of the year's contributions were eaten:

| Ending   | When                                                                                                      | Placeholders                                                                |
| -------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `all`    | Every square was eaten                                                                                    | —                                                                           |
| `none`   | Nothing was eaten                                                                                         | —                                                                           |
| `few`    | Less than 10%                                                                                             | `{n}`                                                                       |
| `most`   | 90% or more                                                                                               | `{p}`: the percentage, at most 99                                           |
| `month`  | Anything between, when it's no more than the contributions in the grid's first month                      | `{n}`, `{month}`                                                            |
| `months` | Anything between, when it's more than a month's worth. The months are counted from the start of the grid. | `{n}`, `{from}`, `{to}`. These include the year when the range crosses one. |

---

## 02 Path

`path` is the dark section with the timeline, from college to now.

| Field            | What it is             | Where it shows                                      | Notes                                                                                                |
| ---------------- | ---------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `path.label`     | Section label          | Above the heading _(caps)_                          | `"02 — Path"`.                                                                                       |
| `path.heading` ✱ | Section heading        | Centred, 48–88 px                                   | About 30 characters at most.                                                                         |
| `path.cta`       | Button text            | Pill under the timeline that jumps to Work _(caps)_ | Type the arrow yourself if you want one: `"What I've built there ↓"`.                                |
| `path.entries`   | List of timeline cards | See below                                           | **Oldest first.** On phones they run down one side. On desktop they alternate, starting on the left. |

Each entry in `path.entries`:

| Field     | Required | What it is                                        | Notes                                                                                                                   |
| --------- | -------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `year`    | yes      | Date beside the dot                               | Free text: `"2024"`, `"2021–25"`, `"2026 – now"`. At most about 10 characters: the slot is 80 px wide on desktop.       |
| `tag`     | yes      | Small accent line at the top of the card _(caps)_ | A category: Education, Industry, Leadership, Recognition. Combine with `·`, as in `"Industry · Now"`.                   |
| `title`   | yes      | Card heading                                      | About 35 characters at most. **Unique** among entries.                                                                  |
| `org`     | yes      | Small grey line under the divider                 | Organisation, then city.                                                                                                |
| `note`    | no       | One sentence under `org`                          | Leave the field out for no note.                                                                                        |
| `current` | no       | `true` for the role you're in now                 | That card gets an accent border, a larger accent title, a pulsing dot and an accent year. **Use it on one entry only.** |

---

## 03 Work (RetailOne)

`work` comes straight after the timeline: the timeline's line runs into it. It shows a stat strip, then each area of work as a row of tiles.

| Field             | What it is               | Where it shows                                                                                    | Notes                                                                                                                           |
| ----------------- | ------------------------ | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `work.label`      | Section label            | Above the heading _(caps)_                                                                        | `"03 — RetailOne"`.                                                                                                             |
| `work.heading` ✱  | Section heading          | Centred, 48–96 px                                                                                 | About 35 characters at most.                                                                                                    |
| `work.intro`      | Short paragraph          | Under the heading, lights up word by word, at most 620 px wide                                    | One or two sentences.                                                                                                           |
| `work.stats`      | List of **two** stats    | The strip of big numbers                                                                          | A third stat is always added at the end (see `totalLabel`). The strip has three columns, so keep exactly two here.              |
| `work.totalLabel` | Label for the third stat | Under the automatic number                                                                        | The number is the count of all items across `work.areas`, so it stays correct as you edit.                                      |
| `work.areaCount` | Item count above each area's title | After the area's number: `01 · 05 items` | `{n}` becomes the area's number of items, written with two digits. |
| `work.ruler`      | `{ from, to, months }`   | Vertical ruler in the left margin that fills as you scroll. Only on screens 1400 px wide or more. | `from` and `to` are the labels at its ends _(caps)_. `months` is the number of steps between them: it draws `months + 1` ticks. |
| `work.areas`      | List of work areas       | One row each                                                                                      | See below.                                                                                                                      |

Each stat in `work.stats`:

| Field   | Required | What it is                           | Notes                                                                                                                                 |
| ------- | -------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `value` | yes      | The number, written as text: `"10"`  | A **whole number** counts up from zero when it comes into view. Anything else, such as `"10+"`, is shown as typed, without the count. |
| `unit`  | no       | Small serif italic after the number  | Short: `"mo"`, `"yrs"`.                                                                                                               |
| `label` | yes      | Small line under the number _(caps)_ | A few words. **Unique** among the stats.                                                                                              |

Each area in `work.areas` shows as a row. On the left are its number and item count (`01 · 05 items`: both numbers are automatic, the words come from `work.areaCount`), the title and the summary. On the right, its items show as a grid of tiles.

| Field            | What it is                          | Notes                                                                                                        |
| ---------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `title`          | Area name, 32–48 px                 | One to three words. **Unique** among areas.                                                                  |
| `summary`        | One line under the title            | One short sentence.                                                                                          |
| `items`          | List of `{ title, detail }` tiles   | Adding or removing a tile also updates the third stat, this area's item count and the Work note in the menu. |
| `items[].title`  | Tile heading, 18 px bold            | Tiles are at least 240 px wide, so up to about 28 characters stays on one line. **Unique** across all areas. |
| `items[].detail` | One sentence under the tile heading | About 100 characters at most.                                                                                |

> **Public-only rule** (from the rebuild plan): every tile must pass this test. _Could someone outside the company already know this, or is it how you think rather than something the company owns?_ No internal names, metrics, client data or unreleased products.

---

## Quote

`quote` is the two lines above the crossed ticker bands, between Work and Projects.

| Field           | What it is                 | Notes                                             |
| --------------- | -------------------------- | ------------------------------------------------- |
| `quote.label`   | Small label above _(caps)_ | Two or three words.                               |
| `quote.setup`   | First line, quieter grey   | One line on desktop: about 40 characters at most. |
| `quote.point` ✱ | Second line, bold          | The line that lands. Same length as `setup`.      |

---

## Ticker

The two bands that cross in an X.

**`ticker`** (in `site.ts`) is a list of phrases for the text band, separated by ✦ as they scroll past. Use one to four words each, and no two the same. The speed adjusts to the number of phrases (each one gets 5.5 seconds), so add as many as you like.

**The icon band** comes from `src/content/stack.ts`. Each entry is `item(siSomething)`, or `item(siSomething, "Name to show")` when the icon's own name isn't the one you want. The name shows under the icon on hover, and always on touch screens. To add a technology:

1. Find it on [simpleicons.org](https://simpleicons.org). Its export is `si` followed by the icon's slug with a capital first letter, for example `siDocker` or `siNextdotjs`. If you type `si` and part of the name inside the import braces, your editor will suggest it.
2. Add it to the `import { … } from "simple-icons"` list at the top.
3. Add `item(siDocker),` to the `stack` list where you want it to appear.

Brands that Simple Icons doesn't have can't be added this way.

---

## 04 Projects

`projects` is the list of things you've shipped. On desktop each project is a row. Hovering a row opens its tagline, description and stack chips, and shows the screenshot in a floating card that follows the pointer. On phones each project is a card, and the cards stack up as you scroll.

| Field                | What it is        | Where it shows             | Notes                                                    |
| -------------------- | ----------------- | -------------------------- | -------------------------------------------------------- |
| `projects.label`     | Section label     | Above the heading _(caps)_ | `"04 — Projects"`.                                       |
| `projects.heading` ✱ | Section heading   | 48–96 px                   | About 30 characters at most.                             |
| `projects.earlier`   | `{ label, href }` | Small link under the list  | For older work. Type the arrow yourself if you want one. |
| `projects.items`     | List of projects  | One row or card each       | Numbered 01, 02… automatically, in the order written.    |
| `projects.noImage` | Placeholder text | In place of the screenshot, under the project's name, for a project without an `image` *(caps)* | A few words. |
| `projects.cursor` | `{ open, soon }`: the custom cursor's word over a project row (desktop, mouse or trackpad) | `open` over a row whose main link works, `soon` over one whose `href` is `null` | One short word each. |
| `projects.stamp` | The faint stamp beside the heading | Repeated three times round its ring, large screens only *(caps)* | **One short word**, about 8 letters at most. The letters are spaced to fill the ring, so a longer word squeezes them together. |

Each project in `projects.items`:

| Field         | Required | What it is                                                | Where it shows                                                                                                                 | Notes                                                                                                                                                                                                                                                                                                  |
| ------------- | -------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`        | yes      | The project's name                                        | Large heading: 40–64 px on desktop, 28 px on phones. Also the screenshot's alt text and the placeholder.                       | One or two words. **Unique.**                                                                                                                                                                                                                                                                          |
| `tagline`     | yes      | What it is, in a few words                                | Desktop: bold lead-in before the description, **with a full stop added after it**. Phones: small line under the name _(caps)_. | About 35 characters at most. **Don't end it with a full stop.**                                                                                                                                                                                                                                        |
| `description` | yes      | What it does for its user                                 | Desktop: after the tagline. Phones: under the name.                                                                            | One or two sentences, about 200 characters at most. Desktop shows it right after the tagline, so don't repeat it.                                                                                                                                                                                      |
| `stack`       | yes      | List of chips                                             | Under the description                                                                                                          | Three to five short chips. Facts other than technologies work too: `"~340 tests"`. **Unique** within the project.                                                                                                                                                                                      |
| `image`       | no       | Screenshot                                                | Desktop: the floating hover card. Phones: the top of the card.                                                                 | Put the file in `public/projects/` and write the path from `public`: `"/projects/expensify.webp"`. It's shown at **16:10** and cropped from the top, so the top of the screenshot matters most. 1600 × 1000 WebP is a good size. Without an image, a placeholder shows the name and `projects.noImage`. |
| `primary`     | yes      | `{ label, href }`: the main link (live app or demo video) | See below                                                                                                                      |                                                                                                                                                                                                                                                                                                        |
| `secondary`   | no       | `{ label, href }`: a second link, usually the code        | Desktop: smaller, under the primary link. Phones: on its own row at the bottom of the card.                                     | Same `href: null` rule as `primary`.                                                                                                                                                                                                                                                                   |

How `primary` behaves:

|         | With an `href`                                                                                             | With `href: null` (not ready yet)                                   |
| ------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Desktop | The whole row is clickable. The cursor shows `projects.cursor.open`. The label shows at the top right, followed by ↗ or →. | The label shows faded and isn't clickable. The cursor shows `projects.cursor.soon`. |
| Phones  | A round accent button with an arrow                                                                        | The label shows in a small pill where the button would be           |

So when a link isn't ready, write its label as a status, such as `"Demo video soon"`. It's never shown as a dead link.

---

## 05 Contact

`contact` is the dark footer: the big heading, your email, and the columns below them.

| Field                | What it is         | Where it shows                     | Notes               |
| -------------------- | ------------------ | ---------------------------------- | ------------------- |
| `contact.label`      | Section label      | Above the heading _(caps)_         | `"05 — Contact"`.   |
| `contact.heading` ✱  | Section heading    | Very large, 64–152 px, centred     | Two or three words. |
| `contact.footerLine` | One line about you | Under your name at the bottom left | A few words.        |

The rest of the footer comes from the [site-wide details](#site-wide-details) (`email`, `socials`, `name`, `timeZone`), from `nav` and from [`labels`](#interface-labels).

---

## Worked out by the code

Don't type these. They're counted or read when the page builds or loads.

| What                                       | Comes from                                                |
| ------------------------------------------ | --------------------------------------------------------- |
| Third Work stat ("Things built or led")    | Number of items across all `work.areas`                   |
| The numbers in `01 · 05 items` on each area | The area's position and its number of items |
| `{n}` in the Work and Projects menu notes  | The same item count, and the number of projects           |
| Project numbers (01, 02…) and menu numbers | Position in their list                                    |
| Contribution numbers                       | GitHub and GitLab, fetched on the server, refreshed daily |
| Year in the copyright line                 | The visitor's current year                                |
| Local time                                 | `timeZone`, ticking in the visitor's browser              |

---

## What stays in the components

Every word you can see on the page comes from `site.ts`. Three things don't:

- **Screen-reader labels.** These are read aloud but never shown: "Open menu", "Close menu", "Scroll to About", "Switch to light theme" and "Switch to dark theme", and the names of the navigation areas ("Main", "Menu", "Footer") and the stack list ("Stack"). They're in the components that use them: `menu.tsx`, `hero.tsx`, `theme.tsx`, `header.tsx`, `contact.tsx` and `sections/work.tsx`.
- **The arrows** added to buttons and links (↓ → ↗), which say where each one goes.
- **The link preview image,** `public/og-image.png`, set in `src/app/layout.tsx`.

---

## Recipes

### Add a project

1. Add the screenshot to `public/projects/`, at 16:10 (for example 1600 × 1000, WebP).
2. Add an entry to `projects.items`, in the position you want:

```ts
{
  name: "Project name",
  tagline: "What it is, in a few words",
  description: "One or two sentences on what it does for whoever uses it.",
  stack: ["React", "TypeScript", "Node"],
  image: "/projects/project-name.webp",
  primary: { label: "Open app", href: "https://example.com/" },
  secondary: { label: "Code", href: null },
},
```

The project number, the menu's Projects note and the phone card all update by themselves.

### Add a timeline entry

Add it to `path.entries` in date order. If it's your new current role, give it `current: true` and remove `current` from the old entry.

### Add a work tile

Add `{ title, detail }` to the right area's `items`. The third stat, the area's item count and the menu note all update. Check the tile against the public-only rule.

### Move the resume

Change `resumeUrl`, then restart `npm run dev`. Every Resume button already points to `/resume`.

### Change jobs

1. `path.entries`: add the new role with `current: true`, and remove `current` from the old one.
2. `hero.badge`, `hero.tagline`, `hero.roles`.
3. `seo.title` and `seo.description`.
4. `about.paragraphs`.
5. `work`: the label and intro name the company. Decide what happens to the section.
6. `job`, and `location` if you move. Search engines read these from the page's structured data.
7. `public/og-image.png`, if it shows the job.

---

## Before you publish

1. `npm run typecheck && npm run lint && npm run build`: all three must pass.
2. Look at the page at phone width (360 px) and on desktop, in dark and light mode. Hover each project row, and scroll through the phone cards.
3. Click every link: projects, socials, Resume, and the earlier-work link.
4. Run every Work tile and project line through the public-only rule.
