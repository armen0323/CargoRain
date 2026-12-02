# CargoRain — Web

Web version of **load-board**, the CargoRain freight marketplace mobile app (Expo / React Native).
Shippers post loads, carriers find them. _"One board. Every load, every lane."_

This repo is the **foundation only**: the routes, types, API client, constants, stores, i18n and
themes are ported. Screens are placeholders that say which mobile screen they will port. The
business rules live in `load-board/CLAUDE.md`, which is the source of truth for both apps.

## Stack

| Concern          | load-board (mobile)                         | CargoRain (web)                                    |
| ---------------- | ------------------------------------------- | -------------------------------------------------- |
| Framework        | Expo 58, React Native 0.88, expo-router     | Next.js 16 (App Router, Cache Components), React 19 |
| Language         | TypeScript                                  | TypeScript                                         |
| Styling          | Tailwind v4 via uniwind + heroui-native     | Tailwind v4 (same token names, see Theme)          |
| Server state     | @tanstack/react-query                       | @tanstack/react-query                              |
| Client state     | zustand (+ persist to MMKV / SecureStore)   | zustand (+ persist to localStorage)                |
| HTTP             | axios with token-refresh interceptor        | same client, unchanged logic                       |
| Forms/validation | react-hook-form + zod                       | react-hook-form + zod (same schemas)               |
| i18n             | i18next + react-i18next (en / hy / ru)      | same, same locale files                            |
| Maps             | @maplibre/maplibre-react-native             | not added yet (maplibre-gl is the natural fit)     |
| Lint             | eslint-config-expo                          | eslint-config-next                                 |

## Getting started

```bash
cp .env.example .env.local   # then set NEXT_PUBLIC_BASE_URL
npm install
npm run dev                  # http://localhost:3000
npm run build && npm start
npm run lint
```

The home page (`/`) lists every ported route, grouped like the mobile route groups.

> The API is called **from the browser**, so the backend must allow the web origin (CORS),
> including the custom `lang-x` and `Authorization` headers.

## Project structure

```
src/
├── app/                      routes — same route groups as load-board/src/app
│   ├── layout.tsx            root: fonts, theme script, <Providers>
│   ├── page.tsx              "/"   (mobile: app/index.tsx)
│   ├── globals.css           Tailwind + theme tokens
│   ├── (public)/ (auth)/ (tabs)/ (activity)/ (company)/
│   └── (freight)/ (profile)/ (subscription)/ (modal)/
├── components/               shared UI (mobile: src/components)
│   ├── ui/                   design-system kit (Button, Card, Chip, Dialog, fields…)
│   ├── cargo/                freight components (LoadCard, TruckCard, status chips…)
│   ├── layout/               AppShell (sidebar / tab bar), PageHeader, Logo, ThemeSwitcher
│   ├── providers/            QueryClient + theme + i18n
│   └── screen-placeholder.tsx
├── connection/               axios client, base URL, error normalizer
├── consts/                   truck / shipment types, statuses, countries, sort…
├── contexts/                 app-theme-context (data-theme on <html>)
├── enums/                    API endpoints
├── features/<feature>/       components/ + hooks/ per feature (empty, same names as mobile)
├── helpers/
│   ├── hooks/                useDebounce, useMounted, useOpenContact
│   ├── types/                global ambient API models (*.d.ts)
│   └── utils/                formatting, filters, tokens, storage, contact links…
├── i18next/                  i18next setup + locales/{en,hy,ru}.ts
├── schema/                   zod form schemas
├── services/                 one class per API area (auth, cargo, company, …)
├── store/                    zustand stores
└── styles/                   design tokens (primitives, themes, derived, semantic) — see styles/README.md
```

The folder names match load-board on purpose, so a file can be found by the same path in either
repo (`src/services/cargo.service.ts` is the same file in both).

## Routes — mapping to load-board

Route groups `(name)` don't appear in the URL, in Expo Router or in Next.js, so the URLs are the
same as the mobile deep links.

