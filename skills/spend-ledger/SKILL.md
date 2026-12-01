---
name: spend-ledger
description: Record what each job actually spent on paid AI APIs (fal.ai, ElevenLabs, OpenAI, Gemini, Replicate and so on) next to the preflight estimate, and report totals by month, service or project. Use after any job that called a paid API, and when the user asks "how much did I spend", "spend this month", "which service costs most" or "show the ledger".
---

# Spend ledger

One CSV per user: `~/.claude/spend-ledger.csv`. The script `ledger.mjs` (next to this file) reads and writes it. Run it with Node 18+:

```bash
node "<this skill folder>/ledger.mjs" <command>
```

## Record a job (after any paid API call)

One line per service per job:

```bash
node ledger.mjs add --project "<project>" --service "<service>" --model "<model>" \
  --units "<e.g. 6 x 5s clips>" --est <estimate> --actual <actual> \
  --currency USD --source <billed|api|computed> --note "<short>"
```

- `--est`: the preflight estimate for this service (0 if none was given).
- `--actual`: the real cost. Use the best source you have, and say which in `--source`:
  - `billed`: the user read it from the provider's billing page.
  - `api`: the provider returned the cost, or a documented read-only usage endpoint showed it (e.g. ElevenLabs characters used before and after).
  - `computed`: units actually used × the price per unit from the preflight. Count retries and failed runs that were charged.
- Never invent a number. If the actual cost is unknown, record `--actual` as blank and `--source unknown`, and tell the user where to look.
- Never write API keys, account IDs or personal data into the ledger.

## Report

```bash
node ledger.mjs month [YYYY-MM]     # totals by service for a month (default: this month)
node ledger.mjs project "<name>"    # all entries and total for one project
node ledger.mjs last [n]            # last n entries (default 10)
node ledger.mjs over                # jobs where actual was more than 25% over the estimate
```

Show the result as a short table. Point out services that are often over estimate. Preflight can use this history to make better estimates.

## Notes

- Amounts are stored in the currency given; totals are grouped per currency and never converted silently.
- The file is plain CSV, so it opens in Excel or Google Sheets.
