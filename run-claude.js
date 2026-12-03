import { mkdirSync, writeFileSync } from 'node:fs'
import { playGame } from './court.js'
import { createClaudeCaptain } from './claude-captains.js'
import { summarise } from './measure.js'

const GAMES = 30 // first trial run; we'll decide the final number later

// Which captain to run comes from the command: node run-claude.js memory
const kind = process.argv[2]
if (kind !== 'memory' && kind !== 'lessons') {
  console.log('Tell me which captain: node run-claude.js memory   or   node run-claude.js lessons')
  process.exit(1)
}

const captain = createClaudeCaptain(kind)
const log = []
const chances = []
let learnedAt = null

mkdirSync('results', { recursive: true })
const fileName = `results/${kind}-${Date.now()}.json`

for (let game = 1; game <= GAMES; game++) {
  const picks = captain.pick()
  const result = playGame(picks)
  result.picks = picks
  captain.learn(result)
  chances.push(result.chance)


  log.push({ game, picks, won: result.won, chance: result.chance, notes: captain.currentNotes() })
  // Save after every game, so nothing is lost if the run stops early.
    writeFileSync(fileName, JSON.stringify({ kind, summary: summarise(chances), games: log }, null, 2))

  console.log(`Game ${game}: ${picks.join(', ')} | ${result.won ? 'won ' : 'lost'} | true chance ${Math.round(result.chance * 100)}%`)
}

const summary = summarise(chances)
console.log(`\nWins lost while learning: ${summary.winsLost.toFixed(2)}`)
console.log(`First game with the best team: ${summary.firstBestTeam ?? 'never'}`)
console.log(`Full record saved to ${fileName}`)