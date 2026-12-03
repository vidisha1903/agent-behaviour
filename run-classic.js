import { playGame } from './court.js'
import { createClassicLearner } from './classic-learner.js'
import { summarise } from './measure.js'

const GAMES_PER_RUN = 30 // same as the Claude captains, so the comparison is fair
const RUNS = 200 // repeat each style many times, because luck varies

// One captain plays 30 games. We keep the true win chance of every team it picked.
function runOnce(style) {
  const learner = createClassicLearner(style)
  const chances = []
  for (let game = 1; game <= GAMES_PER_RUN; game++) {
    const pickedIds = learner.pick()
    const result = playGame(pickedIds)
    learner.learn(result)
    chances.push(result.chance)
  }
  return summarise(chances)
}

// The middle value of a list: half the runs were lower, half higher.
function middle(numbers) {
  if (numbers.length === 0) return 'never'
  const sorted = [...numbers].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

const rows = []
for (const style of ['never', 'random', 'doubt']) {
  const winsLost = []
  const firstBest = []
  for (let run = 0; run < RUNS; run++) {
    const outcome = runOnce(style)
    winsLost.push(outcome.winsLost)
    if (outcome.firstBestTeam !== null) firstBest.push(outcome.firstBestTeam)
  }
  rows.push({
    captain: style,
    'wins lost (middle run)': middle(winsLost).toFixed(2),
    'found best team (% of runs)': Math.round((firstBest.length / RUNS) * 100),
    'first game with best team': middle(firstBest),
  })
}
console.table(rows)