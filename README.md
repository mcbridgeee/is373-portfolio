# Portfolio (IS 373 Deliverable 1)

My class portfolio for IS 373 at NJIT: a static home page plus a case study for each class project (Throughline and the team course reference), each with a link to try it and a link to the code. Contact goes through LinkedIn or a GitHub issue form, so no email address or résumé is posted on the site.

- **Live site:** [published with GitHub Pages from `main`](https://mcbridgeee.github.io/is373-portfolio/)
- **Planning record:** [is373-individual-planning, section 1](https://github.com/mcbridgeee/is373-individual-planning/blob/main/1-portfolio-career.md)
- **Status:** Final demo version. Both projects are live and linked from the home page.

## Why a static page

The portfolio is public content with no logins or data, so plain HTML and CSS is the simplest thing that works. Reusing my App Studio FastAPI app would have added accounts and a server deploy the site doesn't need.

## Checks

CI runs on every pull request: HTML validation (`html-validate`) and a script that confirms every local link, image and anchor exists (`scripts/check_links.py`).

To run them locally:

```
npx html-validate index.html
python3 scripts/check_links.py
```

## Help received

Claude helped me build the page and set up CI and hosting. The content comes from my existing portfolio and my career research; I chose the direction, the content and the featured projects.
