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
  Map,
  MoreHorizontal,
  Pencil,
  Plus,
  Package,
  Share2,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Snowflake,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  BoardPostCard,
  BoardPostCardSkeleton,
  BoardPostRow,
  BoardPostRowSkeleton,
  CargoStatusChip,
  CompanyList,
  CompanyRow,
  CompanyRowSkeleton,
  FavoriteToggle,
  FilterChip,
  FilterChips,
  CapacityCard,
  DestinationChips,
  TruckDrawing,
  LoadTile,
  BoardTile,
  MoreTile,
  ReviewRow,
  TruckTile,
  RoutePill,
  LoadCard,
  LocationSelect,
  RouteHeadline,
  PlacesMap,
  RouteMap,
  RouteSketch,
  LoadCardSkeleton,
  MemberStatusChip,
  ReviewCard,
  RoleChip,
  TruckCard,
  useLoadPost,
  useTruckPost,
} from "@/components/cargo";
import { Logo } from "@/components/layout/logo";
import { SaveBar, PageContainer, PageHeader, StickyToolbar } from "@/components/layout/app-shell";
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
  Card,
  CardIconHeader,
  CoverBand,
  IconBadge,
  StatStrip,
  StrengthMeter,
  ThemePreview,
  SettingsRow,
  SettingsRowSkeleton,
  Skeleton,
  Slider,
  StepProgress,
  Spinner,
  StatTile,
  BarRow,
  ChartLegend,
  BarChart,
  DonutChart,
  KpiTile,
  Sparkline,
  TrendChip,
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
  ToggleButton,
  ToneDot,
  FactGrid,
  FactTile,
  IconTile,
  TonePill,
  toneFromText,
  VoteControl,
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

const DEMO_PLACES = [
  { id: "yerevan", lat: 40.18, lng: 44.51, name: "Yerevan", count: 4 },
  { id: "gyumri", lat: 40.79, lng: 43.85, name: "Gyumri", count: 1 },
  { id: "goris", lat: 39.51, lng: 46.34, name: "Goris", count: 2 },
];

