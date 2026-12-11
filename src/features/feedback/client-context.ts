import { APP_VERSION } from "@/connection/const";

// What `context` of POST /tickets can say about this browser, read from the user
// agent (never asked from the person). Best effort: unknown parts are left out.
const BROWSERS: [RegExp, string][] = [
  [/Edg\/(\d+)/, "Edge"],
  [/OPR\/(\d+)/, "Opera"],
  [/SamsungBrowser\/(\d+)/, "Samsung Internet"],
  [/Firefox\/(\d+)/, "Firefox"],
  [/CriOS\/(\d+)/, "Chrome"],
  [/Chrome\/(\d+)/, "Chrome"],
  [/Version\/(\d+(?:\.\d+)?).*Safari/, "Safari"],
];

const OPERATING_SYSTEMS: [RegExp, (match: RegExpMatchArray) => string][] = [
  [/Windows NT 10/, () => "Windows 10/11"],
  [/Windows NT ([\d.]+)/, (m) => `Windows NT ${m[1]}`],
  [/(?:iPhone|iPad|iPod).*OS (\d+)[._](\d+)/, (m) => `iOS ${m[1]}.${m[2]}`],
  [/Mac OS X (\d+)[._](\d+)/, (m) => `macOS ${m[1]}.${m[2]}`],
  [/Android ([\d.]+)/, (m) => `Android ${m[1]}`],
  [/CrOS/, () => "ChromeOS"],
  [/Linux/, () => "Linux"],
];

const truncate = (value: string | undefined, max: number) => (value ? value.slice(0, max) : undefined);

export const getFeedbackContext = (screen: string): NonNullable<FeedbackPayload["context"]> => {
  const userAgent = typeof navigator === "undefined" ? "" : navigator.userAgent;
  const browser = BROWSERS.map(([pattern, name]) => [userAgent.match(pattern), name] as const).find(([match]) => match);
  const os = OPERATING_SYSTEMS.map(([pattern, format]) => {
    const match = userAgent.match(pattern);
    return match ? format(match) : undefined;
  }).find(Boolean);
  const browserName = browser ? `${browser[1]} ${browser[0]?.[1]}` : undefined;

  return {
    platform: "web",
    appVersion: truncate(APP_VERSION, 30),
    osVersion: truncate(os, 50),
    device: truncate([browserName, os && `on ${os.split(" ")[0]}`].filter(Boolean).join(" ") || undefined, 100),
    screen: truncate(screen, 100),
  };
};
