import type { MetadataRoute } from "next";
import { env } from "@/server/env";
export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap { return ["", "/how-it-works", "/scripts", "/pricing", "/method", "/help", "/contact", "/privacy", "/terms"].map((p) => ({ url: env.appUrl + p })); }
