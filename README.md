# NACRE DEEP — a survey of the Pellucid Deep

A make.fun entry for **best-space-exploration-game-20261204-1200**.

Under the ice of Ondralis lies an ocean no sun has seen. Captain Sanna Reyes
takes the submersible **DSV Nacre** down a sonar cross-section of that ocean:
a chart of 21 named places in five depth bands, each with its own class —
vents, reefs, gardens, wrecks, vaults, spires, anomalies, trenches — and its
own verb. Ping them, chart them, work them. Twin gauges rule every dive:
**pressure** and **oxygen**. The **Crush Shear**, an ice-quake front, grinds
in from the east and closes the deep lanes a little more every two dives.

Chart 12 places, raise 2 **Belfry Bells**, and ring them at the Drowned
Belfry before the Shear takes it. Sell the hold at Cape Lumen, take its
contracts, fit its upgrades — and mind the priced decisions the Deep puts
in front of you: every choice in this game is priced on its button.

**Play:** click a contact to dive · `E` ping · `J` survey · `K` work her ·
`F` dock / travel home · `V` close-up · `1–3` choose · arrows/`Tab` move the
chart cursor, `Enter` dives. The survey runs itself (autopilot) until the
first key or click.

**Run it:** `node serve.ts`, then open http://localhost:8080.
**Hand it in:** `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

Vanilla JavaScript, one canvas, no network, no assets — everything drawn
and sounded by the code in `game/src/`, one file per job.
