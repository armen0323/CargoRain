const DAY_MS = 86_400_000;
const startOfDay = (ms: number) => new Date(ms).setHours(0, 0, 0, 0);

// Calendar days from `now` to the date: 0 today, 1 tomorrow, -1 yesterday
export const daysFrom = (now: number, iso: string) => Math.round((startOfDay(new Date(iso).getTime()) - startOfDay(now)) / DAY_MS);

// A local calendar day as "YYYY-MM-DD", and back
export const toDayKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const fromDayKey = (key?: string) => {
  if (!key) return undefined;
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};
