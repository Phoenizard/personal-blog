# Phoenizard Personal Blog

Astro source for [www.phzd39jk.online](https://www.phzd39jk.online/). The project replaces the 2022 Hexo/NexT implementation while preserving published article URLs.

## Local development

```sh
npm install
npm run dev
```

Run `npm run check` and `npm run build` before publishing. GitHub Actions deploys `main` to GitHub Pages.

## Content

- Articles live in `src/content/posts` and are validated by `src/content.config.ts`.
- `legacyPath` is the public URL contract and must not be changed when editing a post.
- `hidden: true` keeps historical test pages directly accessible while excluding them from navigation, RSS, search, and sitemap.
- Ordinary posts use Markdown; MDX is available for future interactive articles.

The original Hexo project remains at `/Users/phoenizard/Documents/Blog` as a migration source and rollback reference.

Migration records and external-image audit results live in `docs/`. Re-run `npm run migrate` only when intentionally importing the legacy Hexo source again.
