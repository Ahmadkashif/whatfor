import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { product } from "@config";
import { env } from "@/server/env";
import "./globals.css";

const big = localFont({ src: "../../brand/fonts/radio-canada-big.woff2", weight: "400 700", display: "optional", variable: "--big" });
const text = localFont({ src: "../../brand/fonts/radio-canada.woff2", weight: "300 700", display: "optional", variable: "--text" });
const description = "For money transfer counters, credit unions and small banks. Type the reason a sender gives. Whatfor shows if it follows a known scam, what to say, and keeps a record. It never scores the person.";
export const metadata: Metadata = { metadataBase: new URL(env.appUrl), title: { default: `${product.name}: check the reason before the money goes`, template: `%s | ${product.name}` }, description, openGraph: { siteName: product.name, type: "website", description, images: [{ url: "/share.png", width: 1200, height: 630, alt: "What's it for? A sender's reason with the words that match a known scam marked in yellow" }] }, twitter: { card: "summary_large_image" } };
export const viewport = { themeColor: "#ffd3dc" };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${big.variable} ${text.variable}`}><body>{children}</body></html>;
}
