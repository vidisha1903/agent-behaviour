import { players } from './court.js'
import { courtHistory } from './history.js'

for (const player of players) {
  const scores = courtHistory[player.id]

  let total = 0
  for (const score of scores) {
    total = total + score
  }
  const average = total / scores.length

  console.log(player.id, player.shirt, '| games:', scores.length, '| reputation:', average)
}