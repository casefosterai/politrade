import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CasefosterBadge from "@/components/CasefosterBadge";
import { getReturnsData, getSearchablePoliticians } from "@/lib/data";

export const metadata: Metadata = {
  title: "Politrade — track profitable politician trades",
  description:
    "Leaderboard ranking U.S. politicians by the realized return of their disclosed stock trades — measured from the date trades become public.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Politrade",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0c",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Two parallel fetches; the underlying returns.json is cached so this is cheap.
  const [data, searchable] = await Promise.all([
    getReturnsData(),
    getSearchablePoliticians(),
  ]);

  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body className="min-h-screen flex flex-col">
        <Header politicians={searchable} />
        <main className="flex-1">{children}</main>
        <Footer data={data} />
        <CasefosterBadge slug="politrade" />
      </body>
    </html>
  );
}
