import type { Metadata } from "next";
import { Inter, Saira, SN_Pro, Space_Grotesk } from "next/font/google";
import { Providers } from "@/components/providers";
import { themeInitScript } from "@/contexts/app-theme-context";
import "./globals.css";

// The mobile app loads these four families; each theme picks one via --app-font
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "cyrillic"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });
const saira = Saira({ variable: "--font-saira", subsets: ["latin"] });
const snPro = SN_Pro({ variable: "--font-sn-pro", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "CargoRain",
    template: "%s · CargoRain",
  },
  description: "One board. Every load, every lane.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${saira.variable} ${snPro.variable} h-full`}
    >
      <head>
        {/* text/plain on the client: React warns about <script> rendered on the client,
            and the script only needs to run once on the server-rendered page */}
        <script
          type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
