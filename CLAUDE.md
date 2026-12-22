@AGENTS.md

# CargoRain web — կանոններ

CargoRain-ը dashboard է. ամեն էջ պետք է լինի **մաքսիմալ պարզ**, նույն տեսքով, ինչ մնացած էջերը։
Դիզայն համակարգի աղբյուրը `src/styles/README.md`-ն է, իսկ կենդանի օրինակը՝ `/ui-kit` էջը։

## 1. Գույներ՝ միայն թեմայի token-ներով

- Գույնը **միշտ** վերցրու թեմայից՝ `bg-background`, `bg-surface`, `text-foreground`, `text-muted`,
  `border-border`, `bg-accent`, `bg-accent-soft`, `text-accent-strong`, `bg-success-soft`… (ամբողջ
  ցանկը՝ `src/styles/tokens/semantic.css`)։
- **Երբեք** մի գրիր hex/rgb/oklch արժեք կոմպոնենտում, մի օգտագործիր Tailwind-ի palette-ը
  (`bg-blue-500`, `text-gray-600`, `bg-white`, `text-black`)։ Բրենդային գույների համար կան
  `brand`, `whatsapp`, `viber` token-ները։
- Accent-ը որպես **տեքստ** → `text-accent-strong` (mint/sky/lavender թեմաներում `text-accent`-ը սպիտակ
  ֆոնի վրա չի կարդացվում)։ Ֆոնի համար `bg-accent` / `bg-accent-soft`։
- Կարգավիճակներ՝ `success` / `warning` / `danger` / `default` / `accent`, և soft տարբերակները։
  Load-ի կարգավիճակի գույնը միայն `CARGO_STATUS_COLOR`-ից։
- Նոր գույն պետք է → ավելացրու token `derived.css`/`semantic.css`-ում, ոչ թե տեղում։
- Ամեն փոփոխություն պետք է ճիշտ երևա **8 թեմաներում** (default, lavender, mint, sky × light/dark)։

## 2. Կոմպոնենտներ՝ միայն UI kit-ից

- Օգտագործիր `@/components/ui` (Button, Select, TextField, Table, Pagination, Dialog…),
  `@/components/cargo` (LoadCard, TruckCard, status chip-եր) և `@/components/layout`
  (`PageContainer`, `PageHeader`, `AppShell`)։
- **Մի գրիր** սեփական ոճավորված `<button>`, `<input>`, `<select>`, dropdown, modal, card, chip՝
  էջի ներսում։ Native `<select>`-ի փոխարեն `Select`, `window.confirm`-ի փոխարեն `ConfirmDialog`,
  `alert()`-ի փոխարեն `toast.show()`։
- Եթե պետք եղած կոմպոնենտը kit-ում չկա, կամ եղածին տարբերակ է պետք → **նախ** ավելացրու այն kit-ում
  (`src/components/ui`), ցույց տուր `/ui-kit` showcase-ում, գրանցիր `src/styles/README.md`-ում,
  հետո միայն օգտագործիր էջում։
- `className`-ով կոմպոնենտի չափը/գույնը մի փոխիր (`size-9 h-9`, `bg-…`)։ Ճիշտ տարբերակը
  variant/size prop-ն է. եթե չկա, ավելացրու kit-ում։ `className`-ը՝ միայն դասավորության համար
  (`w-full`, `mt-4`, `md:col-span-2`)։

## 3. Տառատեսակ և տեքստի չափեր՝ նույնը բոլոր էջերում

- `font-family` **երբեք** մի դիր. ֆոնտը գալիս է թեմայից (`--app-font` → `font-sans`)։
- Էջերում մի օգտագործիր կամայական չափեր (`text-[13px]`, `leading-[…]`)։ Բացառություն՝ kit-ի ներսում
  արդեն եղած `text-[11px]`-ը (avatar xs, spec label, tab bar)։ Էջերում միայն այս սանդղակը.

| Ինչ                                      | Class                                                                  |
| ---------------------------------------- | ---------------------------------------------------------------------- |
| Էջի վերնագիր (միայն `PageHeader`-ով)     | `text-2xl font-semibold`                                               |
| Section / card / dialog վերնագիր         | `text-lg font-semibold` (section), `text-lg font-medium` (card/dialog) |
| Հիմնական տեքստ, field-եր                 | `text-base`                                                            |
| Երկրորդական տեքստ, նկարագրություն, table | `text-sm` (+ `text-muted` երկրորդականի համար)                          |
| Label-ներ, meta, spec-եր                 | `text-xs font-medium`                                                  |
| Գին / թիվ, որ պետք է աչքի ընկնի          | `text-xl font-bold` (card), `text-2xl font-semibold` (stat)            |

