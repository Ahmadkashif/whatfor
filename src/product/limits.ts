import { scoped } from "../server/scoped.ts";

/** How to count each limit of your own in product.config.ts. "members" and "storageMb" are counted by the kit. */
export const counters: Record<string, (workspaceId: string) => number> = {
  counters: (id) => scoped(id).count("place"),
  talks: (id) => scoped(id).count("talk"),
};
