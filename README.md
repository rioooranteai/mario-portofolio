# Mario Valerian Rante Ta'dung — Portfolio

Personal portfolio site built with Next.js (App Router), React 19, GSAP and Tailwind CSS, exported as a static site and deployed to GitHub Pages.

**Live site:** https://rioooranteai.github.io/mario-portofolio/

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000/mario-portofolio (the site uses a `basePath`).

## Adding a project

All project content lives in `data/projects.json`. Add an entry with a unique `slug`, then put its images in `public/images/projects/<slug>/`. Image paths in the JSON start at `/images/...`; the base path is added automatically by `lib/asset.ts`.

## Writing a blog post

Posts are Markdown files in `content/blog/`; the file name is the URL (`content/blog/my-post.md` → `/blog/my-post`). Start each file with front matter:

```markdown
---
title: My article
date: 2026-12-02
description: One sentence shown on the blog list.
tags: AI, RAG
draft: false
---
```

Posts with `draft: true` show in `npm run dev` only. Put images in `public/images/blog/` and link them as `/images/blog/...`. See `content/blog/contoh-artikel.md` for a template.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the static export (`out/`) and publishes it to GitHub Pages.
