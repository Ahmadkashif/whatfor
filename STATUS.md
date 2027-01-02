# Status

Version 0.1, 2026-12-31. Each acceptance criterion in `docs/PRODUCT.md`, with its proof.

| # | What must be true | Proof |
|---|---|---|
| 1 | The reader sees the reason only | `read(story)` in `src/engine/read.ts` takes one text. No table has a field for a sender (`migrations/0100_desk.sql`) |
| 2 | Frozen, then scored once against a word list, with the misses | `docs/METHOD.md` and `/method` |
| 3 | Pressure means stop, whatever the reason | `tests/unit/reader.test.ts`; the clerk's journey in `tests/e2e/journey.spec.ts` |
| 4 | A person's pick beats the reader | `tests/unit/desk.test.ts`, "a person's pick beats the reader, both ways"; the clerk's journey |
| 5 | "Nothing found" says it isn't proof | The clerk's journey |
| 6 | Spanish is not read, and it says so | `tests/unit/desk.test.ts`, "Spanish is not read, says so, and still works by taps and by hand" |
| 7 | Numbers and emails are taken out | `tests/api/desk.test.ts`, "numbers and email addresses are taken out before anything is stored" |
| 8 | The reason stays out of the history and is erased on time | `tests/api/desk.test.ts`, "the reason never reaches the history, and is erased on time with its marks and notes"; `tests/api/forget.test.ts`, by the clock and before every read; `tests/api/today.test.ts`, each company by its own day |
| 9 | The sender's page is limited | `tests/api/desk.test.ts`, "the sender's page changes the answers only"; the clerk's journey, which also checks that the phone never shows a verdict, a scam's name or earlier answers, and that the link's title and description name neither the product nor the subject |
| 10 | An outcome needs a name, and a sent stop needs a note | `tests/api/desk.test.ts`, "the whole way" |
| 10 | What happened can't be written over, and taking it back keeps it until its words are due to be erased | `tests/api/finished.test.ts`; the clerk's journey |
| 11 | The sheet for every script in both languages | `tests/api/desk.test.ts`, "the sheet is one page about the script", which reads the PDF; `docs/screenshots/sheet-spanish.pdf` |
| 12 | The month adds up to the log | `tests/api/desk.test.ts`, "the month adds up"; the clerk's journey |
| 13 | One workspace never sees another's data | `tests/api/isolation.test.ts`, every route |

## Changed on January 2, 2027

- Equipment that a new boss tells you to buy reads as a fake job. Proof: `tests/unit/reader.test.ts`, "equipment for a new job is the job script".
- Paying back a relative for something they bought finds nothing. It gave a wrong alarm in the sample log. Proof: the same file, "finds nothing when a relative is paid back", and `tests/api/desk.test.ts`, "the sample fills every page and holds nothing in the future".
- The 200 test stories read exactly as before.

## Limits

- The sender's phone shows no advice and no help lines, because a scammer may be reading along. The clerk tells them, and the printed sheet has both. If the clerk doesn't, the sender leaves without them.
- No counter has used it. Nobody has measured whether it stops scams.
- The reader named the right script in 53% of written complaints. It will find less in a short reason at a counter.
- One maker sorted the test stories and wrote the reader. A second person should sort them again.
- It reads English only.
- The Spanish was not checked by a native reader.
- A clerk can still type a sender's name into the reason or a note. The page asks them not to, and only long numbers and email addresses are taken out.
- When a clerk takes back what happened, the earlier reason and note stay on the page until their day comes, also if they held a mistake. An owner can delete the conversation sooner.
- Overdue reasons are erased when the server starts, every hour while it runs, and before anything reads them. While the server is off nothing is erased.
- Backups keep erased reasons until those backups are replaced.
- The scripts link to public warnings that were read as search summaries. Someone should open each one.
- It isn't connected to any transfer or banking software.
- The Docker image and compose file were written but have not been run.

## Before launch, for the owner

- [ ] A lawyer's review of `/privacy` and `/terms`, which are drafts, and of delays, refusals, consent and record keeping in each state served.
- [ ] A native Spanish reader for `src/product/words.ts`.
- [ ] Call the two help lines and check their numbers and hours.
- [ ] Trademark search for "Whatfor". It is a working name.
- [ ] `AUTH_SECRET`, `APP_URL`, `CONTACT_EMAIL`, `SMTP_URL`, `MAIL_FROM`, the Stripe keys, and three monthly prices in Stripe.
- [ ] Without `CONTACT_EMAIL` and `SMTP_URL`, contact messages wait in the outbox. Read them with `npm run outbox`.
- [ ] One counter that runs the test at the end of `docs/METHOD.md`.
- [ ] A server with an encrypted disk and daily backups.

## Changed in the shared kit

`src/server` and `scripts` are unchanged. `src/app/api/workspace/export/route.ts` erases overdue reasons before it packs the file. The kit's tests point at counters and conversations, as its guide asks. `tsconfig.json` asks for ES2024, for `Map.groupBy`. In `tests/e2e/helpers.ts`, `signIn` accepts any address under `/app`. `next.config.ts` sends each page title with the page (`htmlLimitedBots`).
