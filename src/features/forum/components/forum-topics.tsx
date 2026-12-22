"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button, IconTile, Menu } from "@/components/ui";
import { cn } from "@/helpers/utils/cn";
import { FORUM_ALL_ICON, FORUM_ALL_TONE, FORUM_CATEGORIES, FORUM_CATEGORY_ICONS, FORUM_CATEGORY_TONES } from "../consts";

interface ForumTopicsProps {
  value: ForumCategory | null;
  onChange: (category: ForumCategory | null) => void;
}

// "All" then the seven topics by their short names, each with its own icon and
// colour. One row that scrolls sideways on phones; from lg a grid of 4 or 8
// (7 without "All": choosing the topic of a new post)
export function ForumTopicTiles({ value, onChange, hasAll = true }: ForumTopicsProps & { hasAll?: boolean }) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  // The chosen topic may sit past the edge of the row: bring it into view
  useEffect(() => {
    const row = ref.current;
    const chosen = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (row && chosen) row.scrollLeft += chosen.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - chosen.clientWidth) / 2;
  }, [value]);
  const tile = "w-30 shrink-0 lg:w-auto";
  return (
    <div className="@container">
      <div
        ref={ref}
        role="group"
        aria-label={t("forum.topics")}
        className={cn(
          "-mx-4 flex gap-2 overflow-x-auto px-4 py-0.5 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-2.5 lg:overflow-visible lg:p-0",
          hasAll ? "@5xl:grid-cols-8" : "@5xl:grid-cols-7",
        )}
      >
        {hasAll && (
          <IconTile icon={FORUM_ALL_ICON} tone={FORUM_ALL_TONE} label={t("forum.allShort")} isSelected={!value} onClick={() => value && onChange(null)} className={tile} />
        )}
        {FORUM_CATEGORIES.map((topic) => (
          <IconTile
            key={topic}
            icon={FORUM_CATEGORY_ICONS[topic]}
            tone={FORUM_CATEGORY_TONES[topic]}
            label={t(`forum.categoriesShort.${topic}`)}
            isSelected={topic === value}
            onClick={() => topic !== value && onChange(topic)}
            className={tile}
          />
        ))}
      </div>
    </div>
  );
}

// The same choice as one button, for the bar that appears on scroll
export function ForumTopicMenu({ value, onChange }: ForumTopicsProps) {
  const { t } = useTranslation();
  const Icon = value ? FORUM_CATEGORY_ICONS[value] : FORUM_ALL_ICON;
  return (
    <Menu
      label={t("forum.topics")}
      items={[null, ...FORUM_CATEGORIES].map((topic) => {
        const TopicIcon = topic ? FORUM_CATEGORY_ICONS[topic] : FORUM_ALL_ICON;
        return {
          key: topic ?? "all",
          label: topic ? t(`forum.categories.${topic}`) : t("forum.all"),
          icon: <TopicIcon size={16} aria-hidden />,
          end: topic === value ? <Check size={16} className="text-accent-strong" aria-hidden /> : undefined,
          onSelect: () => topic !== value && onChange(topic),
        };
      })}
      trigger={(props) => (
        <Button {...props} variant="outline" size="sm">
          <Icon size={16} className="text-accent-strong" aria-hidden />
          {value ? t(`forum.categoriesShort.${value}`) : t("forum.all")}
          <ChevronDown size={16} className="text-muted" aria-hidden />
        </Button>
      )}
    />
  );
}
