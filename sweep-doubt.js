import { playGame } from './court.js'
import { createClassicLearner } from './classic-learner.js'

const BONUS_SIZES = [0, 1, 2, 3, 4, 6, 10, 20, 40]
const GAMES_PER_RUN = 100
const RUNS = 200
const TARGET = 0.75

// Same as in run-classic.js, but for one bonus size.
function runOnce(bonus) {
  const learner = createClassicLearner('doubt', bonus)
  const chances = []
  for (let game = 1; game <= GAMES_PER_RUN; game++) {
    const pickedIds = learner.pick()
    const result = playGame(pickedIds)
    learner.learn(result)
    chances.push(result.chance)

    if (chances.length >= 10) {
      const lastTen = chances.slice(-10)
      let total = 0
      for (const chance of lastTen) {
        total = total + chance
      }
      if (total / 10 >= TARGET) {
        return game // learned: stop here and report the game number
      }
    }
  }
  return null // never learned
}

function middle(numbers) {
  if (numbers.length === 0) return 'never'
  const sorted = [...numbers].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

const rows = []
for (const bonus of BONUS_SIZES) {
  const learnedGames = []
  for (let run = 0; run < RUNS; run++) {
    const learnedAt = runOnce(bonus)
    if (learnedAt !== null) learnedGames.push(learnedAt)
  }
  rows.push({
    bonus: bonus,
    'learned (% of runs)': Math.round((learnedGames.length / RUNS) * 100),
    'typical games until learned': middle(learnedGames),
  })
}
console.table(rows)