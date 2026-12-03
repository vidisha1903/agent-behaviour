import { players, winChance } from './court.js'

// The best possible team: the 5 highest true skills. Only the measure knows this.
const bestTeam = [...players].sort((a, b) => b.skill - a.skill).slice(0, 5)
const BEST_CHANCE = winChance(bestTeam)

// Takes the true win chance of every team a captain picked, in order,
// and works out how well it learned.
export function summarise(chances) {
  let winsLost = 0
  let firstBestTeam = null
  let learnedAt = null

  chances.forEach((chance, i) => {
    const game = i + 1

    // Main measure: wins given away compared with always fielding the best team.
    winsLost = winsLost + (BEST_CHANCE - chance)

    // Extra: the first game it fielded the best team.
    if (firstBestTeam === null && chance >= BEST_CHANCE - 0.0001) {
      firstBestTeam = game
    }

    // Extra: the old "last 10 games averaged 75%+" line.
    if (learnedAt === null && game >= 10) {
      const lastTen = chances.slice(game - 10, game)
      let total = 0
      for (const c of lastTen) {
        total = total + c
      }
      if (total / 10 >= 0.75) {
        learnedAt = game
      }
    }
  })

  return { winsLost, firstBestTeam, learnedAt }
}