export function UiKitShowcase() {
  const [destination, setDestination] = useState(0);
  const [tab, setTab] = useState<"loads" | "trucks">("loads");
  const [pickDate, setPickDate] = useState<Date | undefined>();
  const [lineTab, setLineTab] = useState<"active" | "history">("active");
  const [notify, setNotify] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [themeTile, setThemeTile] = useState("Default");
  const [quickFilter, setQuickFilter] = useState<string>();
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
          <Button variant="ghost-accent">Ghost accent</Button>
          <Button variant="accent-soft">Accent soft</Button>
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
        <Row>
          <Chip variant="outline" color="inverse" size="filter" onClick={() => {}}>
            All
          </Chip>
          <Chip variant="outline" size="filter" onClick={() => {}}>
            <ToneDot tone="teal" />
            Routes and borders
          </Chip>
          <Chip variant="outline" size="filter" onClick={() => {}}>
            <ToneDot tone="orange" />
            Fraud prevention
          </Chip>
          <TonePill tone="teal">Routes and borders</TonePill>
          <TonePill tone="orange">Fraud prevention</TonePill>
          <TonePill tone="indigo">General</TonePill>
          <TonePill tone="teal" icon={Map}>
            Routes
          </TonePill>
          <TonePill tone="orange" icon={ShieldAlert}>
            Fraud
          </TonePill>
        </Row>
      </Section>

      <Section
        title="Icon tiles"
        note="One choice out of a few, each with its own icon and colour, on a tinted Surface (forum topics). The chosen one is framed in the accent; aria-pressed."
      >
        <Surface variant="tint" className="grid grid-cols-3 gap-2 sm:max-w-md">
          <IconTile icon={Map} tone="teal" label="Routes" isSelected onClick={() => {}} />
          <IconTile icon={Wallet} tone="green" label="Rates" isSelected={false} onClick={() => {}} />
          <IconTile icon={ShieldAlert} tone="orange" label="Fraud" isSelected={false} onClick={() => {}} />
        </Surface>
        <Surface variant="tint" className="grid grid-cols-2 gap-2">
          <IconTile icon={Map} tone="teal" label="With a count" count={12} isSelected onClick={() => {}} />
          <IconTile icon={Wallet} tone="green" label="Rates" count={3} isSelected={false} onClick={() => {}} />
        </Surface>
        <Surface variant="accent" className="flex flex-col gap-3">
          The page&apos;s main action on the accent (a load&apos;s price and Call)
          <Row>
            <Button variant="on-accent">on-accent</Button>
            <Button variant="on-accent-soft">on-accent-soft</Button>
          </Row>
        </Surface>
        <Surface variant="warning">A caution beside the content (safety tip on a load)</Surface>
      </Section>

      <Section
        title="Fact tiles"
        note="A post's facts as cards (load page): 1, 2 or 3 in a row by the block's width, larger in a wide one; short wording until the tiles are wide, a muted value when there is none."
      >
        <div>
          <FactGrid>
            <FactTile icon={Truck} tone="teal" label="Truck" value="Refrigerated" />
            <FactTile icon={Wallet} tone="green" label="Pick-up day" value="Today, 20 Dec" shortValue="20 Dec" />
            <FactTile icon={Boxes} tone="orange" label="Goods" value="Not specified" isEmpty />
          </FactGrid>
        </div>
      </Section>

      <Section title="Truck capacity" note="What a truck can still take (truck page), beside a drawing of its type. FactGrid isPairs keeps four facts two in a row next to it.">
        <CapacityCard weight={{ value: "12,000", unit: "kg", label: "Free weight" }} volume={{ value: "45", unit: "m³", label: "Free volume" }} truckType="Van" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {["Refrigerated", "Flatbed", "Tanker", "Dump"].map((type) => (
            <TruckDrawing key={type} type={type} />
          ))}
        </div>
      </Section>

      <Section
        title="Post tiles"
        note="A company's posts on its profile, two in a row. The dashed tile closes the grid: the rest of the posts, or the board. BoardTile ends the whole list in three columns: it fills what the last row has left."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <LoadTile cargo={sampleCargo} />
          <TruckTile truck={sampleTruck} />
          <LoadTile cargo={sampleCargoNoPrice} />
          <MoreTile kind="truck" href="#" title="3 more trucks" action="Show all" />
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <TruckTile truck={sampleTruck} />
          <BoardTile kind="truck" href="#" title="Didn't find the right truck?" description="Other companies have trucks on the board too." action="Open the board" count={1} />
          <BoardTile kind="load" href="#" title="Didn't find the right load?" description="Other companies have loads on the board too." action="Open the board" count={3} />
        </div>
      </Section>

      <Section title="Route headline" note="A load's route as the page's h1, on a tinted Surface: down in a narrow block, across in a wide one.">
        <Surface variant="tint" padding="lg">
          <RouteHeadline
            as="div"
            from={{ name: "Goris, AM", place: "Syunik Province, Armenia" }}
            to={{ name: "Rostov-on-Don, RU", place: "Rostov Oblast, Russia" }}
            distance="1,387 km"
            duration="about 18h 8m"
          />
        </Surface>
        <Surface variant="tint">
          <Chip variant="surface">White chip on a tint</Chip>
        </Surface>
        <Surface variant="tint">
          <DestinationChips
            label="Destinations"
            items={[
              { name: "Nizhny Novgorod, RU", distance: "2,338 km" },
              { name: "Moscow, RU", distance: "2,240 km" },
              { name: "Kazan, RU", distance: "2,290 km" },
            ]}
            value={destination}
            onChange={setDestination}
          />
        </Surface>
      </Section>

      <Section title="Filter chips" note="One choice out of a row (My Shipments, Favorites): a dot in a status's colour and a count are optional. Phones scroll it sideways.">
        <FilterChips
          label="Filter"
          items={[
            { label: "All", count: 6 },
            { value: "soon", label: "Picking up soon", color: "success", count: 3 },
            { value: "inactive", label: "No longer active", color: "default", count: 1 },
            { value: "reefer", label: "Reefer", tone: "blue", count: 2, hasDivider: true },
          ]}
          value={quickFilter}
          onChange={setQuickFilter}
        />
      </Section>

      <Section title="Route pill" note="A route inside a text item (a notification), with the Board's marks. Full width on phones, as wide as its names from sm up.">
        <RoutePill from="Krasnodar" to="Artashat" />
        <RoutePill from="Yerevan" to="Any direction" />
      </Section>

      <Section title="Avatars, rating, stats">
        <Row>
          <Avatar name="Narek Hakobyan" size="xs" />
          <Avatar name="Ararat Logistics" size="sm" />
          <Avatar name="Spo Holding" size="card" shape="square" tone="teal" />
          <Avatar name="Sevan Trans" />
          <Avatar name="Trans Atlas" size="band" shape="square" color="solid" />
          <Avatar name="Trans Atlas" size="hero" shape="square" color="solid" />
          <Avatar name="Trans Atlas" size="cover" shape="square" color="gradient" />
          <Avatar name="Kotayk Freight" size="lg" color="success" />
          <Avatar name="Disabled Member" size="lg" color="default" />
          <Avatar name="Combo Trans" size="2xs" tone={toneFromText("Combo Trans")} />
          <Avatar name="Combo Trans" size="xs" tone={toneFromText("Combo Trans")} />
          <Avatar name="Combo Trans" size="post" tone={toneFromText("Combo Trans")} />
          <Avatar name="Spo Holding" size="xs" tone={toneFromText("Spo Holding")} />
          <Avatar name="Dewalt" size="xs" tone={toneFromText("Dewalt")} />
          <RatingStars rating={4} size={18} />
        </Row>
        <div className="flex max-w-xl gap-3">
          <StatTile value={8} label="Active" tone="success" />
          <StatTile value={2} label="Invited" tone="warning" />
          <StatTile value={1} label="Disabled" tone="danger" />
        </div>
      </Section>

      <Section
        title="Charts"
        note="Analytics: KpiTile for the headline numbers (the main one on the accent, with a Sparkline); BarChart, one thin bar a day with the parts on hover; two series are two steps of the accent, with a legend; DonutChart for parts of a whole; BarRow for ranked lists; TrendChip for the change."
      >
        <div className="grid w-full grid-cols-2 gap-4 xl:grid-cols-4">
          <KpiTile
            isAccent
            icon={Package}
            tone="blue"
            label="Loads posted"
            value="24"
            aside={<Sparkline values={[1, 3, 2, 5, 4, 6, 3]} />}
            footer={<TrendChip change={4} text="+20% vs before" isGood onAccent />}
          />
          <KpiTile icon={Share2} tone="teal" label="Shared" value="7" footer={<TrendChip change={0} text="Same as before" isGood />} />
        </div>
        <div className="flex items-center gap-5">
          <DonutChart
            value="10"
            caption="Loads"
            parts={[
              { key: "board", value: 6, fill: "success" },
              { key: "frozen", value: 3, fill: "warning" },
              { key: "deleted", value: 1, fill: "danger" },
            ]}
          />
        </div>
        <div className="grid w-full gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <BarChart
              ticks={["1 Dec", "4 Dec", "7 Dec", "10 Dec"]}
              bars={[4, 7, 0, 9, 5, 2, 0, 3, 6, 8].map((value, i) => ({
                key: String(i),
                label: `${i + 1} Dec`,
                parts: [
                  { label: `${value} loads`, value, fill: "accent" },
                  { label: `${i % 3} trucks`, value: i % 3, fill: "accent-soft" },
                ],
              }))}
            />
            <ChartLegend
              items={[
                { label: "Loads", fill: "accent" },
                { label: "Trucks", fill: "accent-soft" },
              ]}
            />
          </div>
          <div className="flex flex-col gap-3">
            <BarRow label="Refrigerated" value="12" share="60%" ratio={1} />
            <BarRow label="Frozen" value="3" share="15%" ratio={0.25} fill="warning" dot />
            <Row>
              <TrendChip change={3} text="+25%" isGood />
              <TrendChip change={-2} text="-10%" isGood={false} />
              <TrendChip change={0} text="No change" isGood />
            </Row>
          </div>
        </div>
      </Section>

      <Section title="Toggle buttons" note="On/off actions with a count (forum like / dislike). Muted while off, soft tone while on; aria-pressed.">
        <ToggleDemo />
      </Section>

      <Section
        title="Vote control"
        note='Forum post score: one number between an up and a down arrow. The same arrow again takes the vote back; your own vote fills its arrow. Button variant="quiet" beside it.'
      >
        <VoteDemo />
      </Section>

      <Section title="Count badge" note="Unread notifications: on the bell, the sidebar link, and a dot on each unread item. Nothing shows for 0; above 99 it reads 99+.">
        <Row>
          <CountBadge count={3} label="3 unread" />
          <CountBadge count={42} />
          <CountBadge count={240} />
          <CountBadge count={0} />
          <CountBadge variant="dot" label="Unread" />
          <CountBadge count={3} tone="accent" />
          <CountBadge variant="dot" tone="accent" label="New" />
          <span className="rounded-2xl bg-accent-soft p-2">
            <CountBadge count={7} tone="surface" size="lg" />
          </span>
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
          <Tabs
            aria-label="Posts"
            variant="pills"
            value={tab}
            onValueChange={setTab}
            items={[
              { value: "loads", label: "Loads", count: 6 },
              { value: "trucks", label: "Trucks", count: 4 },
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

      <Section
        title="Hero page header"
        note={'variant="hero": the landing page of a section (the forum). Framed band with the accent glow, eyebrow, larger title, facts and actions.'}
      >
        <PageHeader
          variant="hero"
          eyebrow="CargoRain community"
          title="Forum"
          description="Talk freight with verified companies: lanes, rates, borders and paperwork."
          meta={<span>Verified companies only · 7 topics</span>}
          actions={<Button size="lg">New post</Button>}
        />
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
            {(p) => <LocationSelect {...p} allowPickOnMap value={place} onChange={setPlace} placeholder="City or address" />}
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
            <PlacesMap places={DEMO_PLACES} onSelect={() => {}} gestures="cooperative" aria-label="Loads on the map" className="aspect-[16/7]" />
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
          <Surface>
            <ReviewRow review={sampleReview} />
          </Surface>
          <Surface>
            <ReviewRow review={sampleReview} isDetailed />
          </Surface>
          <LoadCardSkeleton />
        </div>
      </Section>

      <Section
        title="Board posts"
        note="The Board's loads and free trucks: a calendar leaf, the route as one line, the truck type in its colour, the company and the price with its $/km. BoardPostRow from xl up, BoardPostCard below; useLoadPost / useTruckPost turn an API item into the post they take."
      >
        <div className="flex flex-col gap-6">
          <BoardPostDemo layout="row" />
          <div className="grid gap-3 md:grid-cols-2">
            <BoardPostDemo layout="card" />
          </div>
        </div>
      </Section>

      <Section
        title="Board search"
        note='Surface variant="tint" under white fields: Button variant="surface", DatePicker and LocationSelect variant="ghost" inside a plain Surface.'
      >
        <Surface variant="tint" className="flex flex-col gap-3">
          <Button variant="surface" size="sm" className="self-end">
            <SlidersHorizontal size={16} /> Filters
          </Button>
          <Surface padding="none" className="flex flex-col items-stretch sm:flex-row sm:items-center gap-1 p-1">
            <LocationSelect variant="ghost" value={place} onChange={setPlace} aria-label="From" placeholder="City or country" />
            <DatePicker variant="ghost" value={pickDate} onChange={setPickDate} isClearable aria-label="Pick-up day" />
          </Surface>
        </Surface>
      </Section>

      <Section
        title="Sticky toolbar"
        note='Controls on one surface, pinned while the list scrolls. RevealToolbar is its one-line sibling: it appears only once a taller block (the Board&apos;s search) has scrolled away (under the mobile app header below lg). The band around it has the page background, so rows slide under it without edges; the surface lifts with a shadow once stuck. Fields inside use variant="ghost".'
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

      <Section
        title="Account head and plan"
        note="CoverBand over a company's head card, StatStrip along its foot; Surface premium (with IconBadge gold and Button on-premium), warm and danger; RadioGroup preview with ThemePreview; Tabs soft; BarChart isCompact in a tile."
      >
        <Card padding="none" className="overflow-hidden">
          <CoverBand />
          <StatStrip
            items={[
              { key: "loads", icon: Package, tone: "blue", label: "Active loads", value: 4, href: "/ui-kit" },
              { key: "trucks", icon: Truck, tone: "violet", label: "Active trucks", value: 2 },
              { key: "shared", icon: Share2, tone: "teal", label: "Shared", value: 7, isLoading: true },
            ]}
          />
        </Card>
        <div className="grid gap-4 md:grid-cols-3">
          <Card variant="premium" padding="lg" className="flex flex-col gap-3">
            <Row>
              <IconBadge icon={Package} tone="gold" size="lg" />
              <span className="text-xl font-bold">Upgrade to Pro</span>
            </Row>
            <Button variant="on-premium" size="sm" fullWidth>
              See the plans
            </Button>
          </Card>
          <Card variant="warm" padding="lg">
            3 unread notifications
          </Card>
          <Card variant="danger" padding="lg">
            Delete account
          </Card>
        </div>
        <Card padding="lg" className="flex flex-col gap-5">
          <CardIconHeader icon={Package} tone="blue" title="Address and description" hint="CardIconHeader: a form section's head (Account info)" />
          <TextField label="City">{(p) => <Input {...p} variant="soft" defaultValue="Artashat" />}</TextField>
          <CoverBand motif="shield" className="rounded-2xl" />
          <StrengthMeter value={3} max={5} level="medium" label="Password strength" levelLabel="Medium" />
          <SaveBar message="SaveBar: you have unsaved changes">
            <Button variant="ghost" size="sm">
              Cancel
            </Button>
            <Button size="sm">Save</Button>
          </SaveBar>
        </Card>
        <Tabs
          variant="soft"
          size="sm"
          aria-label="Mode"
          value={notify ? "light" : "dark"}
          onValueChange={(value) => setNotify(value === "light")}
          items={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
        />
        <RadioGroup
          aria-label="Theme preview"
          layout="preview"
          className="grid-cols-2 sm:grid-cols-2 md:grid-cols-4"
          value={themeTile}
          onChange={setThemeTile}
          options={["Default", "Lavender", "Mint", "Sky"].map((label) => ({ value: label, label, icon: <ThemePreview swatch="var(--accent)" /> }))}
        />
        <Card padding="lg" className="flex max-w-md flex-col">
          <BarChart
            isCompact
            ticks={["1 Dec", "7 Dec"]}
            bars={[1, 0, 2, 1, 0, 3, 1].map((value, i) => ({ key: String(i), label: `${i + 1} Dec`, parts: [{ label: `${value} loads`, value, fill: "accent" }] }))}
          />
        </Card>
      </Section>

      <Section title="Settings group">
        <div className="max-w-xl">
          <SettingsGroup title="Preferences">
            <SettingsRow icon={Globe} tone="blue" label="Language" value="Հայերեն" href="/account" />
            <SettingsRow icon={Bell} tone="amber" label="Email notifications" right={<Switch checked={notify} onCheckedChange={setNotify} aria-label="Email notifications" />} />
            <SettingsRow icon={Users} tone="violet" label="Team" href="/team" />
            <SettingsRow icon={KeyRound} tone="teal" label="Change password" href="/change-password" />
            <SettingsRow icon={LogOut} tone="red" label="Log out" isDestructive onClick={() => setConfirmOpen(true)} />
          </SettingsGroup>
        </div>
        <div className="max-w-xl">
          <SettingsGroup isSection title="A page section, rows with a description">
            <SettingsRow icon={Users} tone="green" label="Account info" description="Name, phone, company details" href="/account-info" />
            <SettingsRow icon={Globe} tone="teal" label="Language" description="Language of the site" value="Հայերեն" href="/account" />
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

function VoteDemo() {
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const toggle = (value: "up" | "down") => setVote((current) => (current === value ? null : value));
  const score = 3 + (vote === "up" ? 1 : vote === "down" ? -1 : 0);
  return (
    <Row>
      <VoteControl score={score} vote={vote} onVote={toggle} upLabel="Upvote" downLabel="Downvote" scoreLabel="Score" />
      <VoteControl score={4} vote="up" onVote={() => {}} upLabel="Upvote" downLabel="Downvote" scoreLabel="Score" />
      <VoteControl score={-1} vote="down" onVote={() => {}} upLabel="Upvote" downLabel="Downvote" scoreLabel="Score" />
      <Button variant="quiet" size="sm">
        3 replies
      </Button>
    </Row>
  );
}

// Like / dislike, as on a forum post: the same one again takes the vote back
function ToggleDemo() {
  const [vote, setVote] = useState<"up" | "down" | null>("up");
  const toggle = (value: "up" | "down") => setVote((current) => (current === value ? null : value));
  return (
    <Row>
      <ToggleButton isPressed={vote === "up"} label="Like" icon={<ThumbsUp size={16} aria-hidden />} count={vote === "up" ? 7 : 6} onClick={() => toggle("up")} />
      <ToggleButton
        isPressed={vote === "down"}
        tone="danger"
        label="Dislike"
        icon={<ThumbsDown size={16} aria-hidden />}
        count={vote === "down" ? 1 : 0}
        onClick={() => toggle("down")}
      />
      <ToggleButton isPressed={false} label="Disabled" icon={<ThumbsUp size={16} aria-hidden />} count={3} disabled />
    </Row>
  );
}

function BoardPostDemo({ layout }: { layout: "row" | "card" }) {
  const [isFavorite, setIsFavorite] = useState(true);
  const posts = [useLoadPost(sampleCargo), useLoadPost(sampleCargoNoPrice), useTruckPost(sampleTruck)];
  const Post = layout === "row" ? BoardPostRow : BoardPostCard;
  return (
    <div className={layout === "row" ? "flex flex-col gap-2.5 overflow-x-auto *:min-w-240" : "contents"}>
      {posts.map((post, i) => (
        <Post
          key={i}
          post={post}
          trailing={
            <FavoriteToggle isFavorite={i === 0 && isFavorite} onToggle={() => setIsFavorite((v) => !v)} addLabel="Save to favorites" removeLabel="Remove from favorites" />
          }
        />
      ))}
      {/* A saved post that left the board (Favorites) */}
      <Post
        post={posts[0]}
        note="Saved 9 days ago"
        inactiveStatus={<CargoStatusChip status="covered" />}
        trailing={<FavoriteToggle isFavorite isMuted onToggle={() => {}} addLabel="Save to favorites" removeLabel="Remove from favorites" />}
      />
      {/* An own post (My Shipments): status instead of the company */}
      <Post
        post={posts[0]}
        status={<CargoStatusChip status="active" />}
        trailing={
          <Button size="xs" variant="danger-soft" isIconOnly aria-label="Delete">
            <Trash2 size={16} />
          </Button>
        }
      />
      {layout === "row" ? <BoardPostRowSkeleton /> : <BoardPostCardSkeleton />}
    </div>
  );
}
