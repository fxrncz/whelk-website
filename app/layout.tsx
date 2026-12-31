import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Island } from "@/components/island";
import { site } from "@/lib/site";
import "./globals.css";

// For devices without San Francisco. Not preloaded, so Apple devices never download it.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });

const title = `${site.name}: what's playing, at the top of your screen`;
const description =
  "A small desktop app for macOS and Windows. It shows the song you're playing at the top edge of the screen, and opens into controls when you hover it.";

export const metadata: Metadata = {
  metadataBase: site.url ? new URL(site.url) : undefined,
  title,
  description,
  openGraph: { title, description, type: "website" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {/* Here and not in a page, so that the music goes on from one to the next. */}
        <Island />
        {children}
      </body>
    </html>
  );
}
