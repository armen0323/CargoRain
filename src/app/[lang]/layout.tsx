import type { Metadata } from "next";
import { Inter, Saira, SN_Pro, Space_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import { ThemeScript } from "@/components/layout/theme-script";
import { Providers } from "@/components/providers";
import { isLocale, LOCALES } from "@/i18next/locale";
import "../globals.css";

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

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} data-theme="light" suppressHydrationWarning className={`${inter.variable} ${spaceGrotesk.variable} ${saira.variable} ${snPro.variable} h-full`}>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-full flex-col">
        <Providers locale={lang}>{children}</Providers>
      </body>
    </html>
  );
}
