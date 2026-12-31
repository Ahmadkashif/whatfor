/** Everything a product changes first. Safe to import anywhere: no secrets here. */
export type Limits = { members: number; storageMb: number } & Record<string, number>;
export type Plan = {
  id: string;
  name: string;
  /** Shown to buyers. The amount charged is set in Stripe under the price id. */
  monthly: number;
  currency: string;
  /** Name of the environment variable that holds the Stripe price id. */
  stripePriceEnv?: string;
  limits: Limits;
};

export const product = {
  name: "Whatfor",
  /** Short, lower case. Used for cookies and file names. */
  slug: "whatfor",
  port: 5203,
  trialDays: 30,
  /** What a new workspace gets during its trial, and what a sample workspace gets. */
  trial: { id: "trial", name: "Free trial", monthly: 0, currency: "USD", limits: { members: 25, storageMb: 200, counters: 10, talks: 5000 } } as Plan,
  plans: [
    { id: "one", name: "One counter", monthly: 39, currency: "USD", stripePriceEnv: "STRIPE_PRICE_ONE", limits: { members: 10, storageMb: 200, counters: 1, talks: 20000 } },
    { id: "few", name: "Up to 10", monthly: 149, currency: "USD", stripePriceEnv: "STRIPE_PRICE_FEW", limits: { members: 80, storageMb: 1000, counters: 10, talks: 150000 } },
    { id: "many", name: "Up to 60", monthly: 490, currency: "USD", stripePriceEnv: "STRIPE_PRICE_MANY", limits: { members: 500, storageMb: 5000, counters: 60, talks: 900000 } },
  ] as Plan[],
  uploads: {
    maxMb: 10,
    /** Checked against the bytes of the file, not its name. */
    types: ["application/pdf", "image/png", "image/jpeg", "image/webp", "text/csv", "text/plain"],
  },
};
