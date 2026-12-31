import { forget } from "./desk.ts";

const kept = globalThis as typeof globalThis & { __forgetting?: NodeJS.Timeout };
const once = () => { try { forget(); } catch (e) { console.error("Erasing old reasons failed. It will be tried again.", e); } };
/** Erases overdue reasons now and then every hour, also when nobody uses the site. It starts once and never keeps the server from stopping. */
export function keepForgetting(every = 3_600_000) {
  if (kept.__forgetting) return kept.__forgetting;
  once(); kept.__forgetting = setInterval(once, every); kept.__forgetting.unref();
  return kept.__forgetting;
}
