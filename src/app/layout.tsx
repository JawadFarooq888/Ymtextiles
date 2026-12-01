import type { Metadata } from "next";
import { Mulish, Philosopher } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/lib/settings";
import { getSiteUrl } from "@/lib/site";

const philosopher = Philosopher({
  variable: "--font-philosopher",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const mulish = Mulish({
  variable: "--font-mulish",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: settings.seoTitle, template: `%s | ${settings.storeName}` },
    description: settings.seoDescription,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB" className={`${philosopher.variable} ${mulish.variable}`}>
      <body className="text-brand-body antialiased">{children}</body>
    </html>
  );
}
