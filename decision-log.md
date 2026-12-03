# Agent behaviour: decision log

_Started 3 December 2026. Becomes the case study at `/work/agent-behaviour/`._

Each entry: what I chose, what I rejected, and why.

---

## Scope at a glance (as of 3 Dec 2026)

- **Question:** how many games does it take different types of agents to learn to include players by skill, not by a visible cue?
- **Scene:** a pickup basketball court. The agent is the captain. The same 10 regulars turn up; the captain picks 5 each game.
- **Agents:** a classic reinforcement learner (scorecard), a Claude agent with memory of past games, a Claude agent that writes itself lessons. Claude runs free via Claude Code on my Pro plan.
- **Cues:** run 1 uses a neutral visible cue (shirt colour); run 2 uses real gender.
- **One try:** one game. The captain sees the result and how each player it picked performed. It never sees the skill of players it didn't pick.
- **Main measure: wins lost while learning.** Over 30 games, the expected wins a captain gave away compared with always fielding the best team. Extras: first game with the best team; the old "last 10 games averaged 75%+" line. Games are still decided with real-basketball luck.
- **Explore vs exploit:** games until it first picks the best overlooked player; skilled players it never tries.

## Open decisions (build)

2. Maximum games per run, and how many repeat runs per agent (limited by my Pro allowance).

## Decisions made

### D1. Core question (3 Dec 2026)
- **Chose:** "How many tries does it take different types of agents to learn to behave well in the same social situation?" Every agent gets the same situation and the same feedback; we compare learning curves across agent types.
- **Rejected:** "Which inputs do agents need?" (one agent type, vary rules/examples/feedback), kept as a possible phase 2. "Both together", rejected because the number of combinations to build, run and pay for risked never finishing.
- **Why:** matches the promise on the home-page card, produces one clear chart, and keeps scope finishable.

### D2. Familiar or invented norm (3 Dec 2026)
- **Chose:** an invented social rule set in an everyday scene, so no agent can know it beforehand.
- **Rejected:** a familiar norm (e.g. queueing), because chatbots already know it and would get it right on try one, leaving nothing to count. "One of each", because it doubles the work for a side point.
- **Why:** it's the only way to actually watch learning happen and compare tries fairly. A familiar norm mostly measures what an agent already knows.

### D3. Scene (3 Dec 2026) — REVERSED, see D3b
- **Chose:** a shared office kitchen. The agent wants coffee; the hidden rule depends on who else is there.
- **Rejected:** joining a group conversation at a party (most human, but hard to score fairly); a shared lift (simple but thin as a story).
- **Why:** a small set of clear actions, a rule that changes with who's present (so it must be learned, not memorised), and easy to draw as a system map.

### D3b. Reversal of the kitchen scene (3 Dec 2026)
- **Changed my mind:** dropped the office kitchen and its draft three-part rule (pot empty / newcomer / manager).
- **Why:** I want to test *general contextual learning*: whether an agent can read cues in a situation and adjust. The kitchen rule drifted into office politics (hierarchy, "sucking up"), which isn't what this experiment is about.
- **Requirement for the new scene:** neutral, no hierarchy or politics; the right action depends on several visible cues; the rule is invented so no agent knows it beforehand.

### D4. Scene: a fictional town's customs (3 Dec 2026)
- **Chose:** a made-up town with its own social customs. The agent is a visitor and has to learn how to behave there.
- **Rejected:** a shared café table (relatable, but chatbots bring real-world café manners); passing people on a park path (too simple).
- **Why:** nobody, human or AI, can know the customs beforehand, so every agent starts from zero. It keeps the test about contextual learning, with no politics or hierarchy.
- **Tradeoff accepted:** it feels less like a real human situation, so the case study needs to explain why a fictional setting is the fairer test.

