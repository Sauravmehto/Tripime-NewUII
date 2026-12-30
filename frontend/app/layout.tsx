import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { GoogleTagManager } from "@/components/analytics/google-tag-manager";
import { WhatsAppClickTracker } from "@/components/analytics/whatsapp-click-tracker";
import { LaunchLoader } from "@/components/brand/launch-loader";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Tripime",
    template: "%s | Tripime",
  },
  description:
    "Book curated holiday packages with Tripime — a premium travel platform with real experts on call.",
  metadataBase: new URL("https://tripime.com"),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      ...[32, 48, 192, 512].map((size) => ({
        url: `/brand/favicon/favicon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
      })),
    ],
    shortcut: "/favicon.ico",
    apple: { url: "/brand/favicon/favicon-180.png", sizes: "180x180", type: "image/png" },
  },
};

export const viewport: Viewport = {
  themeColor: "#101010",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`} data-scroll-behavior="smooth">
      {/* Browser extensions (e.g. Grammarly) add attributes to <body> before React loads. */}
      <body suppressHydrationWarning className="min-h-full flex flex-col bg-canvas text-ink antialiased">
        <LaunchLoader />
        <GoogleTagManager />
        <WhatsAppClickTracker />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
