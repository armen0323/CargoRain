const DAY_MS = 86_400_000;
const startOfDay = (ms: number) => new Date(ms).setHours(0, 0, 0, 0);

// Calendar days from `now` to the date: 0 today, 1 tomorrow, -1 yesterday
export const daysFrom = (now: number, iso: string) => Math.round((startOfDay(new Date(iso).getTime()) - startOfDay(now)) / DAY_MS);
