# pavanastasiadis.dev

A personal portfolio site with an Editorial Minimalism aesthetic for a Senior Data Engineer.

## Tech Stack

- **Framework**: [Next.js 16.2.1](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict mode)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (CSS-first, no `tailwind.config.js`)
- **Content**: [MDX](https://mdxjs.com/) with YAML frontmatter
- **Syntax Highlighting**: [rehype-pretty-code](https://github.com/rehype-pretty-code/rehype-pretty-code) + [Shiki](https://shiki.style/)
- **Testing**: [Playwright](https://playwright.dev/) (E2E)
- **Deployment**: nginx on [Unikraft Cloud](https://unikraft.com/), published by GitHub Actions

## Features

- 5 core pages: `/` (About), `/projects`, `/blog`, `/resume`, `/contact`
- MDX blog with syntax highlighting and automatic RSS feed generation at `/rss.xml` (currently empty)
- 1 interactive project demo at `/projects/[slug]/demo`
- Clean Editorial Minimalism styling with warm off-white surfaces and muted blue accents
- Data engineer-focused content and case studies
- Strict ESLint and Prettier configuration with Husky git hooks

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see the site.

### Build

Note: The build uses the `--webpack` flag as Turbopack does not yet support certain MDX plugin functions.

```bash
pnpm build
```

### Other Scripts

- `pnpm start`: Not used (`next start` does not support `output: 'export'`)
- `pnpm lint`: Run ESLint check
- `pnpm lint:fix`: Run ESLint and apply fixes
- `pnpm format`: Run Prettier and apply fixes
- `pnpm format:check`: Check if files are formatted correctly
- `pnpm test:e2e`: Run Playwright E2E tests

## Project Structure

- `app/`: Next.js App Router pages, global styles and browser tab icons (`favicon.ico`, `icon.svg`, `apple-icon.png`)
- `assets/logo/`: Logo source files, not published
- `components/`: React components for the editorial UI
- `content/`: Static content
  - `blog/`: MDX files for blog posts
  - `projects.ts`: Project metadata and definitions
- `lib/`: Utility functions and shared logic
- `e2e/`: Playwright E2E tests
- `public/`: Static assets (images, fonts, resume PDF)

## Adding Content

### Blog Posts

Create a new `.mdx` file in `content/blog/` with the following YAML frontmatter:

```mdx
---
title: 'Post Title'
date: '2026-03-29'
description: 'A brief summary of the post.'
tags: ['tag1', 'tag2']
---

Your content here...
```

The site uses `remark-frontmatter` and `remark-mdx-frontmatter` to process this metadata.

At the moment, the blog is empty and ready for future posts.

### Projects

Edit `content/projects.ts` and add a new project object to the `projects` array:

```typescript
{
  slug: 'my-project',
  title: 'My Project',
  description: 'Project description...',
  tags: ['react', 'typescript'],
  demoAvailable: true, // If true, create demo in app/projects/[slug]/demo/
  repo: 'https://github.com/pav-anastasiadis/my-project',
}
```

The portfolio currently highlights a single interactive project demo.

## Deployment

The site is a static export (`out/`), served by nginx on Unikraft Cloud (metro `fra`).
Local Docker is not needed: GitHub's runner builds the `Dockerfile`.

```
push to main -> run Publish -> build image -> push to registry -> rollout -> check site
```

### Publish

1. Push to `main`. This alone does not publish.
2. On GitHub, open **Actions > Publish > Run workflow** and leave `image` empty.

The rollout starts the new instance, then deletes the old one. The domains belong to the service
group, not the instance, so they stay.

### Roll Back

Each run's summary shows the image that was live before it. Run **Publish** again with that value
(`pav-anastasiadis/website@sha256:...`) as `image`.

### Setup

The workflow needs a Unikraft Cloud API token in the repository secret `UKC_TOKEN`
(**Settings > Secrets and variables > Actions**).

### Files

- `.github/workflows/publish.yml`: Publish workflow and instance settings (memory, scale-to-zero)
- `Kraftfile`: Unikraft image definition
- `Dockerfile`: Builds the site and collects the nginx files; the `Kraftfile` needs it
- `rootfs/etc/nginx/nginx.conf`: Compression, caching and security headers

Publish from the workflow, not from Windows: Git's line-ending conversion changes some files there.
