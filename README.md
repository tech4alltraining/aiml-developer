# AI/ML Developer – Fundamentals: student portal

A Quarto website for the ASAP Kerala course. **Units 2.1 and 2.2 are released at the moment.** The other units follow one by one. Modules 1 and 3 have placeholder pages.

Website: <https://tech4alltraining.github.io/aiml-developer/>

## Preview and build

```bash
conda activate quarto
```

See every page, also the units that are held back (the trainer's view):

```bash
quarto preview --profile all
```

See only what the students see. Held-back pages show a short note instead:

```bash
quarto preview
```

Build the public site:

```bash
quarto render
```

The public site is in `_site/`, and the trainer's view is in `_preview/`. Both folders stay on this computer. The first start takes about half a minute. The interactive widgets need a web address, so they do not run if you open the HTML files by double-clicking.

Code results are stored in `_freeze/`, so a page runs its code again only when its own text changes. Keep `_freeze/` with the project. After updating Python packages, delete `_freeze/` and render once to refresh every result.

## Publish

The source is on the branch `main`, and the finished site is on the branch `gh-pages`.

Save the source:

```bash
git add -A && git commit -m "Describe the change" && git push
```

Render and update the website. Do this on the computer that also has the held-back units, because links to them are only recognised there:

```bash
quarto publish gh-pages --no-prompt
```

Always publish without `--profile all`. If you add it by mistake, the command stops and nothing goes online.

If a menu still shows an old lesson title, delete the folder `.quarto` (Quarto builds it again) and publish once more.

## Folders

| Folder | Contents |
|---|---|
| `module-2/unit-2-1` … `unit-2-6` | The lessons, one file each |
| `module-2/extras` | Practice project, reinforcement learning, revision and test |
| `module-1`, `module-3` | "Coming soon" pages, ready to be filled |
| `_templates/lesson.qmd` | Lesson skeleton. Every lesson has this layout |
| `includes/_setup.qmd` | Plot colours and fonts shared by all lessons |
| `includes/remove-held-back.ts` | Keeps held-back pages and their pictures out of the finished site |
| `includes/alt-text.lua` | Uses each caption as the description for screen readers |
| `assets/images` | Illustrations |
| `datasets` | The two messy tables of lesson 2.1.5. They go online with the site |
| `slides` | The PowerPoints for Module 2, one per topic, numbered in teaching order (only on the trainer's computer) |
| `_quarto.yml` | Menu, order of the lessons, release control |
| `_quarto-all.yml` | The trainer's view, which shows every page |

## Release pages step by step

Units 2.3 to 2.6 and the pages in `module-2/extras` are held back now. To release a unit, for example 2.3:

1. In `_quarto.yml`, delete the lines of Unit 2.3 under `drafts:`.
2. In `module-2/index.qmd`, change the status of the unit from `[Coming soon]{.status .soon}` to `[Available]{.status .open}`. Name the unit in the sentence above the table too, and on the home page `index.qmd`.
3. In `.gitignore`, delete the two lines of the unit, and the lines of the pictures that it uses.
4. Publish as described above. The menu shows the unit by itself.

To hold a page back again, do the same steps in reverse.

Draft pages are not built, and vanish from the menu and the search. Links to them turn into plain text, and `includes/remove-held-back.ts` removes their pictures from the public site after every render. If a link to a held-back page is left anywhere, the command stops and names the page. Their source files are listed in `.gitignore`, so they are not on GitHub either. Keep your own backup of them until they are released.

## Add a lesson or Module 1

1. Copy `_templates/lesson.qmd` to its place, for example `module-1/unit-1-1/01-what-is-ai.qmd`.
2. Fill it in, and keep the order of the sections.
3. Add the file to the sidebar in `_quarto.yml`. The Module 2 block shows how.
4. Run `quarto preview --profile all` and read the page once as a student.

The packages are listed in `requirements.txt`.
