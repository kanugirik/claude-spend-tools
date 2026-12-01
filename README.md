# claude-spend-tools

Two Claude Code skills that keep AI spend under control.

- **preflight**: before a big job, Claude estimates the Claude tokens, lists the paid APIs it will call (fal.ai, ElevenLabs, OpenAI, Gemini, Replicate…) with unit prices from the same day and the estimated total, checks your balance where the provider has a read-only endpoint, and **waits for your yes**. For videos it renders one still per scene first, so you approve the look before anything expensive runs.
- **spend-ledger**: after the job, Claude records what each paid service actually cost next to the estimate in `~/.claude/spend-ledger.csv`. You can then ask "how much did I spend this month?" or "which jobs went over budget?". Preflight uses this history to estimate better next time.

No API keys are read or stored by these skills. Key values never leave your `.env`. Needs Node 18+ for the ledger.

## Install

```bash
git clone https://github.com/kanugirik/claude-spend-tools.git
cp -r claude-spend-tools/skills/* ~/.claude/skills/
```

Windows (PowerShell):

```powershell
git clone https://github.com/kanugirik/claude-spend-tools.git
Copy-Item -Recurse claude-spend-tools\skills\* $HOME\.claude\skills\
```

To make preflight run on every big task, add this line to `~/.claude/CLAUDE.md`:

```
- Before starting any new project or large task, run the `preflight` skill and wait for approval.
```

## Ledger commands

```bash
node ~/.claude/skills/spend-ledger/ledger.mjs month            # this month, by service
node ~/.claude/skills/spend-ledger/ledger.mjs month 2026-11
node ~/.claude/skills/spend-ledger/ledger.mjs project "My reel"
node ~/.claude/skills/spend-ledger/ledger.mjs last 20
node ~/.claude/skills/spend-ledger/ledger.mjs over             # actual > estimate + 25%
```

Each entry has a `source` column (`billed`, `api`, `computed`, `unknown`) that says how sure the number is. Claude never makes up an amount. Set `SPEND_LEDGER` to keep the CSV somewhere else.

## License

MIT
