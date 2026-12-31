import { placeNamed } from "@/product/desk";
import { Place, type PlaceRow } from "@/product/model";
import { api } from "@/server/api";
import { db } from "@/server/db";
import { Oops } from "@/server/errors";

export const PATCH = api(async ({ ws, params, body }) => {
  const old = ws.data.get<PlaceRow>("place", params.id!, "That counter"), g = await body(Place); placeNamed(ws, g.name, old.id);
  const place = ws.data.update<PlaceRow>("place", old.id, g); ws.record("place.changed", place.name, old, place);
  return { place };
}, { owner: true });
export const DELETE = api(({ ws, params }) => {
  const old = ws.data.get<PlaceRow>("place", params.id!, "That counter");
  if (db().prepare("select 1 from talk where workspace_id = ? and place_id = ?").get(ws.id, old.id)) throw new Oops(409, "This counter has conversations in the log, so it stays. You can rename it.");
  ws.data.remove("place", old.id); ws.record("place.deleted", old.name, old);
}, { owner: true });
