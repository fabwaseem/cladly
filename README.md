# Cladly

A link-in-bio platform for creators and professionals. Claim a page at `cladly.bio/yourname`, add your links and content blocks, pick a skin built for your profession, and see which links earn their place with built-in analytics.

**Live demo: [cladly.vercel.app](https://cladly.vercel.app)** · Case study: [fabwaseem.com/projects/cladly](https://fabwaseem.com/projects/cladly)

## Features

- **Skins, not themes.** Profession-tailored skins (atelier, blueprint, terminal, ledger, stage, verse and more) that change layout, typography and motion, switchable in one click, plus AI-generated custom skins.
- **Content blocks.** A registry of block types for profiles, posts, links and media, reordered with drag and drop.
- **Links that build themselves.** Enter a handle and the URL is built for the major social platforms.
- **Built-in analytics.** Views, clicks, CTR, top links, referrers, devices, countries and peak hours, with no pixels to install.
- **Audience.** Email subscribe collection and a contact form on the page.
- **AI tools (optional).** Skin generation, SEO text and page enhancement through an OpenAI-compatible API, metered with credits. Leave the key unset to disable them.
- **Plans and billing.** Free and paid plans with feature gates, and credit packs through Paddle. Billing is off unless `BILLING_ENABLED=true`.
- **Accounts and admin.** Email OTP and Google sign-in with Better Auth, an onboarding flow, an admin panel and a database-backed blog.
- **SEO.** Dynamic Open Graph images, sitemap, robots and manifest.

## Tech stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, Prisma with PostgreSQL, Better Auth, dnd-kit, Motion, zod, Cloudinary for uploads, Paddle for billing, and the OpenAI API for AI features.

## Quick start

You need Node.js and a PostgreSQL database.

```bash
npm install            # also runs prisma migrate deploy
cp .env.example .env   # set DATABASE_URL and BETTER_AUTH_SECRET at minimum
npm run dev            # http://localhost:3000
```

`npm install` runs `prisma migrate deploy` (see `postinstall`), so `DATABASE_URL` must be set first.

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with Turbopack |
| `npm run build` | `prisma generate` and production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run test` | Unit tests with `tsx --test` |
| `npm run db:migrate` | Create and apply a migration |
| `npm run db:studio` | Prisma Studio |
| `npm run db:seed-demo-blocks` | Seed demo blocks |
| `npm run db:seed-skin-demos` | Seed skin demo pages |

## Environment variables

Names only. See [.env.example](.env.example) for defaults and notes.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | Auth signing secret and base URL |
| `NEXT_PUBLIC_APP_URL` | Public URL of the app |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in (optional) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_NAME`, `SMTP_FROM_EMAIL` | Email OTP, welcome and reset mail |
| `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL` | AI features (optional) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Image uploads |
| `BILLING_ENABLED`, `PADDLE_*`, `NEXT_PUBLIC_PADDLE_*`, `CREDIT_PRICE`, `CREDIT_PACK_QUANTITY` | Paddle billing and credit packs (optional) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Google Analytics 4 (optional) |

## Deploy

Deploy on Vercel or any Node host with a PostgreSQL database. Set the environment variables above and run `npm run build`.

## Docs

Architecture and product guides live in [docs/](docs): the platform guide, skin system, layout system, billing and pricing, and the brand guide.

## License

[MIT](LICENSE)

## Author

Built by [Waseem Anjum](https://fabwaseem.com).
