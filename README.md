# Whatfor

For money transfer counters, credit unions and small banks. A clerk types the reason a sender gives. Whatfor marks the words that follow a known scam, gives a sentence to say and questions to ask, and keeps a record of what happened and who decided.

It reads the story and never the person. It asks for no name, age, country or account, gives nobody a score, and can't block a transfer.

## Run it

Needs Node 24.

```sh
npm ci
npm run build && npm start   # http://127.0.0.1:5203
```

Or `docker compose up --build`. For work on the code: `npm run dev`. The database makes itself on the first start.

- **Sample:** press "Open a sample counter" on the home page, or run `npm run seed` for a sample account. A made-up company with three counters and seven weeks of conversations.
- **Settings:** copy `.env.example` to `.env`. Without keys it still works: no payments, and emails go to an outbox that `npm run outbox` prints.
- **Health check:** `/api/health`.
- **Backup:** `npm run backup` copies the database and files while the server runs. To restore, stop the server, put the copy in `DATA_DIR` and start it.

## Test it

```sh
npm run typecheck
npm test                              # engine, API and isolation tests
PW_CHANNEL=chrome npm run test:e2e    # whole journeys on laptop and phone, with axe
```

## What is measured, and what isn't

The reader was frozen, then scored once on 200 fraud complaints from a newer period that nobody had read:

| | Whatfor | A plain word list |
|---|---|---|
| Right script, of 118 | **63 (53%)** | 44 (37%) |
| Wrong script | 8 | 16 |
| Missed | 47 | 58 |
| False alarm, of 82 | **7 (9%)** | 15 (18%) |

It is weakest on fake checks (2 of 11) and fake support (2 of 8). These are complaints that people chose to send, written after they knew. A reason at a counter is shorter, so expect less there. **No counter has used Whatfor, and nobody has measured whether it stops scams.** `docs/METHOD.md` has the test, its limits and the first real test to run.

## How it is built

- `src/engine/` has the scripts, the reader, the signs of pressure and the rule for "stop". Plain TypeScript with no web or database code, so it also runs in the browser as a clerk types.
- `src/product/` joins it to the database: conversations, outcomes, erasing, the month, practice, the Spanish texts and the sheet.
- `src/server/` is the shared kit for accounts, workspaces, files, share links and plans.

See `STATUS.md` for what is proven and what is missing, `DATA_LICENSES.md` for sources, `docs/PRODUCT.md`, `docs/MARKET.md`, `docs/METHOD.md` and `brand/BRAND.md`.

## Licence

Copyright (c) 2026 Ahmad Kashif. AGPL-3.0, see `LICENSE`: if you host a changed version for others, you must share your changes. Fonts, data and packages by others keep their own licences, listed in `DATA_LICENSES.md`.
