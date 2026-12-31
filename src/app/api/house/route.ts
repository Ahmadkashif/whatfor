import { forget, getHouse, saveHouse } from "@/product/desk";
import { House } from "@/product/model";
import { api } from "@/server/api";

export const PUT = api(async ({ ws, body }) => { const old = getHouse(ws), house = saveHouse(ws, await body(House)); forget(ws.id); ws.record("house.saved", "", old, house); return { house }; }, { owner: true });