| Web route (`src/app/…`)                       | URL                    | load-board screen (`src/app/…`)        |
| --------------------------------------------- | ---------------------- | -------------------------------------- |
| `page.tsx`                                    | `/`                    | `index.tsx` (welcome slides)           |
| `(public)/onboarding`                         | `/onboarding`          | `(public)/onboarding.tsx`              |
| `(public)/preferences`                        | `/preferences`         | `(public)/preferences.tsx`             |
| `(auth)/login`                                | `/login`               | `(auth)/login.tsx`                     |
| `(auth)/signup`                               | `/signup`              | `(auth)/signup.tsx`                    |
| `(auth)/activate-account`                     | `/activate-account`    | `(auth)/activate-account.tsx`          |
| `(auth)/forgot-password`                      | `/forgot-password`     | `(auth)/forgot-password.tsx`           |
| `(auth)/verify-otp`                           | `/verify-otp`          | `(auth)/verify-otp.tsx`                |
| `(auth)/email-verification`                   | `/email-verification`  | `(auth)/email-verification.tsx`        |
| `(auth)/create-new-password`                  | `/create-new-password` | `(auth)/create-new-password.tsx`       |
| `(auth)/change-password`                      | `/change-password`     | `(auth)/change-password.tsx`           |
| `(tabs)/layout.tsx`                           | —                      | `(tabs)/_layout.tsx` (tab bar)         |
| `(tabs)/board`                                | `/board`               | `(tabs)/board.tsx`                     |
| `(tabs)/my-shipments`                         | `/my-shipments`        | `(tabs)/my-shipments.tsx`              |
| `(tabs)/account`                              | `/account`             | `(tabs)/account.tsx`                   |
| `(tabs)/more`                                 | `/more`                | `(tabs)/more.tsx`                      |
| `(activity)/favorites`                        | `/favorites`           | `(activity)/favorites.tsx`             |
| `(activity)/favorite-companies`               | `/favorite-companies`  | `(activity)/favorite-companies.tsx`    |
| `(activity)/map`                              | `/map`                 | `(activity)/map.tsx`                   |
| `(activity)/search-company`                   | `/search-company`      | `(activity)/search-company.tsx`        |
| `(activity)/blocked-companies`                | `/blocked-companies`   | `(activity)/blocked-companies.tsx`     |
| `(activity)/notifications`                    | `/notifications`       | `(activity)/notifications.tsx`         |
| `(company)/company/[id]`                      | `/company/:id`         | `(company)/company/[id].tsx`           |
| `(company)/company/loads`                     | `/company/loads`       | `(company)/company/loads.tsx`          |
| `(company)/company/reviews`                   | `/company/reviews`     | `(company)/company/reviews.tsx`        |
| `(freight)/freight/[id]`                      | `/freight/:id`         | `(freight)/freight/[id].tsx`           |
| `(freight)/freight/add-freight`               | `/freight/add-freight` | `(freight)/freight/add-freight.tsx`    |
| `(freight)/freight/edit-freight`              | `/freight/edit-freight`| `(freight)/freight/edit-freight.tsx`   |
| `(freight)/freight/pick-location`             | `/freight/pick-location`| `(freight)/freight/pick-location.tsx` |
| `(freight)/truck/add-truck`                   | `/truck/add-truck`     | `(freight)/truck/add-truck.tsx`        |
| `(profile)/account-info`                      | `/account-info`        | `(profile)/account-info.tsx`           |
| `(profile)/legal/[key]`                       | `/legal/{terms,privacy,about}` | `(profile)/legal/[key].tsx`    |
| `(profile)/team`                              | `/team`                | `(profile)/team/index.tsx`             |
| `(profile)/team/invite`                       | `/team/invite`         | `(profile)/team/invite.tsx`            |
| `(profile)/team/[id]`                         | `/team/:id`            | `(profile)/team/[id].tsx`              |
| `(subscription)/paywall`                      | `/paywall`             | `(subscription)/paywall.tsx`           |
| `(subscription)/subscription-status`          | `/subscription-status` | `(subscription)/subscription-status.tsx` |
| `(modal)/filters`                             | `/filters`             | `(modal)/filters.tsx` (page sheet)     |

Not ported: `(home)/*` — the heroui-native component gallery / showcases from the starter
template, not part of the product.

Dynamic routes (`[id]`) read `params` inside `<Suspense>`, which Cache Components requires;
`/legal/[key]` is prerendered for its three keys with `generateStaticParams`.

## Code — mapping to load-board

