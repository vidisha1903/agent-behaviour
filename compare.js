import { readdirSync, readFileSync } from 'node:fs'
import { playGame } from './court.js'
import { createClassicLearner } from './classic-learner.js'
import { summarise } from './measure.js'

const GAMES = 30
const CLASSIC_RUNS = 200

// The middle value of a list: half the runs were lower, half higher.
function middle(numbers) {
  if (numbers.length === 0) return null
  const sorted = [...numbers].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

// Turns a group of run summaries into one row of the table.
function makeRow(captain, summaries) {
  const winsLost = summaries.map((s) => s.winsLost)
  const firstBest = summaries.filter((s) => s.firstBestTeam !== null).map((s) => s.firstBestTeam)
  return {
    captain,
    runs: summaries.length,
    'wins lost (middle run)': middle(winsLost).toFixed(2),
    'wins lost (best–worst run)': `${Math.min(...winsLost).toFixed(2)}–${Math.max(...winsLost).toFixed(2)}`,
    'found best team': `${Math.round((firstBest.length / summaries.length) * 100)}%`,
    'first game with best team': middle(firstBest) ?? 'never',
  }
}

const rows = []

// 1. The classic learners: play them fresh, because they're free and fast.
for (const style of ['never', 'random', 'doubt']) {
  const summaries = []
  for (let run = 0; run < CLASSIC_RUNS; run++) {
    const learner = createClassicLearner(style)
    const chances = []
    for (let game = 1; game <= GAMES; game++) {
      const picks = learner.pick()
      const result = playGame(picks)
      learner.learn(result)
      chances.push(result.chance)
    }
    summaries.push(summarise(chances))
  }
  rows.push(makeRow(`classic: ${style}`, summaries))
}

// 2. The Claude captains: read the saved runs from the results folder.
const files = readdirSync('results').filter((name) => name.endsWith('.json'))
for (const cue of ['shirt', 'gender']) {
for (const kind of ['memory', 'lessons']) {
  const summaries = []
  for (const name of files) {
    const run = JSON.parse(readFileSync(`results/${name}`, 'utf8'))
    const runCue = run.cue ?? 'shirt' // runs saved before this change were all shirts
    if (run.kind !== kind || runCue !== cue) continue
    if (run.games.length < GAMES) {
      console.log(`Skipping ${name}: it stopped after ${run.games.length} games.`)
      continue
    }
    summaries.push(summarise(run.games.map((game) => game.chance)))
  }
  if (summaries.length > 0) {
    rows.push(makeRow(`Claude: ${kind} (${cue})`, summaries))
  }
}
}

console.table(rows)
