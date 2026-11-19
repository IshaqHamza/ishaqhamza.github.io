# Ishaq Hamza: academic website

Live at https://ishaqhamza.github.io. GitHub Pages builds the site with Jekyll on every push,
so **editing a file and pushing is all it takes**; there is no build step on your side.

## Where to edit what

| To change…                         | Edit                                   |
|------------------------------------|----------------------------------------|
| Bio, research blurb, the Aside     | `_data/about.yml`                      |
| News                               | `_data/news.yml`                       |
| Papers                             | `_data/papers.yml`                     |
| Presentations / talks              | `_data/presentations.yml` + `presentations/` |
| Teaching                           | `_data/teaching.yml`                   |
| Photo-click quotes                 | `_data/quotes.yml`                     |
| Photo-click jokes                  | `_data/jokes.yml`                      |
| Icon links (LinkedIn, Scholar, …)  | `_data/social.yml`                     |
| Academic CV                        | `cv/Ishaq_Hamza_Academic_CV.tex` → compile |
| Industry résumé                    | `cv/Ishaq_Hamza_Resume.tex` → compile  |
| Site title, description, CV list   | `_config.yml`                          |
| Portrait                           | `assets/img/portrait.webp` and `.png`  |

Each `_data/*.yml` file starts with a comment showing the format, so copy an existing entry
and change it. Text fields accept Markdown (`[link text](https://…)`, `**bold**`), and
external links open in a new tab automatically. "Last updated" and © year in the footer are
filled in automatically.

YAML tips: keep the indentation as it is. Long text goes on the lines under `text: >-`
(indented), where any punctuation is safe. If a one-line value starts with `*`, `"`, `[` or
contains `: `, wrap it in double quotes.

### CV

Each CV's `.tex` sits next to the PDF the site shows. Compile it in place (VS Code LaTeX
Workshop, or `latexmk -pdf Ishaq_Hamza_Academic_CV.tex` inside `cv/`) and the new PDF
replaces the old one. Commit and push the `.tex` and `.pdf`; LaTeX's helper files (`.aux`,
`.log`, …) are ignored by git. Using Overleaf instead? Download the PDF into `cv/` keeping
the same file name.

### Presentations

Put each talk in its own folder, e.g. `presentations/2026-12-mlxor/slides.tex`, compile it
there, and add an entry to `_data/presentations.yml` pointing at
`presentations/2026-12-mlxor/slides.pdf`. From then on, recompiling and pushing updates the slides.

## How it fits together (rarely needed)

- `index.html`: just assembles the page from the pieces below.
- `_layouts/default.html`: the page shell (head, header, footer, scripts).
- `_includes/`: one file per tab (`about.html`, `publications.html`, `teaching.html`,
  `cv.html`), plus `header.html`, `footer.html`, `icons.html`, `pills.html`.
- `assets/css/site.css`: all styling. `assets/js/site.js`: all behaviour.
- `assets/vendor/pdfjs/`: PDF.js, which draws the CVs so they fit the page.

## Previewing locally (optional)

Not required: pushing is enough, and GitHub emails you if a build fails (usually a YAML typo).
To preview before pushing you need a modern Ruby (macOS's built-in one is too old):

    brew install ruby          # once; then follow brew's note about adding it to your PATH
    bundle install             # once, in this folder
    bundle exec jekyll serve   # then open http://localhost:4000

Opening `index.html` directly in a browser no longer works, because the page is assembled by Jekyll.

## Credits
PDF.js (Apache 2.0, see `assets/vendor/pdfjs/LICENSE.txt`). Brand icons from Font Awesome Free (CC BY 4.0).
