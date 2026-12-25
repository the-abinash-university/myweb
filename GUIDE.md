# Learning and maintaining this site

Part 1 is all you need for everyday updates. Parts 2 to 4 teach you how the site works, so you can change it yourself.

## Part 1: Everyday updates

Everything visitors read is in `src/content/`.

| To change | Edit |
| --- | --- |
| Home page line (`heading`), words for the six seasons, profile links, email | `home.md` |
| About page and photo | `about.md` |
| Books you're reading | `reading.md` |
| Posts and tutorials | a file in `writing/` |
| The wire on the home page and its pages | a file in `topics/` |
| Side projects | a file in `projects/` |
| Tools I am building | a file in `tools/` |
| Papers and talks | a file in `publications/` |
| Sanskrit verses | a file in `sanskrit/` |

### Publish a post

1. Copy `writing/_template.md` to a new name, such as `writing/effective-grounding.md`. The file name becomes the address: `/posts/effective-grounding/`.
2. Fill in the block between the `---` lines (the *frontmatter*), then write below it.
3. Run `npm run dev` and open http://localhost:4321. Drafts are visible here, with a "Draft" label.
4. When it's ready, delete the `draft: true` line.
5. Run `npm run build`. If it finishes without an error, publish:

```sh
git add .
git commit -m "Add post on effective grounding"
git push
```

Projects and publications work the same way. A section joins the menu when it has its first published entry. Sanskrit is kept out of the main engineering menu on purpose: it is reached from a quiet link in the footer and from the About page. To put it back in the menu, remove the `section === 'sanskrit'` skip in `src/components/Header.astro`. To add a whole new page, put a file such as `teaching.md` directly in `src/content/`, with a `title` and `description`.

### Temples behind the pages

Each part of the site has a feat of Hindu temple engineering behind it, drawn in faint lines. A soft wash of paper sits over the drawing where the words are, so it never fights the text. The drawings are in `src/lib/temples.ts`; the lines are named after the temples (Kailasa, Angkor Wat, Kashi Vishwanath and others). They are geometry, not photographs, so nobody else owns them. They are simplified and not to scale. The descriptions of these temples live in the Temples section under Sanskrit, not on every page.

| Page | Drawing | Name in the code |
| --- | --- | --- |
| Home | Spire at Khajuraho, also seen by the river in the landscape | `spire` |
| Projects | Stepped tank at Modhera | `tank` |
| Writing | Iron pillar of Delhi | `pillar` |
| Publications | Tower at Thanjavur | `tower` |
| Sanskrit | The square of 64 | `plan` |
| Topics | Wheel at Konark | `wheel` |
| About, Reading and others | Corridor at Rameswaram | `corridor` |

To give a section another drawing, change its `temple` in `src/lib/content.ts`. To make them all fainter or stronger, change `opacity` under `.backdrop` in `global.css`. Check any date or number in two sources before you write it.

### Temples on the horizon, and the Temples section

At the foot of every page but home, the sun or moon comes up behind a great temple. The same temples appear in the Temples tab of the Sanskrit area (`/sanskrit/temples/`, drawn by `src/components/Temples.astro`), each with a freely licensed photograph, a brief description and a credit. The Sanskrit area has its own little home at `/sanskrit/`, with its own mulberry-and-ivory colours (`:root[data-area='sanskrit']` in `global.css`) and three tabs joined by `src/components/SanskritTabs.astro`: Home (`/sanskrit/`), Verses (`/sanskrit/verses/`) and Temples (`/sanskrit/temples/`). Each verse still has its own page at `/sanskrit/<name>/`. The seasonal plant and its words from Kālidāsa's Ṛtusaṃhāra sit at the foot of the Sanskrit home. Each temple is one file in `src/content/temples/`: its name, place, description, photograph, credit, drawing and sources.

