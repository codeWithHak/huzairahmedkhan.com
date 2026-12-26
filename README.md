# huzair.si

The website of Huzair Ahmed Khan: MCP servers and MCP Apps for software companies.
Live at https://www.huzair.si. Built with Next.js and hosted on Vercel.

## Run it

```bash
npm install
npm run dev
```

Before a release: `npx tsc --noEmit`, `npx eslint app lib components`, `npx next build`.

## Where things are

| Page | Text | Styles, scripts, pictures |
|---|---|---|
| `/` | `content/home.html` | `public/home/m1`, `public/home/shared` |
| `/mcp-server-cost` (Pricing) | `content/mcp-server-cost.html` | `public/home/guides/pricing` |
| The four guides | `content/<address>.html` | `public/home/guides/*` |
| `/work/jj-brain` | `content/jj-brain.html` | `public/home/guides/jj-brain` |
| `/hire`, `/projects` | `components`, `content/projects` | Tailwind |

- The homepage, Pricing, the guides and the case study are plain HTML. `lib/static-page.ts` serves them without React.
- Page titles, descriptions and prices are in `lib/mcp-content.ts`. If a price changes, change it there, in
  `content/mcp-server-cost.html`, in `content/home.html` and in the guides.
- Every page has the same footer: `content/footer.html` (`components/SiteFooter.tsx` puts it on `/hire` and `/projects`), styles in `public/home/shared/footer.css`.
- Old addresses are redirected in `next.config.ts`.

## Release

The live site is built from the branch `restored-landing-plus-google`. Open a pull request into it, merge it,
then make a production deployment of that branch on Vercel.
