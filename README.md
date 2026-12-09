# okimdone.github.io

Personal website of **Achraf Bougadre** — a data engineer building production
ETL/ELT pipelines and PostgreSQL warehouses. It is a small static site built with
plain HTML and SCSS, hosted directly on GitHub Pages: no server, no framework,
and no build step is needed to deploy.

## Structure

```
.
├── index.html              # Home page
├── 404.html                # Custom GitHub Pages 404
├── blog/
│   ├── index.html          # Blog index (loads blog-list.json)
│   ├── blog-list.json      # Generated list of posts
│   ├── blog-list-gen.py    # Regenerates blog-list.json
│   └── blog-pages/         # One HTML file per article
├── static/
│   ├── css/                # Compiled CSS committed for GitHub Pages
│   ├── scss/               # SCSS sources (never shipped as stylesheets)
│   ├── js/                 # Small progressive-enhancement scripts
│   ├── fonts/              # Xolonium
│   └── imgs/, cv/
└── .nojekyll               # Serve files as-is (no Jekyll processing)
```

## Home page content

The home page is a single scroll: hero, impact metrics, focus areas, selected
work, experience, education and certifications, toolbox, writing, and contact.
Its content is kept in sync with `static/cv/RESUME_ACHRAF_BOUGADRE.pdf`; update
both when the CV changes.

The toolbox intentionally keeps a few extra tools and technologies beyond the
CV, alongside the core stack listed on the resume. The selected work section also
includes older portfolio projects that are not on the current one-page CV.

## Local preview

Because the blog index fetches `blog-list.json`, open it through a local server
rather than double-clicking the file:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Editing the site

- **Text / links:** edit `index.html` or the files under `blog/`.
- **Styling:** edit the SCSS in `static/scss/`, then rebuild the CSS.
- **Colors, fonts, header and footer:** `static/scss/_base.scss`.
- **Home hero:** `static/scss/home.scss`.
- **Blog index:** `static/scss/blog.scss`.
- **Article pages:** `static/scss/blog-page.scss`.

### Build the CSS

The compiled files in `static/css/` are committed so GitHub Pages can serve them
without running anything. After changing SCSS, regenerate them:

```bash
npm install
npm run build:css
```

`npm run watch:css` rebuilds automatically while you work.

> If you prefer the VS Code **Live Sass Compiler** extension, the existing
> `.vscode/settings.json` already outputs both `*.css` and `*.min.css` into
> `static/css`.

## Adding a blog post

1. Create `blog/blog-pages/My-Post.html` by copying an existing article.
2. Give its `<d-title>` an explicit publication date:

   ```html
   <d-title data-date="2026-12-08">
   ```

3. Update the `<title>`, meta description, heading and text.
4. Regenerate the index:

   ```bash
   pip install beautifulsoup4   # once
   python3 blog/blog-list-gen.py
   ```

5. Commit both the new article and `blog/blog-list.json`.

If `data-date` is missing, the generator falls back to the last git commit date,
then the file modification time.

## Deploying to GitHub Pages

The repository is already a user site (`okimdone.github.io`), so anything pushed
to the default branch is published from the repository root.

1. Push to `master`.
2. In **Settings → Pages**, choose **Deploy from a branch**,
   branch `master`, folder `/ (root)`.
3. Wait for the Pages build, then open <https://okimdone.github.io>.

Since `.nojekyll` is present, GitHub serves the files exactly as committed.

The `robots.txt` and `sitemap.xml` files reference
`https://okimdone.github.io`; update them if the domain ever changes.