- **Who goes where.** The site deals the temples out like a shuffled deck, and shuffles again each day you publish. Every tab and topic gets a temple of its own, and a page inside a tab never shows the same one as the tab. With more pages than temples, some do come round again deeper in the site.
- **Keep one in place.** Add `page: /about/` to a temple's file. It then shows there and nowhere else. Two are fixed now: Pashupatinath on About, and Bijli Mahadev, the temple of lightning, on Electromagnetic transients. Delete the line to let it wander.
- **Add a temple.** Copy `temples/_template.md`. Its `drawing` is one of the names in `src/lib/skylines.ts` (for the horizon), and `order` sets its place in the Temples gallery. A temple with a shape of its own needs a new drawing there.
- **Photographs.** Use only freely licensed pictures, such as those on Wikimedia Commons, and put the file in `src/assets/temples/`. Fill in `credit`, `license`, `licenseUrl` and `photoSource` (the picture's own Commons page). The credit is shown under the photo, which the license requires. Astro shrinks the image to web size by itself.
- **Keep it true.** Say only what two good sources agree on, list them under `sources`, and leave out disputed numbers. For temples that were attacked, say what happened, when, and who rebuilt. Then nobody can argue with the page.

The Himalaya stands behind the temples that belong to it, and Machapuchare behind the home page landscape. In the rainy season the clouds hide the snows, as they do in life.

### Add a tool

Each tool on the Tools page is one file in `src/content/tools/`. Copy `tools/_template.md` and fill in `title`, `order` (its place on the page), `status` (for example `In progress` or `Available`) and `description`. When a tool has a live address or public code, add `url` and/or `repo`. Delete `draft: true` to show it.

### Add a Sanskrit verse

Copy `sanskrit/_template.md` and fill it in: the verse, how to read it, and its meaning. A line or two of your own is enough; the verse should do the talking. Word lists from earlier verses are kept in their files but are no longer shown; readers can follow the source links to learn more. To rename the section, change its `label` in `src/lib/content.ts`.

- **Check it twice.** Compare the text and meaning with two published sources, and link to both. AI tools make convincing mistakes in Sanskrit.
- **Say where help came from.** The line about AI on every Sanskrit page is `aiNote` in `src/lib/content.ts`. Change it if the way you work changes.
- **Write the meaning yourself.** The old texts are free to use, but modern translations, commentaries and recordings often aren't.
- **Go slowly.** One good verse a month is plenty.

### The six seasons

The rule for the landscape is *satya*, truth: show only what really happens in that season. Light mode is day, with the sun. Dark mode is night, with the moon and stars. At night the elephants stay awake, the geese, cranes and blackbuck rest, and the peacock sleeps in the tree. Animals are mostly still: small, slow movements only. Only the blackbuck walk, and nothing turns around. Each animal has its real colour, darker by moonlight.

The site changes with the season: its colours, the landscape on the home page, and the plant beside the text. Visitors can choose another season under the landscape, and their choice lasts until they close the tab.

| To change | Edit |
| --- | --- |
| The words, the true note under the landscape, or the credit for a plant | `seasons` in `home.md` |
| The weather: wind, rain, what grows, how low the wires hang | the `SEASONS` table at the top of `public/wind.js` |
| Which animals appear, and where they stand | `animals` in `src/components/Seasons.astro`; the drawings are in `src/assets/animals/` |
| How the animals feed, look up and walk, and the peacock's colours | the `MOVES` table in `public/wind.js` |
| The colours of the other animals, by day and by night | `data-animal` in `src/styles/global.css` |
| The colours | the "six seasons" block in `src/styles/global.css` |
| A plant | replace its file in `src/assets/seasons/`. Use a drawing on a transparent background: only its shape is used, and the season supplies the colour. |

### Frontmatter fields

| Field | Used in | Notes |
| --- | --- | --- |
| `title`, `description` | everything | Required. Search results often show both. |
| `pubDate` | entries | `2026-12-25`. Required for writing. Newest comes first. |
| `tags` | entries | `[tutorial, protection]` |
| `topics` | entries | `[grid-planning]`. Lists the entry on that topic's page. Use file names from `topics/`. |
| `time`, `order` | topics | The word on the wire, and its position |
| `wave`, `waveCaption` | topics | The curve at the top of the page, and the words under it. Choose `switching`, `fault`, `frequency` or `planning`, or leave both out. |
| `draft: true` | everything except `home.md` | Hides it from the real site |
| `publicationUrl` | publications | Link to the paper or event |
| `verse`, `words` | Sanskrit | The verse is required. Older word lists stay in their files but are not shown on the page. |
| `photo`, `photoAlt` | pages | Path to the image, and a description of it |

Put quotes around a title that contains a colon: `title: "Grounding: a primer"`.

### Markdown you'll use

```md
## Heading
**bold**, *italic*, ==highlight==
[link text](https://example.com)
![Describe the picture](../../assets/my-diagram.png)
```

Keep images in `src/assets/`. The path above is for a file inside `writing/`, `projects/`, `publications/` or `sanskrit/`. Put PDFs in `public/publications/` and link to them as `/publications/name.pdf`.

A line containing only `---` becomes a ॥ divider.

To fold a long part away, as on the About page, wrap it like this. Visitors open it with a click, and search engines still read it. Keep the blank lines:

```md
<details>
<summary><h2>Education</h2></summary>

Your Markdown goes here.

</details>
```

Links to the previous and next entry appear by themselves at the foot of each entry.

## Part 2: How the site works

Astro runs once, reads your Markdown, and writes plain HTML files into `dist/`. Visitors only ever receive those files. If you know Rust, think of it as a compile step: checks happen at build time, and nothing of Astro runs in production.

| Path | What it does |
| --- | --- |
| `src/content/` | Your Markdown |
| `src/content.config.ts` | The allowed frontmatter fields. Think of it as a `struct` that Serde deserializes into with `deny_unknown_fields`. |
| `src/lib/content.ts` | Loads entries, hides drafts, sorts them. Section names and addresses are here too. |
| `src/pages/` | Each file becomes an address. `[id].astro` makes one page per entry. |
| `src/layouts/` | The frame around every page: `<head>`, header, footer |
| `src/components/` | Reusable pieces |
| `src/lib/tower.ts` | The outline of the tower, your mark |
| `src/lib/temples.ts`, `src/components/Backdrop.astro` | The temple drawings behind the pages |
| `src/components/Temples.astro`, `src/assets/temples/` | The Temples gallery under Sanskrit, and its photographs |
| `src/components/ToolList.astro`, `src/content/tools/` | The Tools page, and its entries |
| `src/components/Seasons.astro` | The landscape on the home page: everything that stands still |
| `src/lib/skylines.ts` | The drawings of the temples on the horizon |
| `src/lib/horizons.ts` | Decides which page gets which temple |
| `wrangler.jsonc` | Tells Cloudflare to publish the `dist` folder. Without it the build on Cloudflare fails. |
| `src/components/Horizon.astro` | The power line and temple at the foot of the other pages. The sun or moon rises as you read. |
| `src/lib/landscape.ts` | Hills, wires and stars, shared by both landscapes |
| `src/lib/waves.ts`, `src/components/Wave.astro` | The curves on the topic pages and the home page wire: the equations, and the drawing |
| `public/wind.js` | The landscape again: everything that moves, including the animals. It stays still for visitors who ask for less motion. |
| `src/lib/seasons.ts` | Works out which season it is |
| `src/styles/global.css` | The whole Kalidas theme |
| `public/` | Files copied as they are: icons, PDFs, `theme.js`, `_headers`, `_redirects` |

An `.astro` file has two parts:

```astro
---
// TypeScript that runs at build time
const name = 'Kalidas';
---
<p>Hello {name}</p>
```

### Exercises

Do these on a branch (`git switch -c practice`) with `npm run dev` running.

1. **Content:** change a sentence in `home.md` and watch the page update.
2. **Checks:** misspell `title` as `titel` in a post, run `npm run build`, and read the error. Then fix it.
3. **CSS:** in `global.css`, change `--ochre`. The first colour in `light-dark()` is for light mode, the second for dark.
4. **Components:** in `src/pages/index.astro`, move `<Timescales curves />` below the verse, look at the result, then move it back.
5. **Drawing:** in `Seasons.astro`, add another `[x, ground, height]` to `towers` and watch the power line grow.
6. **Engineering:** in `src/lib/waves.ts`, change the inertia or the droop in `frequency` and watch how far the frequency falls.
7. **Schema:** add an optional `readingTime` field in `content.config.ts`, then display it in `src/pages/[section]/[id].astro`.

### What to learn, in order

1. HTML and CSS: [MDN's learning path](https://developer.mozilla.org/en-US/docs/Learn_web_development)
2. Astro: [the official tutorial](https://docs.astro.build/en/tutorial/0-introduction/)
3. [Content collections](https://docs.astro.build/en/guides/content-collections/), which power your Markdown
4. Enough TypeScript to read `src/lib/content.ts`: [the handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

## Part 3: Upkeep

**Monthly**

```sh
npm outdated
npm update
npm audit
npm run build
```

Look through the site, then commit `package-lock.json`. Avoid `npm audit fix --force`: it can install a different major version of Astro and break the build. These packages run only while the site is being built, so a warning rarely affects visitors.

**For a new major version of Astro,** work on a branch, read its upgrade guide in the Astro docs, and run `npx @astrojs/upgrade`.

**Security**

- Use two-factor login on GitHub, Cloudflare and your domain registrar. These accounts matter more than anything in the code.
- `public/_headers` tells browsers to run only files from your own site. An embedded video, an outside image or an analytics script will be blocked until you allow it there. Look for `Content-Security-Policy`.
- Never commit passwords or keys. Git keeps them in its history even after you delete them.

**Search**

- Submit `https://abinashchaudhary.com/sitemap-index.xml` in Google Search Console once.
- Give each post one clear topic, with a title written the way someone would search for it.
- If you rename a published file, its address changes. Add a line to `public/_redirects`: `/posts/old-name/ /posts/new-name/ 301`.

## Part 4: Before you publish

- **Did I make it?** Images, figures and icons belong to someone even when they're easy to find. Use your own or openly licensed ones, and note the source and license.
- **Standards and papers:** explain them in your own words, cite them, and link to the publisher. Don't copy figures or tables from IEEE, EPRI or similar without permission.
- **Work material:** get your employer's approval before you share slides, screenshots, models, client names or details of internal tools.
- **Other people:** ask before you publish someone's name, phone number or email.

## When something breaks

| Problem | Try |
| --- | --- |
| Build error naming a `.md` file | Its frontmatter is wrong. The message says which field. |
| Post is missing from the real site | It still has `draft: true`, or its file name starts with `_` |
| Something outside your site won't load | The security policy blocked it. Press F12 and read the Console. |
| Strange errors after an update | Delete `node_modules`, then run `npm ci` |
| You want to undo an edit you haven't committed | `git restore path/to/file` (the edit is lost for good) |
| You want to undo a published change | `git revert <commit>`, then `git push` |
