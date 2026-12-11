"use client";

import {
  ArrowDownWideNarrow,
  ArrowRight,
  Ban,
  Boxes,
  Building2,
  Repeat,
  Bell,
  Check,
  Copy,
  Globe,
  Heart,
  KeyRound,
  LogOut,
  MoreHorizontal,
  Pencil,
  Plus,
  Share2,
  Search,
  SlidersHorizontal,
  Snowflake,
  Trash2,
  Truck,
  Users,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  CargoStatusChip,
  CompanyList,
  CompanyRow,
  CompanyRowSkeleton,
  FilterChip,
  LoadCard,
  LocationSelect,
  RouteMap,
  RouteSketch,
  LoadCardSkeleton,
  LoadRow,
  PostList,
  PostRowSkeleton,
  TruckRow,
  MemberStatusChip,
  ReviewCard,
  RoleChip,
  TruckCard,
} from "@/components/cargo";
import { Logo } from "@/components/layout/logo";
import { PageContainer, PageHeader, StickyToolbar } from "@/components/layout/app-shell";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";
import {
  Alert,
  Animation,
  Avatar,
  CountBadge,
  Button,
  Checkbox,
  DatePicker,
  Chip,
  ConfirmDialog,
  Dialog,
  DialogFooter,
  EmptyState,
  ErrorState,
  NotFoundState,
  FormGrid,
  Input,
  InputGroup,
  DIAL_CODES,
  Menu,
  OtpInput,
  Pagination,
  PasswordInput,
  PhoneInput,
  Prose,
  RadioGroup,
  RatingStars,
  SearchField,
  Select,
  SettingsGroup,
  SettingsRow,
  SettingsRowSkeleton,
  Skeleton,
  Slider,
  StepProgress,
  Spinner,
  StatTile,
  Surface,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeletonRows,
  Tabs,
  TextArea,
  TextField,
  Tooltip,
  useToast,
} from "@/components/ui";
import { boardSortOptions, truckTypes, type BoardSort } from "@/consts";
import { useTranslation } from "react-i18next";
import { CARGO_STATUS_COLOR } from "@/components/cargo/status-chip";
import { sampleCargo, sampleCargoNoPrice, sampleReview, sampleTruck } from "./sample-data";

const COLOR_GROUPS: { title: string; tokens: string[] }[] = [
  {
    title: "Base",
    tokens: ["background", "foreground", "muted", "border", "separator", "focus"],
  },
  {
    title: "Surfaces",
    tokens: ["surface", "surface-secondary", "surface-tertiary", "overlay", "field-background", "segment"],
  },
  {
    title: "Accent",
    tokens: ["accent", "accent-hover", "accent-soft", "accent-soft-foreground", "brand"],
  },
  {
    title: "Default",
    tokens: ["default", "default-hover", "default-soft", "default-foreground"],
  },
  {
    title: "Status",
    tokens: ["success", "success-soft", "warning", "warning-soft", "danger", "danger-soft"],
  },
];

const SECTIONS = [
  "Colors",
  "Typography",
  "Radius & elevation",
  "Buttons",
  "Chips & statuses",
  "Avatars, rating, stats",
  "Alerts",
  "Form fields",
  "Menus, tooltips, toasts",
  "Tabs",
  "Page header",
  "Tables & pagination",
  "Web inputs",
  "Form grid",
  "Lists, routes, content",
  "Freight cards",
  "Settings group",
  "Loading, empty, error",
] as const;

const slug = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z]+/g, "-")
    .replace(/^-|-$/g, "");

const SHIPMENTS: {
  id: number;
  from: string;
  to: string;
  date: string;
  weight: string;
  price: string | null;
  status: CargoStatus;
}[] = [
  {
    id: 1,
    from: "Yerevan, AM",
    to: "Tbilisi, GE",
    date: "12 Dec",
    weight: "20 t",
    price: "$1,500",
    status: "active",
  },
  {
    id: 2,
    from: "Gyumri, AM",
    to: "Moscow, RU",
    date: "14 Dec",
    weight: "4.5 t",
    price: null,
    status: "in transit",
  },
  {
    id: 3,
    from: "Vanadzor, AM",
    to: "Batumi, GE",
    date: "9 Dec",
    weight: "12 t",
    price: "$2,500",
    status: "awaiting payment",
  },
  {
    id: 4,
    from: "Yerevan, AM",
    to: "Krasnodar, RU",
    date: "2 Dec",
    weight: "18 t",
    price: "$3,100",
    status: "completed",
  },
];

