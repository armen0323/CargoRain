import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button";

// Mobile: src/app/index.tsx (welcome slides → redirect to the Board when signed in).
// For now: an index of every ported route, grouped like load-board's route groups.
const GROUPS: { group: string; routes: string[] }[] = [
  { group: "(public)", routes: ["/onboarding", "/preferences"] },
  {
    group: "(auth)",
    routes: [
      "/login",
      "/signup",
      "/activate-account",
      "/forgot-password",
      "/verify-otp",
      "/email-verification",
      "/create-new-password",
      "/change-password",
    ],
  },
  { group: "(tabs)", routes: ["/board", "/my-shipments", "/account", "/more"] },
  {
    group: "(activity)",
    routes: [
      "/favorites",
      "/favorite-companies",
      "/map",
      "/search-company",
      "/blocked-companies",
      "/notifications",
    ],
  },
  { group: "(company)", routes: ["/company/demo", "/company/loads", "/company/reviews"] },
  {
    group: "(freight)",
    routes: [
      "/freight/demo",
      "/freight/add-freight",
      "/freight/edit-freight",
      "/freight/pick-location",
      "/truck/add-truck",
    ],
  },
  {
    group: "(profile)",
    routes: ["/account-info", "/team", "/team/invite", "/team/demo", "/legal/terms"],
  },
  { group: "(subscription)", routes: ["/paywall", "/subscription-status"] },
  { group: "(modal)", routes: ["/filters"] },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12">
      <header className="flex flex-col gap-2">
        <Logo className="[&_span]:text-3xl" />
        <p className="text-muted">One board. Every load, every lane.</p>
        <div className="mt-2 flex gap-2">
          <ButtonLink href="/board">Open the board</ButtonLink>
          <ButtonLink href="/ui-kit" variant="secondary">
            UI Kit
          </ButtonLink>
        </div>
      </header>
      <div className="grid gap-6 sm:grid-cols-2">
        {GROUPS.map(({ group, routes }) => (
          <section key={group} className="rounded-3xl bg-surface p-4 shadow-surface">
            <h2 className="mb-2 font-mono text-sm text-muted">{group}</h2>
            <ul className="flex flex-col gap-1">
              {routes.map((route) => (
                <li key={route}>
                  <Link href={route} className="text-link hover:underline">
                    {route}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
