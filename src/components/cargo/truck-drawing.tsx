import { cn } from "@/helpers/utils/cn";

const BODY = "fill-accent-soft stroke-accent";

function Wheel({ x }: { x: number }) {
  return (
    <>
      <circle cx={x} cy="112" r="13" className="fill-foreground" />
      <circle cx={x} cy="112" r="5" className="fill-surface" />
    </>
  );
}

// The part behind the cab, by the API's truck type; a closed box for the others
function Body({ type }: { type: string }) {
  switch (type.toLowerCase()) {
    case "flatbed":
      return <path d="M14 94V70M216 94V70M14 94h202" className="stroke-accent" strokeWidth="4" strokeLinecap="round" />;
    case "tanker":
      return (
        <>
          <rect x="12" y="28" width="206" height="68" rx="34" className={BODY} strokeWidth="3" />
          <path d="M80 30v64M150 30v64" className="stroke-accent/30" strokeWidth="2" />
          <path d="M100 26v-8h30v8" className="stroke-accent" strokeWidth="3" strokeLinejoin="round" />
        </>
      );
    case "dump":
      return (
        <>
          <path d="M12 34h206l-10 62H34z" className={BODY} strokeWidth="3" strokeLinejoin="round" />
          <path d="M68 36l8 58M115 36v58M162 36l-6 58" className="stroke-accent/30" strokeWidth="2" />
        </>
      );
    default:
      return (
        <>
          <rect x="12" y="12" width="206" height="84" rx="10" className={BODY} strokeWidth="3" />
          <path d="M40 24v70M68 24v70M96 24v70M124 24v70M152 24v70M180 24v70M208 24v70" className="stroke-accent/30" strokeWidth="2" />
          <path d="M12 22h206" className="stroke-accent" strokeWidth="3" />
          {type.toLowerCase() === "refrigerated" && <rect x="221" y="14" width="14" height="22" rx="4" className="fill-accent" />}
        </>
      );
  }
}

// A truck from the side, its body by type, in the theme's accent. A decoration: the type is written beside it
export function TruckDrawing({ type, className }: { type: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 300 128" fill="none" className={cn("block h-auto w-full", className)}>
      <path d="M6 126h288" className="stroke-border" strokeWidth="2" strokeLinecap="round" />
      <Body type={type} />
      <path d="M14 101h216" className="stroke-foreground" strokeWidth="6" strokeLinecap="round" />
      <path d="M228 104V50a8 8 0 0 1 8-8h24a12 12 0 0 1 11 7l13 28a10 10 0 0 1 1 5v17a5 5 0 0 1-5 5z" className="fill-accent" />
      <path d="M244 54h14a5 5 0 0 1 4.500 3l8 17a2 2 0 0 1-2 3h-24.500a3 3 0 0 1-3-3V57a3 3 0 0 1 3-3z" className="fill-surface" />
      <Wheel x={50} />
      <Wheel x={84} />
      <Wheel x={118} />
      <Wheel x={254} />
    </svg>
  );
}
