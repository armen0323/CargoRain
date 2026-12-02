# CargoRain Web Design System

The web app has its own design system, kept visually consistent with the load-board mobile app.
The mobile app styles everything with **heroui-native 1.1.1** on Tailwind v4 (uniwind). Its tokens,
the color-mix recipes it derives colors with, and its component metrics were read from the package
source and ported here. Live reference: **`/ui-kit`** (switch themes there).

## Token layers

| File                      | Contents                                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `tokens/primitives.css`   | Theme-independent values: `--white`, `--snow`, `--eclipse`, `--brand` (#0041FF, app icon), WhatsApp/Viber colors, `--radius`, field radius, opacity, web layout sizes, motion, z-index |
| `themes/default.css`      | `light` / `dark`: the exact heroui-native default theme (what the app shows with no skin)                   |
| `themes/{lavender,mint,sky}.css` | The load-board skins, each light + dark, each with its own font and `--radius`                       |
| `tokens/derived.css`      | `*-hover`, `*-soft`, `*-soft-foreground`, border/separator levels: same `color-mix` recipes as heroui-native |
| `tokens/semantic.css`     | `@theme inline` mapping to Tailwind: `bg-surface`, `text-muted`, `bg-accent-soft`, `rounded-3xl`, `rounded-field`, `shadow-surface`… |
| `base.css`                | Body colors and font, focus ring, selection, `<dialog>` backdrop, reduced motion                            |

The theme is the `data-theme` attribute on `<html>`: `light`, `dark`, `lavender-light`,
`lavender-dark`, `mint-light`, `mint-dark`, `sky-light`, `sky-dark`. It's set by
`AppThemeProvider` and applied by an inline script before first paint. All tokens are real CSS
variables (`var(--accent-soft)`), so they work in Tailwind classes, inline styles and JS.

**Rule (same as mobile):** never hardcode a color. Use the semantic classes so all
4 skins × light/dark stay correct.

### Colors

| Group    | Tokens                                                                                          |
| -------- | ----------------------------------------------------------------------------------------------- |
| Base     | `background`, `foreground`, `muted`, `border` (+`-secondary`, `-tertiary`), `separator`, `focus`, `link` |
| Surfaces | `surface` (+`-secondary`, `-tertiary`, `-hover`), `overlay`, `backdrop`, `field`, `segment`     |
| Intents  | `default`, `accent`, `success`, `warning`, `danger`, each with `-foreground`, `-hover`, `-soft`, `-soft-foreground` |
| Brand    | `brand` (#0041FF), `whatsapp`, `viber`                                                          |
| Web-only | `accent-strong` (accent pulled toward the foreground: the accent as *text*, readable on white in the mint/sky/lavender skins, whose accents are light), `shadow-popover`, `shadow-card-hover` |

### Shape, type, elevation

- **Radius**: every step derives from `--radius` (0.5rem default, 0.65 lavender, 0.25 mint,
  0.1 sky) with heroui's multipliers: `xs ×0.25 … 3xl ×3, 4xl ×4`, and `field ×1.75`.
- **Fonts**: Inter (default), SN Pro, Saira, Space Grotesk, one per skin via `--app-font`.
- **Shadows**: `shadow-surface`, `shadow-overlay`, `shadow-field` (dark modes turn them off, as on mobile), plus web-only `shadow-popover` and `shadow-card-hover`.
- **Motion**: `animate-popover-in`, `animate-dialog-in`, `animate-toast-in`. They use the individual `translate`/`scale` properties so they don't clash with inline transforms. Reduced motion is respected.

## Components

`src/components/ui` is the generic kit (`import { Button } from "@/components/ui"`):

| Component | Mobile source | Notes |
| --- | --- | --- |
| `Button`, `ButtonLink` | heroui `Button` | 7 variants (primary, secondary, tertiary, outline, ghost, danger, danger-soft), sm/md/lg = 40/48/56px pills, `isIconOnly`, `isLoading` |
| `Surface` / `Card` | heroui `Surface`/`Card` | radius-3xl, p-4; `interactive` adds hover for clickable cards |
| `Chip` | heroui `Chip` | primary / secondary / tertiary / soft × 5 colors × 3 sizes; button when `onClick` |
| `Avatar` | heroui `Avatar` soft | initials fallback |
| `Alert` | heroui `Alert` | status icon + title + description (+ action) |
| `TextField`, `Input`, `TextArea`, `Label`, `Description`, `FieldError` | heroui fields | 48px, radius-field, no border; accessible label/hint/error wiring |
| `Select` | heroui `Select` (bottom sheet) | custom listbox in a themed popover: icons, descriptions, check mark, disabled options, arrows/Home/End/Enter/Esc/type-ahead. `NativeSelect` remains for very long lists |
| `Menu` | `board/sort-menu`, `company/company-menu` | dropdown actions: icons, end slot (current sort ✓), separators, destructive items, keyboard focus |
| `usePopover`, `PopoverPanel` | — | shared positioning: portal + fixed, flips above when there's no room below, recomputes on scroll/resize |
| `InputGroup`, `SearchField` | heroui `InputGroup`, `SearchField` | start/end adornments (`$`, `kg`, icons); search with clear button and Esc to clear |
| `Toast` (`ToastProvider`, `useToast`) | heroui toast | `toast.show({ variant, label, description, action })`, as the app uses it; bottom-right on desktop, above the tab bar on mobile |
| `Tooltip` | — (web only) | hover / keyboard-focus labels for icon-only buttons; CSS only |
| `Checkbox`, `Switch` | heroui | 24px box; 48×24 switch |
| `Tabs` | heroui `Tabs` | `primary` = segmented pill, `secondary` = underline; arrow-key navigation |
| `Dialog`, `ConfirmDialog` | heroui `Dialog`, `components/confirm-dialog.tsx` | native `<dialog>`: focus trap, Esc, backdrop click |
| `EmptyState` | `components/empty-state.tsx` | same Lottie animation (`/empty.json`) |
| `Skeleton`, `Spinner`, `Separator` | heroui | |
| `SettingsGroup`, `SettingsRow` | `features/account/components/settings-group.tsx` | same 8 icon tones |
| `StatTile`, `RatingStars` | `team-stats.tsx`, `review-card.tsx` | |

`src/components/cargo` holds the freight-domain components: `LoadCard` (+ skeleton), `TruckCard`,
`CargoStatusChip` / `TruckStatusChip` / `MemberStatusChip` / `RoleChip`, `ReviewCard`, `FilterChip`
and `CompanyLockedNotice`. They keep the mobile rule that a card always shows origin, destination,
date, weight, volume, truck type, distance and price. On the web the card is restructured for
scanning a grid: truck/shipment-type tags and the posting age on top, a route timeline (hollow
origin dot, dashed rail labelled with the distance, filled destination dot) next to a large
price, a labelled spec strip (pick-up date · weight · volume), then a footer with the company
avatar and name. Cards hover-lift (`shadow-card-hover`) and stretch to equal height in a row.

`src/components/layout` holds `AppShell` (sidebar / bottom tabs), `PageContainer`, `PageHeader`,
`Logo` and `ThemeSwitcher`.

Icons are **lucide-react**, the maintained fork of Feather, which the app mostly uses
(`@expo/vector-icons/Feather`).

## Mobile patterns: kept vs. adapted for desktop

**Kept as is:** colors, skins, fonts, radius scale; pill buttons and their sizes; soft status
chips and their color mapping; the load/truck card layout; settings groups with tinted icon
bubbles; a confirmation dialog before every cancel/delete/block; an empty state with the Lottie
animation on every list; skeletons while loading.

**Adapted:**

| Mobile | Web |
| --- | --- |
| Bottom tab bar (NativeTabs) | Sidebar from `lg` up; bottom tab bar below `lg`. The most used "More" links (Favorites, Map, Search company) sit right in the sidebar |
| Bottom sheets / page sheets (filters, status picker) | Centered `Dialog` (to become intercepting routes for `/filters`); pickers become popover `Select` / `Menu` |
| Press feedback (scale + haptics) | Hover states, `focus-visible` rings, `active:scale` on buttons |
| Single-column lists | Responsive grids (`md:grid-cols-2 xl:grid-cols-3` for cards) inside `--content-max-width` |
| Card tap → navigate | The whole card is a link (stretched link), and the company name stays its own link |
| Swipe actions on rows (favorites, blocked) | Inline icon buttons, to add when those screens are built |
| Glass / blur effects | Translucent `bg-*/90 backdrop-blur` on sticky bars only |
| Safe-area insets | `env(safe-area-inset-bottom)` on the mobile tab bar |
| "5m" age badges | Computed in the browser (`useNow`) so prerendering never reads the clock; refreshes every 30s |