const RADII = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "field"];

export function UiKitShowcase() {
  const [tab, setTab] = useState<"loads" | "trucks">("loads");
  const [pickDate, setPickDate] = useState<Date | undefined>();
  const [lineTab, setLineTab] = useState<"active" | "history">("active");
  const [notify, setNotify] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [themeTile, setThemeTile] = useState("Default");
  const [activeFilter, setActiveFilter] = useState<string | null>("f1");
  const [truckType, setTruckType] = useState<string | null>("Refrigerated");
  const [country, setCountry] = useState<string | null>(null);
  const [sort, setSort] = useState<BoardSort>("newest");
  const [query, setQuery] = useState("");
  const [companyType, setCompanyType] = useState<CompanyType | null>("carrier");
  const [page, setPage] = useState(3);
  const [tableLoading, setTableLoading] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("99123456");
  const [dialCode, setDialCode] = useState(DIAL_CODES[0]);
  const [otp, setOtp] = useState("12");
  const [radius, setRadius] = useState(150);
  const [priceRange, setPriceRange] = useState<[number, number]>([500, 4000]);
  const [place, setPlace] = useState<PlaceLocation | undefined>();
  const { t } = useTranslation();
  const { toast } = useToast();

  return (
    <PageContainer>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Logo />
        <ThemeSwitcher />
      </div>
      <PageHeader
        title="UI Kit"
        description="CargoRain web design system: tokens and components ported from the load-board mobile app (heroui-native). Switch the theme to see every token update."
      />
      <nav
        aria-label="Sections"
        className="sticky top-0 z-(--z-sticky) -mx-4 flex gap-1 overflow-x-auto border-b border-border/60 bg-background/90 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
      >
        {SECTIONS.map((title) => (
          <a key={title} href={`#${slug(title)}`} className="shrink-0 rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:bg-default-soft hover:text-foreground">
            {title}
          </a>
        ))}
      </nav>

      <Section title="Colors" note="CSS variables (--name) exposed to Tailwind as bg-{name}, text-{name}, border-{name}. Values come from the active theme.">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {COLOR_GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-2">
              <h3 className="text-sm font-medium text-muted">{group.title}</h3>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 md:grid-cols-3 xl:grid-cols-6">
                {group.tokens.map((token) => (
                  <div key={token} className="flex flex-col gap-1">
                    <div className="h-12 rounded-xl border border-border" style={{ background: `var(--${token})` }} />
                    <code className="truncate text-[11px] text-muted" title={token}>
                      {token}
                    </code>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Typography" note="Font comes from the theme (Inter · Space Grotesk · Saira · SN Pro). Tailwind type scale.">
        <div className="flex flex-col gap-2">
          <p className="text-3xl font-bold">1 500 $ · text-3xl bold (load price)</p>
          <p className="text-2xl font-semibold">Screen title · text-2xl semibold</p>
          <p className="text-lg font-medium">Card / dialog title · text-lg medium</p>
          <p className="text-base">Body · text-base</p>
          <p className="text-sm text-muted">Secondary text · text-sm muted</p>
          <p className="text-xs font-medium">Load facts · text-xs medium</p>
        </div>
      </Section>

      <Section title="Radius & elevation" note="Every radius derives from --radius (0.5rem default, 0.65 lavender, 0.25 mint, 0.1 sky).">
        <div className="flex flex-wrap gap-3">
          {RADII.map((r) => (
            <div key={r} className="flex flex-col items-center gap-1">
              <div className="size-14 border-2 border-accent bg-accent-soft" style={{ borderRadius: `var(--radius-${r})` }} />
              <code className="text-[11px] text-muted">{r}</code>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-4">
          <Surface className="w-40 text-sm">shadow-surface</Surface>
          <div className="w-40 rounded-3xl bg-overlay p-4 text-sm shadow-overlay">shadow-overlay</div>
          <div className="w-40 rounded-field bg-field p-4 text-sm shadow-field">shadow-field</div>
        </div>
      </Section>

      <Section title="Buttons" note="Pill-shaped, sm 40 / md 48 / lg 56px as on mobile, plus a 32px xs for icon actions in cards and table rows. Hover + focus ring on web.">
        <Row>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="tertiary">Tertiary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="danger-soft">Danger soft</Button>
        </Row>
        <Row>
          <Button size="xs" variant="tertiary">
            Extra small
          </Button>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">
            <Plus size={20} /> Post a load
          </Button>
          <Button isLoading>Saving</Button>
          <Button disabled>Disabled</Button>
          <Button size="sm" variant="secondary" isIconOnly aria-label="Edit">
            <Pencil size={16} />
          </Button>
          <Button size="sm" variant="danger-soft" isIconOnly aria-label="Delete">
            <Trash2 size={16} />
          </Button>
        </Row>
      </Section>

      <Section title="Chips & statuses" note="Load status colors: open → in progress → awaiting money → closed.">
        <Row>
          {(Object.keys(CARGO_STATUS_COLOR) as CargoStatus[]).map((s) => (
            <CargoStatusChip key={s} status={s} />
          ))}
        </Row>
        <Row>
          <MemberStatusChip status="active" />
          <MemberStatusChip status="invited" />
          <MemberStatusChip status="disabled" />
          <RoleChip role="admin" />
          <RoleChip role="dispatcher" />
          <Chip>Primary</Chip>
          <Chip variant="secondary">Secondary</Chip>
          <Chip variant="soft" color="accent" size="lg">
            Large soft
          </Chip>
        </Row>
        <Row>
          <FilterChip label="All loads" isActive={activeFilter === null} onSelect={() => setActiveFilter(null)} />
          <FilterChip label="Yerevan → Tbilisi · Refrigerated" isActive={activeFilter === "f1"} onSelect={() => setActiveFilter("f1")} onEdit={() => {}} onRemove={() => {}} />
          <FilterChip label="FTL · up to 20 t" isActive={activeFilter === "f2"} onSelect={() => setActiveFilter("f2")} onEdit={() => {}} onRemove={() => {}} />
        </Row>
      </Section>

      <Section title="Avatars, rating, stats">
        <Row>
          <Avatar name="Narek Hakobyan" size="xs" />
          <Avatar name="Ararat Logistics" size="sm" />
          <Avatar name="Sevan Trans" />
          <Avatar name="Kotayk Freight" size="lg" color="success" />
          <Avatar name="Disabled Member" size="lg" color="default" />
          <RatingStars rating={4} size={18} />
        </Row>
        <div className="flex max-w-xl gap-3">
          <StatTile value={8} label="Active" tone="success" />
          <StatTile value={2} label="Invited" tone="warning" />
          <StatTile value={1} label="Disabled" tone="danger" />
        </div>
      </Section>

      <Section title="Count badge" note="Unread notifications: on the bell, the sidebar link, and a dot on each unread item. Nothing shows for 0; above 99 it reads 99+.">
        <Row>
          <CountBadge count={3} label="3 unread" />
          <CountBadge count={42} />
          <CountBadge count={240} />
          <CountBadge count={0} />
          <CountBadge variant="dot" label="Unread" />
          <span className="relative inline-flex">
            <Button variant="tertiary" isIconOnly aria-label="Notifications">
              <Bell size={18} aria-hidden />
            </Button>
            <CountBadge count={5} className="absolute -top-1 -right-1" />
          </span>
        </Row>
      </Section>

      <Section title="Alerts">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Alert status="warning" title="Account pending approval" description="An admin is reviewing your company. You can browse the board meanwhile." />
          <Alert status="success" title="Load posted" description="Carriers can see it on the board now." />
          <Alert
            status="danger"
            title="Couldn't save"
            description="Check your connection and try again."
            action={
              <Button size="sm" variant="ghost">
                Retry
              </Button>
            }
          />
          <Alert status="accent" title="New version available" />
        </div>
      </Section>

      <Section title="Form fields" note="Field radius = radius × 1.75, no border, field shadow. Focus ring on web.">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextField label="Business email" isRequired description="We send the verification code here.">
            {(p) => <Input {...p} type="email" placeholder="you@company.com" />}
          </TextField>
          <TextField label="Weight (kg)" error="Weight is required">
            {(p) => <Input {...p} inputMode="numeric" placeholder="20000" />}
          </TextField>
          <TextField label="Truck type">
            {(p) => (
              <Select
                {...p}
                value={truckType}
                onChange={setTruckType}
                options={truckTypes.map((o) => ({
                  value: o.value,
                  label: t(o.label),
                  textValue: t(o.label),
                  icon: o.value === "Refrigerated" ? <Snowflake size={16} /> : <Truck size={16} />,
                }))}
              />
            )}
          </TextField>
          <TextField label="Country" description="With descriptions and a placeholder">
            {(p) => (
              <Select
                {...p}
                value={country}
                onChange={setCountry}
                placeholder="Choose a country"
                options={[
                  {
                    value: "AM",
                    label: "🇦🇲 Armenia",
                    textValue: "Armenia",
                    description: "Yerevan, Gyumri, Vanadzor",
                  },
                  {
                    value: "GE",
                    label: "🇬🇪 Georgia",
                    textValue: "Georgia",
                    description: "Tbilisi, Batumi",
                  },
                  {
                    value: "RU",
                    label: "🇷🇺 Russia",
                    textValue: "Russia",
                    description: "Moscow, Krasnodar",
                  },
                  {
                    value: "IR",
                    label: "🇮🇷 Iran",
                    textValue: "Iran",
                    disabled: true,
                    description: "Not available yet",
                  },
                ]}
              />
            )}
          </TextField>
          <TextField label="Price">{(p) => <InputGroup {...p} inputMode="decimal" placeholder="1500" start={<span className="font-medium">$</span>} end="USD" />}</TextField>
          <TextField label="Search companies">{() => <SearchField value={query} onValueChange={setQuery} placeholder="Company name or docket" />}</TextField>
          <TextField label="Pick-up date" description="DatePicker: themed calendar, today and earlier disabled by min">
            {(p) => <DatePicker {...p} value={pickDate} onChange={setPickDate} min="today" isClearable />}
          </TextField>
          <TextField label="Comment">{(p) => <TextArea {...p} placeholder="Loading dock instructions, stackability…" />}</TextField>
        </div>
        <div className="flex flex-col gap-2">
          <p className="px-1.5 text-base font-medium">Company type</p>
          <RadioGroup
            aria-label="Company type"
            value={companyType}
            onChange={setCompanyType}
            options={[
              {
                value: "carrier",
                label: "Carrier",
                description: "I have trucks and look for loads",
                icon: <Truck size={20} />,
              },
              {
                value: "customer",
                label: "Customer",
                description: "I have loads and look for trucks",
                icon: <Boxes size={20} />,
              },
              {
                value: "combo",
                label: "Both",
                description: "I post loads and trucks",
                icon: <Repeat size={20} />,
              },
            ]}
          />
          <RadioGroup
            aria-label="Theme"
            layout="tile"
            className="grid-cols-2 sm:grid-cols-4"
            value={themeTile}
            onChange={setThemeTile}
            options={["Default", "Lavender", "Mint", "Sky"].map((label) => ({
              value: label,
              label,
              icon: <span className="block size-8 rounded-full bg-accent ring-4 ring-default" />,
            }))}
          />
        </div>
        <Row>
          <Checkbox label="I accept the terms" defaultChecked />
          <Checkbox label="Disabled" disabled />
          <Switch checked={notify} onCheckedChange={setNotify} label="Email notifications" />
        </Row>
      </Section>

      <Section title="Menus, tooltips, toasts" note="Dropdown menus (Board sort, company actions), hover labels for icon buttons, and toasts for results.">
        <Row>
          <Menu
            label="Sort by"
            trigger={(p) => (
              <Button {...p} variant="outline" size="sm">
                <ArrowDownWideNarrow size={16} /> {t(boardSortOptions.find((o) => o.value === sort)!.label)}
              </Button>
            )}
            items={boardSortOptions.map((o) => ({
              key: o.value,
              label: t(o.label),
              onSelect: () => setSort(o.value),
              end: o.value === sort ? <Check size={16} className="text-accent-strong" /> : undefined,
            }))}
          />
          <Menu
            align="end"
            label="Company actions"
            trigger={(p) => (
              <Button {...p} variant="tertiary" size="sm" isIconOnly aria-label="More actions">
                <MoreHorizontal size={18} />
              </Button>
            )}
            items={[
              {
                key: "fav",
                label: "Add to favorites",
                icon: <Heart size={16} />,
                onSelect: () =>
                  toast.show({
                    variant: "success",
                    label: "Added to favorites",
                  }),
              },
              {
                key: "copy",
                label: "Copy company ID",
                icon: <Copy size={16} />,
                onSelect: () => toast.show({ label: "Company ID copied" }),
              },
              {
                key: "share",
                label: "Share",
                icon: <Share2 size={16} />,
                onSelect: () => {},
              },
              {
                key: "block",
                label: "Block company",
                icon: <Ban size={16} />,
                isDestructive: true,
                separator: true,
                onSelect: () => setConfirmOpen(true),
              },
            ]}
          />
          <Tooltip content="Edit load">
            <Button size="sm" variant="secondary" isIconOnly aria-label="Edit load">
              <Pencil size={16} />
            </Button>
          </Tooltip>
          <Tooltip content="Delete load">
            <Button size="sm" variant="danger-soft" isIconOnly aria-label="Delete load">
              <Trash2 size={16} />
            </Button>
          </Tooltip>
        </Row>
        <Row>
          <Button
            size="sm"
            variant="tertiary"
            onClick={() =>
              toast.show({
                variant: "success",
                label: "Load posted",
                description: "Carriers can see it on the board now.",
              })
            }
          >
            Success toast
          </Button>
          <Button
            size="sm"
            variant="tertiary"
            onClick={() =>
              toast.show({
                variant: "danger",
                label: "Couldn't save",
                description: "Check your connection and try again.",
                action: { label: "Retry", onClick: () => {} },
              })
            }
          >
            Error toast
          </Button>
          <Button
            size="sm"
            variant="tertiary"
            onClick={() =>
              toast.show({
                variant: "warning",
                label: "Account pending approval",
              })
            }
          >
            Warning toast
          </Button>
        </Row>
      </Section>

      <Section title="Tabs">
        <Row>
          <Tabs
            aria-label="Board"
            value={tab}
            onValueChange={setTab}
            items={[
              { value: "loads", label: "Loads" },
              { value: "trucks", label: "Trucks" },
            ]}
          />
          <Tabs
            aria-label="Shipments"
            variant="secondary"
            value={lineTab}
            onValueChange={setLineTab}
            items={[
              { value: "active", label: "Active", count: 4 },
              { value: "history", label: "History" },
            ]}
          />
        </Row>
      </Section>

      <Section title="Page header" note="Every screen starts with one: title, optional hint, actions on the right. Detail screens add a back link.">
        <Surface padding="lg">
          <PageHeader
            back={{ href: "/ui-kit", label: "My shipments" }}
            title="Yerevan → Tbilisi"
            description="Posted 2h ago · 20 t · Refrigerated"
            actions={
              <>
                <Button size="sm" variant="tertiary">
                  <Pencil size={16} /> Edit
                </Button>
                <Button size="sm">
                  <Building2 size={16} /> View company
                </Button>
              </>
            }
          />
        </Surface>
      </Section>

      <Section title="Tables & pagination" note="Desktop lists where people compare rows (My Shipments, Team). Cards stay for the Board and for small screens.">
        <Row>
          <Switch checked={tableLoading} onCheckedChange={setTableLoading} label="Loading" />
        </Row>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Route</TableHead>
              <TableHead>Pick-up</TableHead>
              <TableHead>Weight</TableHead>
              <TableHead align="end">Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead align="end">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tableLoading ? (
              <TableSkeletonRows columns={6} rows={4} />
            ) : (
              SHIPMENTS.map((row) => (
                <TableRow key={row.id} interactive>
                  <TableCell className="font-medium">
                    {row.from} <span className="text-muted">→</span> {row.to}
                  </TableCell>
                  <TableCell className="text-muted tabular-nums">{row.date}</TableCell>
                  <TableCell className="tabular-nums">{row.weight}</TableCell>
                  <TableCell align="end" className="font-semibold tabular-nums">
                    {row.price ?? <span className="font-normal text-muted">Negotiable</span>}
                  </TableCell>
                  <TableCell>
                    <CargoStatusChip status={row.status} />
                  </TableCell>
                  <TableCell align="end">
                    <Menu
                      align="end"
                      label="Shipment actions"
                      trigger={(p) => (
                        <Button {...p} size="xs" variant="ghost" isIconOnly aria-label="Shipment actions">
                          <MoreHorizontal size={16} />
                        </Button>
                      )}
                      items={[
                        {
                          key: "edit",
                          label: "Edit",
                          icon: <Pencil size={16} />,
                          onSelect: () => {},
                        },
                        {
                          key: "delete",
                          label: "Delete",
                          icon: <Trash2 size={16} />,
                          isDestructive: true,
                          separator: true,
                          onSelect: () => setConfirmOpen(true),
                        },
                      ]}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <Pagination page={page} pageCount={12} onPageChange={setPage} summary={`${(page - 1) * 20 + 1}–${page * 20} of 234`} />
      </Section>

      <Section
        title="Web inputs"
        note="Fields the web adds on top of the mobile kit: password with a show/hide toggle, phone with a dial-code menu, one-time code, range sliders (commit on release), place search (geocoding API) and step progress for multi-step forms."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <TextField label="Password">
            {(p) => <PasswordInput {...p} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />}
          </TextField>
          <TextField label="Phone number">
            {(p) => <PhoneInput {...p} value={phone} onValueChange={setPhone} dialCode={dialCode} onDialCodeChange={setDialCode} dialCodeLabel="Country code" />}
          </TextField>
          <TextField label="Pick-up place" description="Type 2+ letters: suggestions come from the geocoding API">
            {(p) => <LocationSelect {...p} value={place} onChange={setPlace} placeholder="City or address" />}
          </TextField>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-foreground">Verification code</span>
            <OtpInput value={otp} onChange={setOtp} aria-label="Verification code" />
          </div>
          <Slider label="Radius" min={0} max={500} step={10} value={radius} onChange={setRadius} format={(v) => `${v} km`} />
          <Slider label="Price" min={0} max={10000} step={100} value={priceRange} onChange={setPriceRange} format={(v) => `$${v}`} />
          <div className="flex flex-col gap-2 md:col-span-2">
            <span className="text-xs font-medium text-foreground">Step 2 of 4</span>
            <StepProgress step={2} total={4} />
          </div>
        </div>
      </Section>

      <Section title="Form grid" note="Fields side by side stay on one line when a label wraps or a field shows an error (each TextField is a subgrid: label · control · hint).">
        <FormGrid className="max-w-2xl">
          <TextField label="Country" isRequired>
            {(p) => <Input {...p} placeholder="Choose your country" />}
          </TextField>
          <TextField label="Company registration number (OGRN / BIN / EDRPOU)" isRequired error="Registration number is required">
            {(p) => <Input {...p} placeholder="Enter registration number" />}
          </TextField>
          <TextField label="City" description="Where the company is registered">
            {(p) => <Input {...p} placeholder="Yerevan" />}
          </TextField>
          <TextField label="Postal code">{(p) => <Input {...p} placeholder="0010" />}</TextField>
        </FormGrid>
      </Section>

      <Section
        title="Lists, routes, content"
        note="Company rows (search, favorite and blocked companies) with inline actions instead of swipes; the route sketch from the load page; sanitized legal HTML; Lottie animations."
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <CompanyList>
            <CompanyRow
              name="Ararat Logistics"
              href="#"
              subtitle="Carrier · 12 reviews"
              actions={
                <Button variant="secondary" size="sm">
                  Unblock
                </Button>
              }
            />
            <CompanyRow
              name="Sevan Trans"
              href="#"
              isMuted
              subtitle="Shipper · No reviews yet"
              badge={
                <Chip size="sm" variant="soft" color="danger">
                  Blocked
                </Chip>
              }
            />
            <CompanyRowSkeleton />
          </CompanyList>
          <Surface className="flex flex-col gap-2 p-2">
            {/* Real map (MapLibre + the app's tiles); the drawing below is its fallback without NEXT_PUBLIC_MAP_TILES_URL */}
            <RouteMap from={{ lat: 40.18, lng: 44.51 }} to={{ lat: 41.72, lng: 44.79 }} fromLabel="Yerevan, AM" toLabel="Tbilisi, GE" className="aspect-[16/7]" />
            <RouteSketch from={{ lat: 40.18, lng: 44.51 }} to={{ lat: 41.72, lng: 44.79 }} fromLabel="Yerevan, AM" toLabel="Tbilisi, GE" className="aspect-[16/7]" />
          </Surface>
          <Surface>
            <Prose html="<h3>Terms of use</h3><p>Legal documents come from the API as HTML. <strong>Scripts, styles and unsafe links are removed</strong> before rendering.</p><ul><li>Links open in a new tab</li><li>Headings follow the type scale</li></ul>" />
          </Surface>
          <Surface className="flex items-center justify-center">
            <Animation src="/welcome-2.json" loop />
          </Surface>
        </div>
      </Section>

      <Section
        title="Freight cards"
        note="Same facts as the mobile card (route, price, date, weight, volume, truck type, distance, company), laid out for a desktop grid. The whole card links to the load."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <LoadCard
            cargo={sampleCargo}
            showCompanyName
            trailing={
              <Tooltip content="Save to favorites">
                <Button size="xs" variant="ghost" isIconOnly aria-label="Save to favorites">
                  <Heart size={18} />
                </Button>
              </Tooltip>
            }
          />
          <LoadCard
            cargo={sampleCargoNoPrice}
            footer={
              <>
                <div className="flex min-h-10 items-center justify-between">
                  <CargoStatusChip status="in transit" />
                  <div className="flex gap-2">
                    <Tooltip content="Edit">
                      <Button size="xs" variant="secondary" isIconOnly aria-label="Edit">
                        <Pencil size={16} />
                      </Button>
                    </Tooltip>
                    <Tooltip content="Delete">
                      <Button size="xs" variant="danger-soft" isIconOnly aria-label="Delete" onClick={() => setConfirmOpen(true)}>
                        <Trash2 size={16} />
                      </Button>
                    </Tooltip>
                  </div>
                </div>
              </>
            }
          />
          <TruckCard truck={sampleTruck} showCompanyName showStatus />
          <ReviewCard review={sampleReview} />
          <LoadCardSkeleton />
        </div>
      </Section>

      <Section
        title="Board rows"
        note="From lg up the Board lists one uniform row per post (PostList + LoadRow / TruckRow) so loads compare down the columns; below lg it shows the cards above. Every row and the header share one column template. Further truck destinations sit behind +N in a tooltip."
      >
        <PostList columns={["Date", "Route", "Load", "Company", "Price"]} hasTrailing>
          <LoadRow cargo={sampleCargo} showCompanyName />
          <LoadRow cargo={sampleCargoNoPrice} showCompanyName />
          <TruckRow
            truck={sampleTruck}
            showCompanyName
            showStatus
            trailing={
              <Tooltip content="Save to favorites">
                <Button size="xs" variant="ghost" isIconOnly aria-label="Save to favorites">
                  <Heart size={18} />
                </Button>
              </Tooltip>
            }
          />
          <PostRowSkeleton />
        </PostList>
      </Section>

      <Section
        title="Sticky toolbar"
        note='The Board&apos;s tabs, route search, filters and sort on one surface, pinned while the list scrolls (under the mobile app header below lg). The band around it has the page background, so rows slide under it without edges; the surface lifts with a shadow once stuck. Fields inside use variant="ghost".'
      >
        <StickyToolbar>
          <div className="flex flex-wrap items-center gap-2">
            <Tabs
              aria-label="Board"
              items={[
                { value: "cargo", label: "Loads" },
                { value: "carrier", label: "Carriers" },
              ]}
              value="cargo"
              onValueChange={() => {}}
              className="w-full sm:w-72"
              fullWidth
            />
            <span aria-hidden className="hidden h-6 w-px bg-border xl:block" />
            <div className="flex min-w-0 basis-full items-center gap-1 xl:flex-1 xl:basis-0">
              <div className="min-w-0 flex-1">
                <LocationSelect variant="ghost" value={place} onChange={setPlace} aria-label="Pick up" placeholder="Pick up location" />
              </div>
              <ArrowRight size={16} className="shrink-0 text-muted" />
              <div className="min-w-0 flex-1">
                <LocationSelect variant="ghost" onChange={() => {}} aria-label="Delivery" placeholder="Any destination" />
              </div>
              <Button variant="secondary" size="sm">
                <Search size={16} /> Search
              </Button>
            </div>
            <span aria-hidden className="hidden h-6 w-px bg-border xl:block" />
            <Button variant="ghost" size="sm">
              <SlidersHorizontal size={16} /> Filters
            </Button>
            <Button variant="ghost" size="sm">
              <ArrowDownWideNarrow size={16} /> Newest
            </Button>
          </div>
        </StickyToolbar>
      </Section>

      <Section title="Settings group">
        <div className="max-w-xl">
          <SettingsGroup title="Preferences">
            <SettingsRow icon={Globe} tone="blue" label="Language" value="Հայերեն" href="/preferences" />
            <SettingsRow icon={Bell} tone="amber" label="Email notifications" right={<Switch checked={notify} onCheckedChange={setNotify} aria-label="Email notifications" />} />
            <SettingsRow icon={Users} tone="violet" label="Team" href="/team" />
            <SettingsRow icon={KeyRound} tone="teal" label="Change password" href="/change-password" />
            <SettingsRow icon={LogOut} tone="red" label="Log out" isDestructive onClick={() => setConfirmOpen(true)} />
          </SettingsGroup>
        </div>
        <div className="max-w-xl">
          <SettingsGroup title="Loading, with a note" note="Pushes for listings and matches wait for 08:00 during quiet hours.">
            <SettingsRowSkeleton hasSwitch />
            <SettingsRowSkeleton hasSwitch />
            <SettingsRowSkeleton />
          </SettingsGroup>
        </div>
      </Section>

      <Section title="Loading, empty, error">
        <Row>
          <Spinner size="sm" />
          <Spinner />
          <Spinner size="lg" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="size-12 rounded-full" />
        </Row>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Surface>
            <EmptyState
              title="You haven't posted any loads yet"
              description="Post a load and carriers will see it on the board."
              action={
                <Button>
                  <Plus size={18} /> Post a load
                </Button>
              }
            />
          </Surface>
          <Surface>
            <ErrorState
              onRetry={() => {
                setRetrying(true);
                setTimeout(() => setRetrying(false), 1200);
              }}
              isRetrying={retrying}
            />
          </Surface>
          <Surface className="md:col-span-2">
            <NotFoundState title="This load is no longer available" description="The link may be broken, or it was removed." action={<Button>Go to the board</Button>} />
          </Surface>
        </div>
        <Row>
          <Button variant="danger-soft" onClick={() => setConfirmOpen(true)}>
            Open confirm dialog
          </Button>
          <Button variant="outline" onClick={() => setSheetOpen(true)}>
            <SlidersHorizontal size={18} /> Filters (sheet)
          </Button>
        </Row>
        <Dialog isOpen={sheetOpen} onOpenChange={setSheetOpen} size="lg" variant="sheet" title="Filters">
          <div className="flex flex-col gap-5">
            <Slider label="Radius" min={0} max={500} step={10} value={radius} onChange={setRadius} format={(v) => `${v} km`} />
            <Slider label="Price" min={0} max={10000} step={100} value={priceRange} onChange={setPriceRange} format={(v) => `$${v}`} />
            <p className="text-sm text-muted">
              Below 640px this opens as a bottom sheet with a grab handle; above it, as a centered dialog. Long content scrolls while DialogFooter stays pinned.
            </p>
            <DialogFooter>
              <Button variant="tertiary">Reset</Button>
              <Button onClick={() => setSheetOpen(false)}>Save</Button>
            </DialogFooter>
          </div>
        </Dialog>
        <ConfirmDialog
          isOpen={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Delete this load?"
          description="Carriers won't see it on the board anymore. This can't be undone."
          confirmLabel="Delete"
          isDestructive
          onConfirm={() => setConfirmOpen(false)}
        />
      </Section>
    </PageContainer>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section id={slug(title)} className="flex scroll-mt-16 flex-col gap-4 border-t border-border pt-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        {note && <p className="text-sm text-muted">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}
