# How it reads, and how well

The code is in `src/engine/`. It has no web or database code, and the same functions run in the browser and on the server.

## The reader

Fifteen scripts, each with a handful of tells. A tell is a set of words, sometimes two sets near each other in any order: a relative near "jail", "refund" near "too much". A strong tell counts 3 and a weak one 1 or 2. The same tell counts once. At 3 points the story **follows** a script. At 2 it shows **some signs**. The words that counted are marked on the screen, so a clerk can see what it saw.

There is no trained model in it and no outside service. The input is the text of the reason, and nothing about the person.

## What decides "stop"

- The story follows a script, and the sender hasn't called that person back on a number they already had.
- Or one of four signs of pressure: told what to say, told to keep quiet, on the phone right now, asked for gift cards, crypto or a code.
- Or the money is for a stranger or an office, and the clerk noted that nobody has called back.

Anything weaker, or missing, is "ask a little more". A person's own pick replaces what the reader found. Pressure still counts then.

These rules are our judgment, made from public warnings. We have not measured them. The test below is about the reader only.

## The test

**Stories.** Complaints that people sent to the US Consumer Financial Protection Bureau and allowed to be published. We used the money transfer and payment app part of a public copy, [BEE-spoke-data/consumer-finance-complaints](https://huggingface.co/datasets/BEE-spoke-data/consumer-finance-complaints) (CC0): 37,842 after removing copies and very short ones, ordered by date.

**Set aside before reading.** The newest 30%, 11,353 stories from August 2022 to February 2024. The scripts were written from public warnings and settled on older stories only.

**Scored once.** The code was frozen first. Then 200 of the newest stories about "Fraud or scam" were drawn at random. Their first 500 characters were read and sorted into one of the fifteen scripts or none, before the reader ran on them.

| | Whatfor | A plain word list |
|---|---|---|
| Of 118 that followed a script: named the right one | **63 (53%)** | 44 (37%) |
| named a wrong one | 8 | 16 |
| missed it | 47 | 58 |
| Of 82 that followed none: false alarm | **7 (9%)** | 15 (18%) |

The word list has one line of obvious words for each script, such as "bail" or "crypto". It was written before the test and wasn't changed after it.

| Script | Found | Script | Found |
|---|---|---|---|
| Seller who disappears | 20 of 32 | Changed bank details | 3 of 7 |
| Fake fraud department | 13 of 23 | Rental that isn't theirs | 6 of 7 |
| Investment | 7 of 14 | Family or friend in trouble | 2 of 5 |
| Fake check | 2 of 11 | Fake job | 4 of 4 |
| Fake support or refund | 2 of 8 | Loan, power shut-off, threat | 4 of 5 |
| Fake government caller | 0 of 2 | | |

The groups are small. No story in the 200 was sorted as a prize or an online sweetheart, so those two were not tested here.

**On the older stories,** which we were allowed to learn from, the last look at 87 new ones found 31 of 56 before any fix, with 8 false alarms in 31.

**Changed after the test:** the wording of one step and some source links, the pick by hand, and the check for Spanish. Then, on January 2, 2027, three tells changed and one was added:

- A new boss who tells you to buy the laptop is a fake job now, also when a seller is named. It used to come out as "Seller who disappears".
- "Paying back my brother for the plane tickets he bought us" is quiet now. The tells for pets, tickets and buying look away when the sender repays a relative who already paid, and the story names nobody else.

Run again on the 200 stories above, every one reads as it did before, so the table stands. That second run is not a new test. Fourteen new made-up lines are in `tests/unit/reader.test.ts`.

## What the test does not show

- People chose to send these complaints. They are not a fair picture of all transfers.
- They were written afterward, by people who knew. At a counter the reason is shorter and the sender believes it. We expect the reader alone to find less there.
- Whoever built the reader also sorted the stories. Nobody checked the sorting.
- We found no public collection of ordinary reasons. We checked that the page stays quiet on 25 that we made up.
- Many senders are coached and will give a plain reason. Only the taps can catch that, and nobody has measured the taps.
- Nobody has used Whatfor at a counter. We don't know if it stops a single scam.

## The first real test to run

One counter for a month. A second person sorts each reason without seeing what the page said. Count three things: scams the clerk noticed and the page didn't, stops that turned out to be ordinary, and how often the clerk changed the page's script. Compare with the same counter using free paper questions the month before.