- Weight-եր՝ միայն `font-normal`, `font-medium`, `font-semibold`, `font-bold`, վերևի աղյուսակի պես։
- Թվեր, որոնք կանգնում են իրար տակ (table, գին, քաշ) → `tabular-nums`։
- Մեկ էջում մեկ `h1` (`PageHeader`-ը)։ Վերնագրերի հերթականությունը՝ h1 → h2 → h3, առանց թռիչքի։

## 4. Էջի կառուցվածք և տարածություններ

- Կողք կողքի field-եր → միշտ `FormGrid` (ոչ ձեռքով `grid sm:grid-cols-2`), որ label-ի տողադարձից կամ
  error-ից input-ները չշեղվեն։
- Submit/Continue կոճակը **մի արգելափակիր**, մինչև ձևը valid չլինի. սեղմելիս validate արա, ցույց տուր
  error-ները և focus արա առաջին սխալ դաշտը։ `disabled` միայն երբ փոփոխություն չկա (Save) կամ pending է։
- Ամեն էջ՝ `PageContainer` → `PageHeader` (title, description, actions, detail էջում `back`) → բովանդակություն։
- Էջում **մեկ** primary գործողություն (`Button variant="primary"`), մնացածը secondary/tertiary/ghost։
- Տարածություններ՝ `gap-2 / 3 / 4 / 6` (6-ը section-ների միջև), card padding՝ kit-ի default-ը։
- Radius և ստվեր՝ միայն token-ներով (`rounded-3xl`, `rounded-field`, `shadow-surface`…), ոչ `rounded-[…]`։
- Մեծ էկրանին՝ ցուցակ, որտեղ տողերը համեմատում են → `Table` + `Pagination`, Board-ի ցուցակ → 88rem-ից (1408px) ներքև card grid
  (`BoardPostCard`, `md:grid-cols-2`), 88rem-ից վերև `BoardPostRow` տողեր։ Ամեն ինչ պետք է աշխատի 375px լայնությամբ էլ։
- Երկար ցուցակի սքրոլ (Board, forum)՝ էջն ունի մեկ սքրոլ։ Բարձր որոնման բլոկը սահում է վերև, նրա տեղը հայտնվում է մեկ տողանոց
  `RevealToolbar` (Board, forum, notifications…), իսկ միայն tab-երի համար՝ `StickyToolbar`։ Նոր գրառումները սպասում են «↑ N նոր» կոճակի տակ (ցուցակն ինքն իրեն
  չի շարժվում), 3 էջից հետո միայն «Բեռնել ավելին», «Հետ»-ը վերադարձնում է նույն տեղը (`helpers/hooks/useListScroll`)։

## 5. Վիճակներ (states)

Ամեն ցուցակ/տվյալ բեռնող էջ ունի բոլոր 4-ը.
loading → `Skeleton` / `LoadCardSkeleton` / `TableSkeletonRows` (ոչ ամբողջ էջի spinner),
empty → `EmptyState`, error → `ErrorState` retry-ով, success → տվյալները։
Ջնջել/չեղարկել/block → միշտ `ConfirmDialog`։ Գործողության արդյունք → `toast.show()`։

## 6. Իկոններ, տեքստ, հասանելիություն

- Իկոններ՝ միայն `lucide-react`, չափը 16 (փոքր կոճակ, table), 18, 20 (մեծ կոճակ)։
- Ամեն user-facing տեքստ՝ `t("…")`-ով, key-ը ավելացրու **երեք** locale-ում (`en`, `hy`, `ru`)։
  Hardcoded տեքստը թույլատրելի է միայն `/ui-kit` showcase-ում։
- Icon-only կոճակ → `aria-label` + `Tooltip`։ Form field → `TextField` (label/hint/error ինքն է կապում)։
- Ժամանակ (`Date.now()`) client կոմպոնենտում → `useNow()` hook, ոչ ուղղակի։

## 7. Աշխատանքի կարգ

- `~/Desktop/cargo/load-board` (mobile app)-ը **չփոխել**, միայն կարդալ։
- **Commit/push չանել**, մինչև օգտատերը չասի։ Branch՝ `claude/web-setup`, երբեք `main`։
- Ավարտելուց առաջ՝ `npx tsc --noEmit`, `npx eslint src`, `npm run build`, և UI փոփոխությունը
  ստուգել բրաուզերում (light + dark, desktop + mobile)։
- Formatting՝ `npx prettier --print-width 180` (նախագծի ոճը), ոչ default 80։
- Օգտատիրոջը պատասխանել **հայերեն**։
