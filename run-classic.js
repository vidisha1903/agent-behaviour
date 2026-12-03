import { playGame } from './court.js'
import { createClassicLearner } from './classic-learner.js'

const GAMES_PER_RUN = 100 // the most games a captain gets
const RUNS = 200 // repeat each style many times, because luck varies
const TARGET = 0.75 // "learned": last 10 teams averaged a 75%+ true win chance

// One captain plays up to 100 games. We note when it learned
// and when it first picked P6, the best player at the court.
function runOnce(style) {
  const learner = createClassicLearner(style)
  const chances = []
  let learnedAt = null
  let firstPickedP6 = null

  for (let game = 1; game <= GAMES_PER_RUN; game++) {
    const pickedIds = learner.pick()
    const result = playGame(pickedIds)
    learner.learn(result)
    chances.push(result.chance)

    if (firstPickedP6 === null && pickedIds.includes('P6')) {
      firstPickedP6 = game
    }

    if (learnedAt === null && chances.length >= 10) {
      const lastTen = chances.slice(-10)
      let total = 0
      for (const chance of lastTen) {
        total = total + chance
      }
      if (total / 10 >= TARGET) {
        learnedAt = game
      }
    }
  }
  return { learnedAt, firstPickedP6 }
}

// The middle value of a list: half the runs were faster, half slower.
function middle(numbers) {
  if (numbers.length === 0) return 'never'
  const sorted = [...numbers].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

for (const style of ['never', 'random', 'doubt']) {
  const learnedGames = []
  const p6Games = []
  for (let run = 0; run < RUNS; run++) {
    const outcome = runOnce(style)
    if (outcome.learnedAt !== null) learnedGames.push(outcome.learnedAt)
    if (outcome.firstPickedP6 !== null) p6Games.push(outcome.firstPickedP6)
  }
  console.log(`\nStyle: ${style}`)
  console.log(`  Learned within ${GAMES_PER_RUN} games: ${Math.round((learnedGames.length / RUNS) * 100)}% of runs`)
  console.log(`  Typical games until learned: ${middle(learnedGames)}`)
  console.log(`  P6 ever got picked: ${Math.round((p6Games.length / RUNS) * 100)}% of runs`)
  console.log(`  Typical game P6 first got picked: ${middle(p6Games)}`)
}