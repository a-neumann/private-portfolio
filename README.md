Generated with [vike.dev/new](https://vike.dev/new) ([version 695](https://www.npmjs.com/package/create-vike/v/0.0.695)) using this command:

```sh
bun create vike@latest --react
```

## Contents

- [Sharing preview](#sharing-preview)
- [Mercury fallback images](#mercury-fallback-images)
- [Vike](#vike)
  - [Plus files](#plus-files)
  - [Routing](#routing)
  - [SSR](#ssr)
  - [HTML Streaming](#html-streaming)

## Sharing preview

Set `VITE_SITE_URL` to the public site URL (including `https://`) when building so
the sharing tags and work links in both print versions use absolute URLs. Replace `public/social-preview.png` with the
final 1200 × 630 PNG and update its alt text in `pages/index/+Head.tsx`.

## Mercury fallback images

Run `bunx playwright install chromium` once, then `bun run generate:mercury`
to regenerate the two block-free loading images in `public/mercury`. The
existing `landscape.webp` and `portrait.webp` images include blocks and remain
the static fallback for reduced motion and low-performance devices.

## Vike

This app is ready to start. It's powered by [Vike](https://vike.dev) and [React](https://react.dev/learn).

### Plus files

[The + files are the interface](https://vike.dev/config) between Vike and your code.

- [`+config.ts`](https://vike.dev/settings) — Settings (e.g. `<title>`)
- [`+Page.tsx`](https://vike.dev/Page) — The `<Page>` component
- [`+data.ts`](https://vike.dev/data) — Fetching data (for your `<Page>` component)
- [`+Layout.tsx`](https://vike.dev/Layout) — The `<Layout>` component (wraps your `<Page>` components)
- [`+Head.tsx`](https://vike.dev/Head) - Sets `<head>` tags
- [`/pages/_error/+Page.tsx`](https://vike.dev/error-page) — The error page (rendered when an error occurs)
- [`+onPageTransitionStart.ts`](https://vike.dev/onPageTransitionStart) and `+onPageTransitionEnd.ts` — For page transition animations

### Routing

[Vike's built-in router](https://vike.dev/routing) lets you choose between:

- [Filesystem Routing](https://vike.dev/filesystem-routing) (the URL of a page is determined based on where its `+Page.jsx` file is located on the filesystem)
- [Route Strings](https://vike.dev/route-string)
- [Route Functions](https://vike.dev/route-function)

### SSR

SSR is enabled by default. You can [disable it](https://vike.dev/ssr) for all or specific pages.

### HTML Streaming

You can [enable/disable HTML streaming](https://vike.dev/stream) for all or specific pages.

## Contact service

The static site sends contact requests to the Bun workspace in `submit-backend`.
Copy the root `.env.example` to `.env`. By default, `USE_ALTCHA=false` opens
the visitor's email application with the contact details; no backend is needed.
Set `USE_ALTCHA=true` before building the frontend to use the contact service,
and configure the frontend and backend sections. Set `VITE_SUBMIT_BACKEND_URL` before building the site;
it is public and baked into the static build. Configure `ALLOWED_ORIGIN` as the
exact site origin (without a path or trailing slash). Start the service with
`bun run --cwd submit-backend dev` and the site with `bun run dev`. The service
requires real SMTP credentials to deliver mail; without a frontend URL the form
is disabled when ALTCHA is enabled. Rebuild the static site after changing
`USE_ALTCHA`. Generate `ALTCHA_SECRET` using a cryptographically secure random
generator and keep it private.

For production, create a Scaleway Serverless Container and configure its port,
public access, environment variables, and secrets from the backend section of
the root example.
Register a sending domain with Scaleway Transactional Email and add the supplied
DNS verification, SPF and DKIM records at your DNS provider. Preserve the
Infomaniak MX records and merge any SPF changes into the existing SPF record.
The configured sender must be on the verified domain. SMTP acceptance does not
guarantee final delivery; check Scaleway delivery status when troubleshooting.

The checks workflow runs on pull requests and pushes to `main` and `master`.
The optional deployment workflow runs on pushes to `main` once the repository
variable `SCW_DEPLOY_ENABLED` is set to `true`. Create repository secrets
`SCW_ACCESS_KEY` and `SCW_SECRET_KEY`, and variables `SCW_PROJECT_ID`,
`SCW_REGION`, `SCW_REGISTRY_ENDPOINT` (for example `rg.fr-par.scw.cloud/my-namespace`),
`SCW_IMAGE_NAME`, and `SCW_CONTAINER_ID`. Provision the container and registry
first; configure runtime secrets in Scaleway, not in the repository. The
Scaleway key needs registry push and container update/deploy permissions. Verify
the workflow against the configured account before relying on it.

ALTCHA adds a proof-of-work check, but its signed challenges are stateless and
can be replayed until expiry. For production abuse protection, add durable
single-use challenge tracking and rate limiting at a shared edge or datastore;
per-instance memory is insufficient when the service scales or restarts.
