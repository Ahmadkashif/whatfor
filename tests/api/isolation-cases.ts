import { pdf, type Person, upload } from "./helpers";

export const place = (name: string) => ({ name });
export const bail = "My grandson is in jail after a car accident and his lawyer needs the bail today.";
export const talkIn = (at: string, more: object = {}) => ({ story: bail, who: "remote", checked: "no", pressed: [], like: null, place: at, by: "SECRET-A", ref: "R-1", amount: 450000, ...more });
/** A counter, and one conversation at it. */
export async function ready(p: Person, more: object = {}) {
  const all = (await p.ok("GET", "/api/places")).places as { id: string }[], at = all[0]?.id ?? (await p.ok("POST", "/api/places", place("SECRET-A counter"))).place.id;
  return (await p.ok("POST", "/api/talks", talkIn(at, more))).talk as { id: string; no: number; place_id: string; advice: string; script: string | null; story: string; seen: string; outcome: string | null };
}

/**
 * One line for each address with an id in it. `make` creates the thing as its owner and returns its address.
 * The isolation test tries every method on it from another workspace. A route that is missing here fails the test.
 */
export const cases: Record<string, { make: (p: Person) => Promise<string>; change?: unknown }> = {
  "/api/files/[id]": { make: async (p) => `/api/files/${(await p.ok("POST", "/api/files", upload("secret.pdf", pdf))).file.id}` },
  "/api/places/[id]": { make: async (p) => `/api/places/${(await p.ok("POST", "/api/places", place("SECRET-A two"))).place.id}`, change: { name: "stolen" } },
  "/api/talks/[id]": { make: async (p) => `/api/talks/${(await ready(p)).id}`, change: talkIn("x", { by: "stolen" }) },
  "/api/talks/[id]/outcome": { make: async (p) => { const at = `/api/talks/${(await ready(p)).id}/outcome`; await p.ok("PUT", at, { outcome: "left", by: "SECRET-A", note: "" }); return at; }, change: { outcome: "refused", by: "stolen", note: "" } },
};

/** Routes that do not need a workspace. Everything else must answer 401 to a stranger. */
export const open = ["/api/auth/[...all]", "/api/health", "/api/sample", "/api/billing/webhook", "/api/shared/[token]", "/api/contact"];
