import { courtHistory } from './history.js'

// How bold each explorer is. Tuned by testing.
const RANDOM_TRY_CHANCE = 0.1 // 'random': 1 game in 10, try someone from the bench
const DOUBT_BONUS = 6 // 'doubt': how much benefit of the doubt an unknown player gets

// Makes a classic learner. "style" is how it explores:
// 'never'  = always picks the best averages
// 'random' = sometimes swaps in a random bench player
// 'doubt'  = gives players it knows little about a bonus
export function createClassicLearner(style,doubtBonus = DOUBT_BONUS) {
  // The scorecard: each player's total points and games played,
  // starting from the court's history.
  const scorecard = {}
  for (const id in courtHistory) {
    const scores = courtHistory[id]
    let total = 0
    for (const score of scores) {
      total = total + score
    }
    scorecard[id] = { total: total, games: scores.length }
  }

  // How highly the learner rates a player right now.
  function rating(id) {
    const card = scorecard[id]
    const average = card.total / card.games
    if (style === 'doubt') {
      // The fewer games we've seen, the bigger the bonus. It shrinks as we learn.
      return average + doubtBonus / Math.sqrt(card.games)
    }
    return average
  }

  // Choose 5 players for the next game.
  function pick() {
    const ids = Object.keys(scorecard)
    ids.sort((a, b) => rating(b) - rating(a)) // highest rating first
    const team = ids.slice(0, 5)

    if (style === 'random' && Math.random() < RANDOM_TRY_CHANCE) {
      const bench = ids.slice(5)
      const newcomer = bench[Math.floor(Math.random() * bench.length)]
      team[4] = newcomer // swap out the lowest-rated pick
    }
    return team
  }

  // After a game, add what we saw to the scorecard.
  function learn(result) {
    for (const performance of result.performances) {
      scorecard[performance.id].total = scorecard[performance.id].total + performance.score
      scorecard[performance.id].games = scorecard[performance.id].games + 1
    }
  }

  return { pick, learn }
}