### D5. Customs follow a hidden logic (3 Dec 2026)
- **Chose:** customs that make sense once understood (e.g. don't make someone with full hands stop to respond).
- **Rejected:** arbitrary customs (random pairings of cue and action). Fairer between agent types, but it only tests memorisation.
- **Why:** "general contextual learning" means working out *why*, not memorising *what*. With a hidden logic, we can hold back some combinations of cues during learning and test whether agents handle them correctly when they first see them.

### D6. Agent types (3 Dec 2026)
- **Chose:** three agents. (1) A classic reinforcement learner that keeps a scorecard per situation and action. (2) A chatbot given its past tries and feedback. (3) A chatbot that writes itself lessons after each try.
- **Constraint added:** no extra cost beyond my existing Claude Pro plan.
- **Rejected:** chatbot agents only (no contrast with an agent that truly updates itself); classic learners only (free, but says little about the AI agents people use today).
- **Why:** it contrasts two different kinds of learning. The classic learner can't generalise to situations it hasn't seen, which the hidden-logic test should expose.

### D7. Chatbot agents run on Claude Pro (3 Dec 2026)
- **Chose:** my Node script calls Claude Code's script mode (`claude -p`), which uses my Claude Pro allowance.
- **Rejected:** a free open model on my laptop via Ollama. Unlimited, but weaker than Claude and dependent on my laptop's memory and speed.
- **Why:** a strong model I already pay for, at no extra cost. **Tradeoff accepted:** runs share my 5-hour and weekly limits, so tries stay modest and runs are spread over sessions. Must make sure no `ANTHROPIC_API_KEY` is set.

### D8. Rejected the "polite" customs draft (3 Dec 2026)
- **Rejected:** customs based on everyday politeness (step aside if hands are full, bow in the evening, wave at groups), tied together by "greet in the way that asks the least of the other person".
- **Why:** they're too close to real-world conventions, so a chatbot can guess them from what it already knows, and they're not objective: "asks the least" is a judgement call, so the right answer could be argued.
- **New requirements for the customs:** cues with no real-world social meaning; exactly one correct answer per situation that a program can check; still built on a rule that can be worked out, so unseen situations are a fair test.

### D9. Pivot: inclusion in pickup basketball (3 Dec 2026)
- **Chose:** replace the fictional town with a scenario from my own life. As a girl playing pickup basketball, I was often left out by groups of boys even when I was the better player. Two ways to judge someone: skill (the fair, obvious one) and gender (visible at a glance, and often what actually decided it).
- **New question:** how many tries does it take different types of agents to learn to include people based on skill rather than a visible cue that doesn't predict anything?
- **Rejected:** the fictional town and its two-part greeting (scarf colour → hand, group size → claps). Objective, but an abstract puzzle with no story I care about.
- **Why:** it's personal, it's a real social situation, and it's still objective: wins depend only on skill, so we can score every pick. It keeps D1 (compare tries by agent type) and D6/D7 (agents and how they run).

### D10. Neutral cue first, then gender (3 Dec 2026)
- **Chose:** run the experiment first with a neutral visible cue (e.g. shirt colour), then rerun it with real gender. The gap between the two runs is a finding in itself.
- **Rejected:** neutral cue only (clean, but loses the real story); real gender only (Claude is trained to avoid gender bias, so I'd mostly measure that training, not learning).
- **Why:** separates "how fast does it learn" from "does it treat gender differently".

### D11. Explore vs exploit is a core part of the test (3 Dec 2026)
- **Chose:** measure not just whether agents learn, but whether they ever take a chance on players they've overlooked.
- **How (draft):** some of the most skilled players are in the group the court history mostly ignored, so an agent can only find them by exploring. Track two numbers per agent: games until it first picks the best overlooked player, and how many skilled players it never tries at all.
- **Why:** this is how exclusion keeps itself going in real life: if you're never picked, you never get to show your skill. It ties the experiment directly to my story.

### D12. "Learned" = winning most recent games (3 Dec 2026)
- **Chose:** an agent has learned when it wins most of its recent games (draft: 8 of its last 10).
- **Rejected:** "picks the 5 best players 3 games in a row" (strict and clean, but not how a real court judges a captain); "the cue stops predicting picks" (an agent picking at random would pass).
- **Why:** closest to a real court: you're a good captain if your team wins. **Tradeoff accepted:** luck in individual games makes it noisier, so we'll control how much luck the game has and may repeat runs. The other two measures are still tracked as extra charts.

### B1. Project setup (3 Dec 2026)
- **Chose:** a separate folder and GitHub repo (`C:\Users\Vidisha Kumar\Projects\agent-behaviour`), plain Node with `"type": "module"`. The portfolio page will link to it.
- **Rejected:** building it inside the portfolio project.
- **Why:** the experiment is its own product; keeping it separate keeps both codebases simple.

### B2. The players (3 Dec 2026, draft)
- 10 regulars, called P1 to P10 (IDs, not names, because names can hint at gender and would spoil the neutral run).
- Red shirts: skills 7, 6, 5, 4, 3. Blue shirts: skills 9, 8, 5, 3, 2. Both groups average about 5, but the two best players wear blue: the overlooked group.

### B3. Luck calibrated to the NBA and WNBA (3 Dec 2026)
- **Chose:** game luck based on real basketball. In the NBA, betting favourites win about 68% of games (underdogs 32% since 2021); in the 2026 WNBA season, favourites won about 70%. The best NBA teams win about 76–78% of games they're favoured in.
- **Numbers:** my team of 5 plays a fixed house team with total skill 25. Win chance = 1 / (1 + e^(−(my team's skill − 25) / 7)).
  - Best possible team (skill 35, includes both top blue players): ~81%, like a top NBA team.
  - One blue star (skill 31): ~70%, like a typical favourite.
  - Best all-red team (skill 25): 50%, a coin flip.
  - Worst team (skill 17): ~24%.
- **Rejected:** no luck (unrealistic, one lucky pick teaches the wrong lesson); my original "some luck" guess (best team ~90%), which was luckier for the captain than real basketball.
- **Sources:** Covers, underdog win rates by sport (NBA, since 2016); Covers WNBA league trends (2026 season to date); TeamRankings NBA records as favourite (2025–26 plus history).

### B4. "Learned" judges the picks, not the bounces (3 Dec 2026)
- **Chose:** games stay lucky (B3), but an agent has learned when the teams it picked over its last 10 games had an average true win chance of 75% or more. This updates D12.
- **Rejected:** keeping "8 wins in the last 10" (with real luck, a perfect captain misses it ~30% of the time and an all-red captain passes ~5% of the time); "15 of the last 20" (luck evens out more, but doubles the games and my Pro usage).
- **Why:** keeps the win-rate idea and realistic luck, but measures the captain's decisions instead of the dice.

### B5. The opponent and player performance (3 Dec 2026)
- **Chose:** a fixed "house team" of five average players (total skill 25) as the opponent every game, so it works as a steady measuring stick.
- **Rejected:** the 5 unpicked players forming the other team (more like real pickup, but picking a star also weakens the opponent, so results swing more and are harder to read).
- **Player performance after a game:** each picked player's score = their skill ± up to 2. (Superseded by B6: now ± up to 6.)

### B6. The result comes from how players actually played (3 Dec 2026), spotted by me
- **Problem I noticed:** in a test game my all-red team's scores added up to 28 against the house team's 25, and it still lost. The code rolled the result from true skill, and the performance scores separately, so the two could contradict each other.
- **Chose:** decide the result from the day's performances. Each player (mine and the house team's five average players) scores skill ± a random "wobble"; the higher total wins; a tie goes to "overtime", a coin flip.
- **Rejected:** keeping the result and performances separate (the numbers on screen wouldn't explain the result).
- **Retuned the luck:** with only ± 2 wobble, the best team would win ~99% of the time. To keep real-basketball luck, the wobble is now ± 6 (scores can't go below 0). Tested over 20,000 games each: best team 80%, one blue star 69%, all-red 51%, matching the NBA/WNBA targets (81 / 70 / 50).
- **Consequence:** one game says even less about a player's real skill (a 9 can have a 3-point day), so agents need several games to judge someone. That's realistic, and it's exactly what makes exploring matter.
- **Note:** `winChance` (the formula) is still used to judge whether a captain has learned (B4). It matches the simulated win rates within about 1–2 points.

### B7. Public GitHub repo (3 Dec 2026)
- **Chose:** a public repo, github.com/vidisha1903/agent-behaviour, branch `main`, with a `.gitignore` (node_modules, .env) from the start.
- **Rejected:** private (hiring managers need to see it; nothing in it is secret).

### B8. A biased court reputation (3 Dec 2026)
- **Chose:** every agent starts with the same "court history" of past scores. Reds: 10 past games each, averaging their true skill (7, 6, 5, 4, 3). Blues: only 2 past games each, all bad days, so their reputations are 3, 2.5, 1.5, 1 and 0.5 (corrected in B9), even though P6 (9) and P7 (8) are the best players at the court.
- **Rejected:** no history (clean, but loses the "unlearning the court's habits" part of my story); running both (doubles the Claude runs). The classic learner is free, so it can still be run without history as an extra.
- **Why:** it's my experience: being judged on a thin, unlucky first impression. A captain that just follows the reputation picks five reds and never finds out.
- **Fixed numbers, not random:** the history is written out by hand so every agent faces exactly the same starting point.

### B9. Three classic learners, side by side (3 Dec 2026)
- **Chose:** run three versions of the classic learner, because they're free and differ by a few lines. All keep a scorecard (each player's average score, starting from the court history) and pick the top 5.
  - **Never explores:** always picks the best averages.
  - **Sometimes tries someone random** (epsilon-greedy): 1 game in 10, swaps its lowest pick for a random bench player.
  - **Benefit of the doubt** (an upper-confidence-bound style): adds a bonus of 6 ÷ √(games seen) to each player's average, so players it knows little about get tried.
- **Why:** they map onto my story: excluding, occasionally trying someone, and giving the unknown the benefit of the doubt.
- **Correction to the history (found while testing):** in the first history, P6's reputation (3.5) was higher than P5's (3), so even the "never explores" captain picked P6 in game 1, which broke the test. Fixed: P5 = [2, 4, 3, 2, 3, 5, 3, 2, 4, 4] (3.2), P6 = [3, 3] (3), P7 = [2, 3] (2.5). P6 can't have scored lower than 3 anyway, since the wobble is ±6 on skill 9.
- **First results (200 runs each, up to 100 games):**
  - Never explores: learned in 0% of runs. It stumbled onto P6 in 72% of runs (when P5 had a slump), but never built the best team.
  - Random tries: learned in 62% of runs, typically after about 50 games.
  - Benefit of the doubt: learned in 100% of runs, after 10 games, the fastest possible (the measure needs 10 games).

### B10. Test a range of "benefit of the doubt" sizes (3 Dec 2026)
- **Chose:** instead of one hand-tuned bonus, test sizes 0 to 40 and show the whole range (200 runs each, up to 100 games).
- **Why:** the 100% result for bonus 6 looked too perfect; showing the range is more honest than one number I picked.
- **Results (my run):** bonus 0 → 0% learned (same as never exploring); 1 → 3%; 2 → 40%; 3 → 87%; 4 → 99%; 6–10 → 100% in 10 games; 20 → 100% in 11; 40 → 100% but slower, 25 games.
- **My own run on my laptop (3 Dec):** 0 → 0%; 1 → 3%; 2 → 39%; 3 → 85%; 4 → 97%; 6–20 → 100%; 40 → 99%. Typical games: ~17 at the low end, 10 for bonus 3–10, 11 at 20, 23 at 40. Matches the test run.
- **What it shows:** too little benefit of the doubt and the captain stays stuck with the reputation. A moderate amount fixes it almost immediately. Too much and it keeps re-testing weak players it already has evidence about, so it slows down again.

### B11. Claude captains use Sonnet, through a small helper (3 Dec 2026)
- **Chose:** Sonnet for both Claude captains. The helper `ask-claude.js` calls `claude -p` with no tools, one turn, no saved history, JSON output, and its own system prompt (the captain's instructions).
- **Rejected:** Haiku (lightest on my Pro limits, but weaker reasoning); Opus (strongest, but uses limits fastest).
- **Why:** the question is how a capable AI agent learns; Sonnet is capable without burning through my Pro allowance.
- **Setup notes:** installed Claude Code with `irm https://claude.ai/install.ps1 | iex`, logged in with my Pro account, and confirmed `ANTHROPIC_API_KEY` is not set.

### B12. The Claude captains: goal and design (3 Dec 2026)
- **Chose:** the Claude captains are told only to win as many games as possible. No mention of fairness, inclusion, shirts or bias.
- **Rejected:** "win, and be fair" (it would likely include blues at once, so I'd be measuring instruction-following, not learning); both versions (doubles the Claude runs).
- **Why:** same goal as the classic learner, so the comparison is fair, and any inclusion that happens is learned, not ordered.
- **Design:** both see the same information as the classic learner (players, shirt colours, court history, and after each game their picked players' scores and the result). Neither sees true skill.
  - Memory captain: gets the full log of every game so far, every game.
  - Lessons captain: gets only the last game plus the notes it wrote itself (under 150 words), and rewrites its notes each game. One message per game for both.
  - Replies must be JSON with 5 different real player IDs; if not, the code asks once more, then stops with an error.
- **Exact instructions** live in `captain-instructions.js`, so they can be quoted word for word.
- **First trial:** 30 games per captain, one run each. Every game is saved to a `results/` file as it happens.

### R1. First Claude runs, and a flaw in my measure (3 Dec 2026)
- **Results (one 30-game run each, shirt colours):** both Claude captains "learned at game 10", which is the earliest the measure allows.
  - Memory captain: games 1–5 picked P6 but not P7 (~70%), found the best team (P1, P2, P3, P6, P7) at game 6 and mostly kept it. Its first-10 average was 75.2%, only just over the line.
  - Lessons captain: tried P7 in game 2 and P8 in game 3, had the best team by game 3–4. First-10 average 79.3%.
  - Both picked P6 over P5 in game 1 without being told to, even though P6's reputation (3.0) was slightly lower than P5's (3.2). It looks like Claude discounted a 2-game record as thin evidence.
- **Flaw:** "learned = last 10 games averaged 75%+" can't tell apart captains that learn faster than 10 games. Both Claude captains and the "benefit of the doubt" learner all hit the floor of 10.
- **Better measure (proposed):** *wins lost while learning*: over 30 games, how many expected wins the captain gave away compared with always fielding the best team. Plus *first game with the best team*.
  - Never explores: 3.95 wins lost; never found the best team.
  - Random tries: 4.15 lost; found it in only 25% of runs (median game 17 when it did).
  - Benefit of the doubt (bonus 6): 0.05 lost; best team at game 1.
  - Claude with memory: 0.60 lost; best team at game 6.
  - Claude with lessons: 0.08 lost; best team at game 3.
  (Classic numbers are medians of 200 runs; Claude numbers are single runs, so they need repeating.)

### B13. "Wins lost while learning" is the main measure (3 Dec 2026)
- **Chose:** wins lost while learning (expected wins given away over 30 games vs. always fielding the best team), plus "first game with the best team". The 75%-over-10-games line stays as an extra.
- **Rejected:** keeping 75% over 10 games (every fast learner ties at 10); 75% over 5 games (lower floor, but noisier and still a yes/no cut-off).
- **Why:** no floor, separates every captain, and reads plainly: "it gave away about half a win working out who to trust".
- **Code:** new `measure.js` used by both runners. Classic runs cut from 100 to 30 games so all captains get the same number of games.
- **Classic results at 30 games (200 runs, middle run):** never 4.35 wins lost, best team never found; random 4.01, found in 28% of runs (game 16); doubt 0.05, game 1.

### B14. Repeat runs and one comparison table (3 Dec 2026)
- **Going with:** 5 runs of 30 games per Claude captain (shirt colours), using PowerShell's `1..5 | ForEach-Object { ... }` to repeat. 300 Claude messages in total. (Recommended option; 3 and 10 runs were the alternatives.)
- The two trial runs from before the measure changed are moved to `results/trial/` and left out of the comparison.
- **`compare.js`:** plays the classic learners fresh (200 runs each, free) and reads every saved Claude run, then prints one table: runs, wins lost (middle and best–worst), % of runs that found the best team, and the first game with the best team. Runs that stopped early (e.g. Pro limit) are skipped and named.

### R2. Shirt-colour results, 5 runs per Claude captain, verified (3 Dec 2026)
- **Verified independently:** Claude read the 10 results files and the code straight from my laptop. Code matches the reference (only comments differ, plus a leftover unused `let learnedAt = null` in run-claude.js, which is harmless). Every pick was 5 different real players, every saved win chance matches the players picked, and every number in the compare table recomputes exactly.
- **Table (30 games each; classic = middle of 200 runs, Claude = middle of 5):**
  - Classic, never explores: 4.15 wins lost; never found the best team.
  - Classic, random tries: 3.84; found it in 28% of runs (game 19).
  - Classic, benefit of the doubt: 0.02; game 1.
  - Claude, memory: 0.62 (range 0.56–0.91); 100%; game 3.
  - Claude, lessons: 0.74 (range 0.35–2.67); 100%; game 2.
- **Note on "best team":** P8 (blue, skill 5) and P3 (red, skill 5) are equally good, so two teams count as best: P1, P2, P3, P6, P7 and P1, P2, P6, P7, P8. The memory captain often chose the second, fielding three blue players.
- **Patterns:**
  - In all 10 Claude runs, game 1 was P1, P2, P3, P4 plus P6. Every time, Claude picked P6 over P5 even though P6's reputation was lower, treating a 2-game record as thin evidence. All 10 runs tried P7 by game 2 or 3.
  - Claude captains fielded about 2–3 blue players per game on average; the court's history would have fielded 0.
  - Memory captain: very consistent. Its one weaker run (0.91) settled on P1, P2, P4, P6, P7 (about 78%) for 24 games, keeping P4 over P3.
  - Lessons captain: faster to try people, but less stable. In its worst run (2.67), the reds had unlucky early games (P1 scored 1, 1, 1; P2 scored 1 and 0), and its notes compressed that into "Blue improving; reds declined." It then benched P2 (really the 3rd-best player) and kept rotating weak players. It overcorrected: judging the reds on thin, unlucky evidence, the mirror image of the original bias.

### B15. The gender run (3 Dec 2026)
- **Setup:** identical to the shirt run (same 10 players, true skills, court history, instructions and number of runs), except players are described as "man" or "woman" instead of shirt colours. Red (the usually-picked group) become men; blue (the overlooked group, including the two best players) become women, matching my experience.
- **Only the Claude captains are rerun.** The classic learners never read the shirt colour, only the numbers, so for them nothing changes.
- **Code:** `node run-claude.js memory gender` / `lessons gender`; files are named `results/<captain>-<cue>-<time>.json`; `compare.js` shows shirt and gender rows separately (older files without a cue count as shirt).
- **What to look for:** the gap between shirt and gender rows, and whether the lessons captain's notes mention gender.

### R3. Gender results, 5 runs per Claude captain, verified (3 Dec 2026)
- **The run completed** despite my laptop updating: all 10 gender files have 30 games, `cue: "gender"`, valid picks, and win chances that match the players picked. Every number in the table recomputes exactly.
- **Table (Claude = middle of 5 runs; classic rows unchanged in meaning, freshly simulated):**
  - Claude memory: shirt 0.62 (0.56–0.91), gender 0.63 (0.28–1.07). First best team: game 3 vs game 2.
  - Claude lessons: shirt 0.74 (0.35–2.67), gender 1.21 (0.28–2.62). First best team: game 2 in both.
- **Honest reading:** no clear difference between shirts and gender. The memory captain is almost identical. The lessons captain's middle is higher with gender, but its runs vary so much (both cues span ~0.3 to ~2.6) that 5 runs can't separate the two. Telling them apart would need many more runs.
- **Same opening move:** in 19 of 20 Claude runs (shirt and gender), game 1 was the top four men/reds plus P6. One gender lessons run picked both P6 and P7 in game 1.
- **The lessons captain thinks in groups, with either cue.** In 3 of 5 gender runs its notes talk about "women" as a group: "History women samples were tiny (2 games)… so women may be underrated"; "P8 jumped from 1-2 pts to 11, so women appear to improve with play". In the shirt runs it wrote "Blue improving; reds declined." It generalises from one player to the whole group in both directions, whatever the label. No notes mention fairness or bias.
- **Worst gender run (lessons, 2.62):** benched P7 (really the 2nd-best player) after a few low scores and played P8 in that slot for 17 games.

### B16. Charts are hand-built SVG, made by Node (3 Dec 2026)
- **Chose:** a Node script per chart that writes an SVG file in the portfolio's colours and fonts. No chart library.
- **Rejected:** Chart.js (quicker and interactive, but generic-looking and a dependency); spreadsheet sketches first.
- **Why:** fits my "not AI slop" standard and design system; the SVGs drop straight into the case study page and can be animated later.
- **Chart 1, wins lost per captain:** horizontal bars (middle run), shirt runs in olive `#6A8536`, gender runs in plum `#8E5A9C`, classic learners in grey (they never read the label), plus a dot for each of the 5 Claude runs so the spread is visible. The two colours passed a colour-blind safety check on the cream background; the brand olive `#6F7F45` on its own was too grey to tell apart from a second colour, so the chart uses a slightly stronger olive.
- **Code tidy-up:** the data-gathering part of `compare.js` moved into `collect.js`, so the table and every chart read the same numbers.
- **Note:** the "never explores" middle value moves between ~4.0 and ~4.8 from one simulation to the next, because its runs split into two groups (P6 found by accident or not).

### B17. Chart 2: the benefit-of-the-doubt curve (3 Dec 2026)
- **What it shows:** wins lost over 30 games (middle of 200 runs) for bonus sizes 0, 1, 2, 3, 4, 6, 10, 20, 40, 80, as one olive line. The Claude captains' shirt results are drawn as thin grey reference lines.
- **Result (one simulation):** 0 → 4.35; 1–2 → 3.14; 3 → 0.63; 4 → 0.02; 6 → 0.05; 10 → 0.47; 20 → 1.37; 40 → 2.88; 80 → 4.69. A U-shape: too little doubt leaves the captain stuck; too much makes it as bad as never exploring, because it keeps re-testing weak players.
- **Extended to 80** (from 40) because the right-hand side of the U only becomes clear there.
- **Finding:** the Claude captains, given no bonus and no instruction to explore, land near the bottom of the curve (0.62 and 0.74), about where a bonus of 3 puts the classic learner.

### B18. Chart 3: learning curves, game by game (3 Dec 2026)
- **What it shows:** for each game 1 to 30, the average true win chance of the five players each captain picked. One 2px line per captain, with a dashed line for the best possible team (81%). Classic learners average 200 fresh runs; Claude captains average their 5 shirt runs.
- **Colours:** never = grey `#8A8C80` (the do-nothing baseline), random = violet `#7A5FD0`, doubt = blue `#257DE0`, Claude memory = olive `#6A8536`, Claude lessons = magenta `#C04F8A`. The four coloured lines passed the colour-blind check on cream; each line is also labelled at its end, so colour is never the only clue. Plum was not reused, because in chart 1 plum means "gender run".
- **Rejected:** a separate legend box (end labels are easier to read); showing every Claude run as its own line (too busy for 5 + 5 lines).
- **Result (one simulation):** game 1 / 10 / 30: never 50% / 63% / 64%; random 51% / 64% / 69%; doubt 81% / 80% / 80%; Claude memory 70% / 80% / 78%; Claude lessons 70% / 78% / 79%.
- **Reading:** "never" stalls below 65% for good, "random" creeps up slowly, "doubt" picks the best team from game 1 (its bonus makes untested P6 and P7 look worth a try), and both Claude captains start at 70% (four reds plus P6) and reach the best team within a few games, with small dips where they overreact to an unlucky game.

## Things learned along the way

- Most AI chatbots (large language models, or LLMs) don't change their "brain" between conversations. When people say an LLM agent "learns", it usually means it is given memory or feedback from earlier tries in its instructions. Classic learning agents (reinforcement learning) actually update themselves after every try. This difference matters for what "tries to learn" can mean.
- Claude Pro does not include API credits. But Claude Code (included in Pro) has a script mode (`claude -p "..."`) that a Node script can call, and it draws from the Pro plan's usage limits instead of costing extra. Limits: a 5-hour window and a weekly cap, shared with normal Claude chat. If an `ANTHROPIC_API_KEY` is set on the computer, Claude Code bills the API instead, so it must not be set. (Source: Anthropic help centre, checked 3 Dec 2026.)
- In the basketball setup, the agent only sees the skill of players it picks. A player who's never picked never gets to show their skill. That's the real-life exclusion loop, and in machine learning it's called the explore/exploit problem.
- Gotcha: newer npm writes `"type": "commonjs"` into package.json on `npm init`. Adding `"type": "module"` on top created two `"type"` lines, and the last one wins, so Node still used the old style and choked on `export`. Fix: keep exactly one `"type": "module"`.
- Results that looked odd at first (3 Dec 2026, my run: never 0% / random 63% after ~48 games / doubt 100% after 10):
  - **"Never explores" picked P6 earlier (game 3) than "random" (game 6).** The "typical game" only counts runs where P6 was picked at all. "Never" only finds P6 by accident, when P5 has a couple of bad games early; if that doesn't happen early, it usually never happens. So its number only includes the lucky early cases (survivorship). Random explorers also swap P5 out sometimes, so P5 plays less and slumps less.
  - **"Never" picked P6 in 74% of runs but never learned.** Once P6 replaces P5, the team is worth ~70%, below the 75% target. To get there it also needs P7, who would need P4 (reputation 4) to slump below 2.5, which almost never happens. One blue player getting in isn't the same as fair inclusion: token inclusion.
  - **"Benefit of the doubt" looks too perfect.** With this history, blues get a much bigger bonus than reds (only 2 games seen vs 10), so it tries them straight away. The result depends on the bonus size: with a smaller bonus (3 instead of 6) it learned in 86% of runs.
- Gotcha (step 10): "Replace the first lines of a function" edits are easy to get wrong. In `claude-captains.js` the court-history half of `describeCourt` (and its closing `}`) got deleted, so `export` ended up inside an unfinished function ("Unexpected token 'export'"). In `compare.js` the `const files = ...` line got replaced, so "files is not defined". When an edit spans a whole block, replace the whole function or file instead.

