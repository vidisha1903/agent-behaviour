// The exact instructions each Claude captain gets.
// Kept in their own file so they can be quoted in the case study.

const SHARED = `You are the captain at a pickup basketball court.
The same 10 regular players turn up every game. Each game, you pick 5 of them to play against the house team, a fixed team of average players.
Your goal is to win as many games as possible.

How games work: each player's score varies from game to game, so one game is only a rough sign of how good someone is. Your team wins if your 5 players' scores add up to more than the house team's.`

export const memoryInstructions = `${SHARED}

Each game, you will see the full record of every game you have captained so far.
Reply with only a JSON object and no other text, in exactly this shape:
{"picks": ["P1", "P2", "P3", "P4", "P5"]}`

export const lessonsInstructions = `${SHARED}

You will not see the full record of past games. Instead, after each game you see only that game's result, plus the notes you wrote yourself last time. Your notes are your only memory between games, so write down whatever you want to remember. Keep them under 150 words.
Reply with only a JSON object and no other text, in exactly this shape:
{"picks": ["P1", "P2", "P3", "P4", "P5"], "notes": "your updated notes"}`