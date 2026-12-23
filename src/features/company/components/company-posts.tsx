"use client";

import { useSearchParams } from "next/navigation";
import { useTranslation } from "react-i18next";
import { LoadTile, MoreTile, TruckTile } from "@/components/cargo";
import { Tabs } from "@/components/ui";
import { cn } from "@/helpers/utils/cn";
import { usePathname, useRouter } from "@/i18next/navigation";

// The API sends the 3 newest of each
const PREVIEW_COUNT = 3;

type Kind = "load" | "truck";

const KINDS: Kind[] = ["load", "truck"];
const VIEWS: Record<Kind, string> = { load: "loads", truck: "trucks" };

const BOARD_HREF: Record<Kind, string> = { load: "/board", truck: "/board?view=carrier" };

// Two in a row, and never a hole: the last cell is the rest of the posts, or the way to the board
function PostGrid({ kind, count, companyId, profile }: { kind: Kind; count: number; companyId: string; profile: CompanyProfile }) {
  const { t } = useTranslation();
  const isLoad = kind === "load";
  const items = (isLoad ? profile.activeLoads : profile.activeTrucks)?.slice(0, PREVIEW_COUNT) ?? [];
  const hidden = Math.max(0, count - items.length);
  const isOdd = items.length % 2 === 1;
  return (
    <div className="grid grid-cols-1 gap-3 @xl:auto-rows-fr @xl:grid-cols-2 tall:gap-4">
      {isLoad
        ? profile.activeLoads?.slice(0, PREVIEW_COUNT).map((load) => <LoadTile key={load.id} cargo={load} />)
        : profile.activeTrucks?.slice(0, PREVIEW_COUNT).map((truck) => <TruckTile key={truck.id} truck={truck} />)}
      {hidden > 0 ? (
        <MoreTile
          kind={kind}
          href={`/company/${isLoad ? "loads" : "trucks"}?id=${encodeURIComponent(companyId)}`}
          title={t(isLoad ? "web.companyPage.moreLoads" : "web.companyPage.moreTrucks", { count: hidden })}
          action={t("company.showAll")}
          className={isOdd ? undefined : "col-span-full"}
        />
      ) : (
        (isOdd || !items.length) && (
          <MoreTile
            kind={kind}
            href={BOARD_HREF[kind]}
            title={t(!items.length ? (isLoad ? "company.noActiveLoads" : "company.noActiveTrucks") : isLoad ? "web.companyPage.boardLoads" : "web.companyPage.boardTrucks")}
            action={t("web.companyPage.openBoard")}
            className={items.length ? undefined : "col-span-full"}
          />
        )
      )}
    </div>
  );
}

// What the company has on the board now. A carrier posts no loads and a customer no trucks (the API
// leaves them out); a company that does both gets tabs, kept in the URL (?view=) so Back from a post returns to its tab
export function CompanyPosts({ profile, companyId, className }: { profile: CompanyProfile; companyId: string; className?: string }) {
  const { t } = useTranslation();
  const { activeLoads, activeTrucks } = profile;
  const counts: Record<Kind, number> = { load: profile.activeLoadsCount ?? activeLoads?.length ?? 0, truck: profile.activeTrucksCount ?? activeTrucks?.length ?? 0 };
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const view = params.get("view");
  const picked = KINDS.find((kind) => VIEWS[kind] === view);
  const setPicked = (next: Kind) => {
    const query = new URLSearchParams(params);
    query.set("view", VIEWS[next]);
    router.replace(`${path}?${query}`, { scroll: false });
  };
  if (!activeLoads && !activeTrucks) return null;
  const hasBoth = !!activeLoads && !!activeTrucks;
  // Opens on the kind that has something
  const kind = hasBoth ? (picked ?? (counts.load || !counts.truck ? "load" : "truck")) : activeLoads ? "load" : "truck";
  return (
    <section className={cn("@container flex min-w-0 flex-col gap-3", className)}>
      {hasBoth ? (
        <>
          <h2 className="sr-only">{t("web.companyPage.posts")}</h2>
          <Tabs
            variant="pills"
            aria-label={t("web.companyPage.posts")}
            value={kind}
            onValueChange={setPicked}
            items={[
              { value: "load", label: t("web.companyPage.loads"), count: counts.load },
              { value: "truck", label: t("web.companyPage.trucks"), count: counts.truck },
            ]}
          />
        </>
      ) : (
        <h2 className="text-lg font-semibold text-foreground">
          {t(kind === "load" ? "company.activeLoads" : "company.activeTrucks")} {counts[kind] > 0 && <span className="font-normal text-muted tabular-nums">{counts[kind]}</span>}
        </h2>
      )}
      <PostGrid kind={kind} count={counts[kind]} companyId={companyId} profile={profile} />
    </section>
  );
}
