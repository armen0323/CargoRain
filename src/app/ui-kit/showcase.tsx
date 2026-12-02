"use client";

import { Bell, Globe, Heart, KeyRound, LogOut, Pencil, Plus, SlidersHorizontal, Trash2, Users } from "lucide-react";
import { useState, type ReactNode } from "react";
import { CargoStatusChip, FilterChip, LoadCard, LoadCardSkeleton, MemberStatusChip, ReviewCard, RoleChip, TruckCard } from "@/components/cargo";
import { Logo } from "@/components/layout/logo";
import { PageContainer, PageHeader } from "@/components/layout/app-shell";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";
import {
  Alert,
  Avatar,
  Button,
  Checkbox,
  Chip,
  ConfirmDialog,
  EmptyState,
  Input,
  RatingStars,
  Select,
  SettingsGroup,
  SettingsRow,
  Separator,
  Skeleton,
  Spinner,
  StatTile,
  Surface,
  Switch,
  Tabs,
  TextArea,
  TextField,
} from "@/components/ui";
import { CARGO_STATUS_COLOR } from "@/components/cargo/status-chip";
import { sampleCargo, sampleCargoNoPrice, sampleReview, sampleTruck } from "./sample-data";

const COLOR_GROUPS: { title: string; tokens: string[] }[] = [
  { title: "Base", tokens: ["background", "foreground", "muted", "border", "separator", "focus"] },
  { title: "Surfaces", tokens: ["surface", "surface-secondary", "surface-tertiary", "overlay", "field-background", "segment"] },
  { title: "Accent", tokens: ["accent", "accent-hover", "accent-soft", "accent-soft-foreground", "brand"] },
  { title: "Default", tokens: ["default", "default-hover", "default-soft", "default-foreground"] },
  { title: "Status", tokens: ["success", "success-soft", "warning", "warning-soft", "danger", "danger-soft"] },
];

const RADII = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "field"];

export function UiKitShowcase() {
  const [tab, setTab] = useState<"loads" | "trucks">("loads");
  const [lineTab, setLineTab] = useState<"active" | "history">("active");
  const [notify, setNotify] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string | null>("f1");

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

      <Section title="Colors" note="CSS variables (--name) exposed to Tailwind as bg-{name}, text-{name}, border-{name}. Values come from the active theme.">
        <div className="grid gap-6 md:grid-cols-2">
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

      <Section title="Buttons" note="Pill-shaped, sm 40 / md 48 / lg 56px. Hover + focus ring on web.">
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

      <Section title="Alerts">
        <div className="grid gap-3 md:grid-cols-2">
          <Alert status="warning" title="Account pending approval" description="An admin is reviewing your company. You can browse the board meanwhile." />
          <Alert status="success" title="Load posted" description="Carriers can see it on the board now." />
          <Alert status="danger" title="Couldn't save" description="Check your connection and try again." action={<Button size="sm" variant="ghost">Retry</Button>} />
          <Alert status="accent" title="New version available" />
        </div>
      </Section>

      <Section title="Form fields" note="Field radius = radius × 1.75, no border, field shadow. Focus ring on web.">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField label="Business email" isRequired description="We send the verification code here.">
            {(p) => <Input {...p} type="email" placeholder="you@company.com" />}
          </TextField>
          <TextField label="Weight (kg)" error="Weight is required">
            {(p) => <Input {...p} inputMode="numeric" placeholder="20000" />}
          </TextField>
          <TextField label="Truck type">
            {(p) => (
              <Select {...p} defaultValue="Refrigerated">
                <option>Refrigerated</option>
                <option>Van</option>
                <option>Box Truck</option>
              </Select>
            )}
          </TextField>
          <TextField label="Search" >
            {(p) => <Input {...p} variant="secondary" placeholder="Company name or docket" />}
          </TextField>
          <TextField label="Comment" className="md:col-span-2">
            {(p) => <TextArea {...p} placeholder="Loading dock instructions, stackability…" />}
          </TextField>
        </div>
        <Row>
          <Checkbox label="I accept the terms" defaultChecked />
          <Checkbox label="Disabled" disabled />
          <Switch checked={notify} onCheckedChange={setNotify} label="Email notifications" />
        </Row>
      </Section>

      <Section title="Tabs">
        <Row>
          <Tabs aria-label="Board" value={tab} onValueChange={setTab} items={[{ value: "loads", label: "Loads" }, { value: "trucks", label: "Trucks" }]} />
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

      <Section title="Freight cards" note="Same layout as mobile; on desktop the board lays them out in a responsive grid. Whole card links to the load.">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <LoadCard cargo={sampleCargo} showCompanyName trailing={<Button size="sm" variant="ghost" isIconOnly aria-label="Favorite"><Heart size={18} /></Button>} />
          <LoadCard
            cargo={sampleCargoNoPrice}
            footer={
              <>
                <Separator />
                <div className="flex items-center justify-between">
                  <CargoStatusChip status="in transit" />
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" isIconOnly aria-label="Edit"><Pencil size={16} /></Button>
                    <Button size="sm" variant="danger-soft" isIconOnly aria-label="Delete" onClick={() => setConfirmOpen(true)}><Trash2 size={16} /></Button>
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
      </Section>

      <Section title="Loading, empty, dialog">
        <Row>
          <Spinner size="sm" />
          <Spinner />
          <Spinner size="lg" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="size-12 rounded-full" />
        </Row>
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
        <Row>
          <Button variant="danger-soft" onClick={() => setConfirmOpen(true)}>
            Open confirm dialog
          </Button>
          <Button variant="outline">
            <SlidersHorizontal size={18} /> Filters
          </Button>
        </Row>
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
    <section className="flex flex-col gap-4 border-t border-border pt-6">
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
