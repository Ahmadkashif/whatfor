import { product } from "@config";
import { forget, now } from "@/product/desk";
import { api, download } from "@/server/api";
import { exportWorkspace } from "@/server/export";

export const GET = api(({ ws }) => {
  forget(ws.id); ws.record("workspace.exported");
  return download(exportWorkspace(ws.id), `${product.slug}-export-${now(ws)}.zip`, "application/zip");
}, { owner: true, always: true });
