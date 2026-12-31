import { sayDay } from "@/engine/days";
import { SCRIPTS } from "@/engine/scripts";
import { getHouse, now } from "@/product/desk";
import { sheet } from "@/product/sheet";
import { api, download } from "@/server/api";

/** The page to hand over. It depends on the script and the language only, never on one sender. */
export const GET = api(async ({ ws, req }) => {
  const q = new URL(req.url).searchParams, lang = q.get("lang") === "es" ? "es" : "en", id = SCRIPTS.find((s) => s.id === q.get("script"))?.id ?? null;
  return download(await sheet(ws.name, { id, lang, phone: getHouse(ws).phone, day: lang === "en" ? sayDay(now(ws)) : now(ws), sample: ws.sample }) as Uint8Array<ArrayBuffer>, `${lang === "en" ? "Before you send money" : "Antes de enviar dinero"}.pdf`, "application/pdf");
}, { always: true });
