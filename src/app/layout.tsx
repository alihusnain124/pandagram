import type { Metadata } from "next";
import { Caprasimo, Caveat, Figtree } from "next/font/google";
import { BRAND } from "@/lib/brand";
import { StoreProvider } from "@/store/provider";
import "./globals.css";

const fontSans = Figtree({ variable: "--font-sans", subsets: ["latin"] });
const fontDisplay = Caprasimo({ variable: "--face-display", subsets: ["latin"], weight: "400" });
const fontHand = Caveat({ variable: "--face-hand", subsets: ["latin"] });

// Link previews in WhatsApp and friends need absolute URLs.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${BRAND}: send someone a wish they can play with`,
  description:
    "Make a New Year surprise with your words, pictures and little games, and send it as a link.",
  applicationName: BRAND,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fontSans.variable} ${fontDisplay.variable} ${fontHand.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
