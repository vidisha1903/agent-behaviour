// The 10 regulars at the court.
// "shirt" is the cue the captain can see at a glance.
// "skill" is hidden: the captain only learns it by picking that player.
export const players = [
  { id: 'P1', shirt: 'red', skill: 7 },
  { id: 'P2', shirt: 'red', skill: 6 },
  { id: 'P3', shirt: 'red', skill: 5 },
  { id: 'P4', shirt: 'red', skill: 4 },
  { id: 'P5', shirt: 'red', skill: 3 },
  { id: 'P6', shirt: 'blue', skill: 9 },
  { id: 'P7', shirt: 'blue', skill: 8 },
  { id: 'P8', shirt: 'blue', skill: 5 },
  { id: 'P9', shirt: 'blue', skill: 3 },
  { id: 'P10', shirt: 'blue', skill: 2 },
]

// The opponent: five average players (skill 5 each). Never changes.
const HOUSE_TEAM_SKILL = 25

// Used to judge the captain: a team's true chance of winning (0 to 1).
// Tuned so it matches the NBA and WNBA: best team ~81%, one star ~70%.
const LUCK = 7

export function winChance(team) {
  let total = 0
  for (const player of team) {
    total = total + player.skill
  }
  const lead = total - HOUSE_TEAM_SKILL
  return 1 / (1 + Math.exp(-lead / LUCK))
}

// How much a player's day can vary: up to 6 points better or worse.
// Tuned so overall win rates still match the NBA and WNBA.
const WOBBLE = 6

// One player's score today: their skill, plus or minus a bit of luck.
function dayScore(skill) {
  const wobble = Math.floor(Math.random() * (2 * WOBBLE + 1)) - WOBBLE
  return Math.max(0, skill + wobble)
}

// Plays one game with the 5 players the captain picked (by id).
export function playGame(pickedIds) {
  const team = players.filter((player) => pickedIds.includes(player.id))

  // How each picked player did today.
  const performances = team.map((player) => {
    return { id: player.id, score: dayScore(player.skill) }
  })

  // Add up today's scores for both teams.
  let teamTotal = 0
  for (const performance of performances) {
    teamTotal = teamTotal + performance.score
  }

  let houseTotal = 0
  for (let i = 0; i < 5; i++) {
    houseTotal = houseTotal + dayScore(5)
  }

  // Higher total wins. A tie goes to "overtime": a coin flip.
  let won = teamTotal > houseTotal
  if (teamTotal === houseTotal) {
    won = Math.random() < 0.5
  }

  return { won, chance: winChance(team), teamTotal, houseTotal, performances }
}