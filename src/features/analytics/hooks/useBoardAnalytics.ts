import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { analyticsService } from "@/services/analytics.service";

export const ANALYTICS_PERIODS = ["7", "30", "90"] as const;
export type AnalyticsPeriod = (typeof ANALYTICS_PERIODS)[number];

const toDay = (date: Date) => date.toISOString().slice(0, 10);

// The last `days` whole UTC days, today included (the API counts UTC days, both ends included)
const periodRange = (days: number) => {
  const to = new Date();
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - (days - 1));
  return { from: toDay(from), to: toDay(to) };
};

// Keyed by language too: the server names places in the request's language
export const useBoardAnalytics = (period: AnalyticsPeriod, memberId?: string, enabled = true) => {
  const { i18n } = useTranslation();
  const range = periodRange(Number(period));
  return useQuery<BoardAnalytics, ApiError>({
    queryKey: ["analytics", "board", range, memberId ?? "all", i18n.language],
    queryFn: () => analyticsService.getBoard({ ...range, memberId }),
    // Switching the period keeps the old numbers on screen until the new ones land
    placeholderData: keepPreviousData,
    enabled,
  });
};
