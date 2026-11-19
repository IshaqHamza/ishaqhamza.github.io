# Presentations

One folder per talk, with the Beamer source and its compiled PDF side by side:

    presentations/
      2026-12-mlxor/
        slides.tex
        slides.pdf   <- what the website links to

Then add the talk to `_data/presentations.yml` with
`url: presentations/2026-12-mlxor/slides.pdf`.
After that, editing `slides.tex`, recompiling, and pushing is all it takes to update the slides online.
