import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/client/logo";
import { Menu } from "@/client/menu";
import "./site.css";

// The public address is only known when the server runs, so these pages are made on request.
export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <header className="site-head"><Link href="/" className="logo" aria-label="Whatfor, home"><Logo /></Link><Menu><nav aria-label="Main">{[["/how-it-works", "How it works"], ["/scripts", "Fifteen scripts"], ["/method", "How well it reads"], ["/pricing", "Pricing"], ["/sign-in", "Sign in"]].map(([h, t]) => <Link key={h} href={h!}>{t}</Link>)}</nav></Menu></header>
      <div id="main" className="site">{children}</div>
      <footer className="site-foot">
        <p>The page reads the reason. A person decides.</p>
        <nav aria-label="Footer">{[["/how-it-works", "How it works"], ["/scripts", "Fifteen scripts"], ["/method", "How well it reads"], ["/pricing", "Pricing"], ["/help", "Help"], ["/contact", "Contact"], ["/privacy", "Privacy"], ["/terms", "Terms"]].map(([h, t]) => <Link key={h} href={h!}>{t}</Link>)}</nav>
      </footer>
    </>
  );
}
