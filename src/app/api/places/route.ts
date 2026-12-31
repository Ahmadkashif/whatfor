import { getPlaces, placeNamed } from "@/product/desk";
import { Place, type PlaceRow } from "@/product/model";
import { api } from "@/server/api";
import { assertRoom } from "@/server/plans";

export const GET = api(({ ws }) => ({ places: getPlaces(ws) }));
export const POST = api(async ({ ws, body }) => {
  const g = await body(Place); placeNamed(ws, g.name); assertRoom(ws.id, "counters");
  const place = ws.data.insert<PlaceRow>("place", g); ws.record("place.added", place.name);
  return { place };
}, { owner: true });