| load-board                               | CargoRain                         | Changes                                                                 |
| ---------------------------------------- | --------------------------------- | ----------------------------------------------------------------------- |
| `src/helpers/types/{models,types,geo,team}.d.ts` | `src/helpers/types/`      | as-is (global ambient types: `Cargo`, `User`, `CompanyProfile`, …)      |
| `src/consts/index.ts`                    | `src/consts/index.ts`             | as-is                                                                   |
| `src/enums/endpoints.enum.ts`            | `src/enums/endpoints.enum.ts`     | `const enum` → `enum` (isolatedModules / SWC)                           |
| `src/connection/{api,api-error,const}.ts`| `src/connection/`                 | same interceptors (Bearer, `lang-x`, refresh queue); env var renamed     |
| `src/services/*.service.ts`              | `src/services/`                   | as-is (auth, cargo, company, company-change, geo, legal, profile, team, truck) |
| `src/schema/*.schema.ts`                 | `src/schema/`                     | as-is                                                                   |
| `src/store/{auth,settings,board-filters,map-pick}.store.ts` | `src/store/`  | storage → localStorage; settings key `auth-storage` → `settings-storage` |
| `src/i18next/` + `locales/{en,hy,ru}.ts` | `src/i18next/`                    | locales as-is; no `I18nManager`; locale applied after rehydration       |
| `src/features/{preferences/languages,team/permissions,truck/mock}.ts` | `src/features/…` | as-is                                                 |
| `src/features/*/{components,hooks}`      | same folders (empty)              | `auth/hook` renamed to `auth/hooks`                                     |
| `src/helpers/utils/…`                    | `src/helpers/utils/`              | ported: api-error, board-filters, cargo-format, initials, account-status, contact-links, polyline, change-language |
| `helpers/utils/auth-tokens.ts`           | same path                         | expo-secure-store → localStorage                                        |
| `helpers/utils/zustant-storage.ts`       | same path                         | MMKV / SecureStore → `localJSONStorage` (SSR-safe)                       |
| `helpers/hooks/{useDebounce,useMounted,useOpenContact}` | same path          | `useOpenContact`: `Linking` → `window.open` / `location`                |
| `src/contexts/app-theme-context.tsx`     | same path                         | uniwind → `data-theme` on `<html>`, saved in localStorage                |
| `themes/{lavander,mint,sky}.css`         | `src/styles/themes/`              | `@variant x` → `[data-theme="x"]`; native font names → `next/font`       |
| heroui-native default theme + components | `src/styles/`, `src/components/ui` | own web design system, same tokens (see styles/README.md)              |
| `assets/images/icon.png`, `animations/empty.json` | `src/app/icon.png`, `public/` | app icon as favicon / logo mark; empty-state Lottie                |
| `src/app/_layout.tsx` providers          | `src/components/providers/`       | QueryClient, theme, i18n                                                 |
| `src/components/tab-bar/`                | `src/components/layout/app-shell.tsx` | bottom tabs on mobile, sidebar on desktop                            |

Not ported (native-only): OTA updates and version check (`use-ota-update(s)`, `use-version-check`,
`version-check`, `update-sheet`), haptics, `platform.ts`, keyboard/safe-area/blur/glass components,
bottom sheets, `use-header-height`, `use-accessability-info`. The rest of `src/components`
(load-card, truck-card, selects, dialogs…) will be rebuilt for the web as the screens are built.

## Design system

Tokens and components are documented in [src/styles/README.md](src/styles/README.md); the live
reference is **`/ui-kit`**. In short: the same tokens as the mobile app's heroui-native theme
(`bg-surface`, `text-muted`, `bg-accent-soft`, …) across 8 themes (`light`, `dark`,
`lavender-*`, `mint-*`, `sky-*`), switched with `useAppTheme().setTheme(...)` and applied before
first paint.

## Environment variables

| CargoRain (`.env.local`)    | load-board                        | Purpose                          |
| --------------------------- | --------------------------------- | -------------------------------- |
| `NEXT_PUBLIC_BASE_URL`      | `EXPO_PUBLIC_BASE_URL`            | REST API base, ends in `/api/`   |
| `NEXT_PUBLIC_MAP_TILES_URL` | `EXPO_PUBLIC_MAP_TILES_URL`       | MapLibre tiles/style             |
| —                           | `EXPO_PUBLIC_SIMULATE_OTA_UPDATE` | Expo OTA dev flag, not needed    |

## Auth on the web

Same flow as mobile: login / verify-otp / accept-invitation return `{ accessToken, refreshToken }`,
the axios interceptor adds `Authorization: Bearer …` and refreshes once on a 401
(`/auth/refresh`), queueing parallel requests. Tokens are in localStorage for now. Before going to
production, consider keeping the refresh token in an httpOnly cookie behind a Next.js route
handler, and adding route protection (redirect to `/login` when signed out).

## Next steps

- Auth screens + route protection, then Board, My Shipments, company profile, load details
- Map with maplibre-gl; `(modal)/filters` as an intercepting route
