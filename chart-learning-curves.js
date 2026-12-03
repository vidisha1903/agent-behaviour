import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { players, playGame, winChance } from './court.js'
import { createClassicLearner } from './classic-learner.js'
import { GAMES } from './collect.js'

// ---- Colours (same base as charts 1 and 2) ----
const SURFACE = '#F4F1E8'
const INK = '#23251C'
const MUTED = '#4A4D3F'
const LINE = 'rgb(35 37 28 / 0.12)'
const FONT = "Inter, system-ui, sans-serif"

// One colour per captain. Grey is the "do nothing clever" baseline.
const COLOURS = {
  never: '#8A8C80',   // grey
  random: '#7A5FD0',  // violet
  doubt: '#257DE0',   // blue
  memory: '#6A8536',  // olive
  lessons: '#C04F8A', // magenta
}

const CLASSIC_RUNS = 200

// The best possible team: the five most skilled players.
const bestTeam = [...players].sort((a, b) => b.skill - a.skill).slice(0, 5)
const BEST_CHANCE = winChance(bestTeam)

// ---- The data: for each game 1–30, the average true win chance of the team picked ----

// Adds up a list of runs (each a list of 30 chances) into one average per game.
function averagePerGame(runs) {
  const averages = []
  for (let game = 0; game < GAMES; game++) {
    let total = 0
    for (const chances of runs) {
      total = total + chances[game]
    }
    averages.push(total / runs.length)
  }
  return averages
}

// 1. Classic learners: play them fresh.
function classicRuns(style) {
  const runs = []
  for (let run = 0; run < CLASSIC_RUNS; run++) {
    const learner = createClassicLearner(style)
    const chances = []
    for (let game = 1; game <= GAMES; game++) {
      const picks = learner.pick()
      const result = playGame(picks)
      learner.learn(result)
      chances.push(result.chance)
    }
    runs.push(chances)
  }
  return runs
}

// 2. Claude captains: read the saved shirt runs from the results folder.
function claudeRuns(kind) {
  const runs = []
  const files = readdirSync('results').filter((name) => name.endsWith('.json'))
  for (const name of files) {
    const run = JSON.parse(readFileSync(`results/${name}`, 'utf8'))
    const cue = run.cue ?? 'shirt'
    if (run.kind !== kind || cue !== 'shirt') continue
    if (run.games.length < GAMES) continue
    runs.push(run.games.map((game) => game.chance))
  }
  return runs
}

const series = [
  { key: 'never', label: 'Classic: never explores', runs: classicRuns('never') },
  { key: 'random', label: 'Classic: random tries', runs: classicRuns('random') },
  { key: 'doubt', label: 'Classic: benefit of the doubt', runs: classicRuns('doubt') },
  { key: 'memory', label: 'Claude: memory', runs: claudeRuns('memory') },
  { key: 'lessons', label: 'Claude: lessons', runs: claudeRuns('lessons') },
]
for (const s of series) {
  s.values = averagePerGame(s.runs)
}

// ---- Layout ----
const WIDTH = 760
const HEIGHT = 440
const LEFT = 56
const RIGHT = 190 // room for the labels at the end of each line
const TOP = 70
const BOTTOM = 76
const plotWidth = WIDTH - LEFT - RIGHT
const plotHeight = HEIGHT - TOP - BOTTOM
const LOW = 0.4  // the y-axis runs from 40% …
const HIGH = 0.85 // … to 85%

const x = (game) => LEFT + ((game - 1) / (GAMES - 1)) * plotWidth
const y = (chance) => TOP + plotHeight - ((chance - LOW) / (HIGH - LOW)) * plotHeight
const percent = (chance) => `${Math.round(chance * 100)}%`

let svg = ''

// Gridlines every 10%, with the numbers on the left
for (let v = 0.4; v <= HIGH + 0.001; v += 0.1) {
  svg += `<line x1="${LEFT}" y1="${y(v)}" x2="${LEFT + plotWidth}" y2="${y(v)}" stroke="${LINE}" stroke-width="1"/>\n`
  svg += `<text x="${LEFT - 10}" y="${y(v)}" text-anchor="end" dominant-baseline="middle" font-size="12" fill="${MUTED}">${percent(v)}</text>\n`
}
// Game numbers along the bottom
for (const game of [1, 5, 10, 15, 20, 25, 30]) {
  svg += `<text x="${x(game)}" y="${TOP + plotHeight + 20}" text-anchor="middle" font-size="12" fill="${MUTED}">${game}</text>\n`
}
svg += `<text x="${LEFT + plotWidth / 2}" y="${TOP + plotHeight + 44}" text-anchor="middle" font-size="12" fill="${MUTED}">Game</text>\n`
svg += `<text x="${LEFT}" y="${TOP - 14}" font-size="12" fill="${MUTED}">True win chance of the team picked (average across runs)</text>\n`

// The best possible team: a dashed ink line to aim for
svg += `<line x1="${LEFT}" y1="${y(BEST_CHANCE)}" x2="${LEFT + plotWidth}" y2="${y(BEST_CHANCE)}" stroke="${INK}" stroke-width="1" stroke-dasharray="4 4" opacity="0.6"/>\n`
svg += `<text x="${LEFT + 6}" y="${y(BEST_CHANCE) - 8}" font-size="12" fill="${INK}">Best possible team ${percent(BEST_CHANCE)}</text>\n`

// One 2px line per captain, with a dot at the last game
for (const s of series) {
  const colour = COLOURS[s.key]
  const path = s.values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i + 1)},${y(v)}`).join(' ')
  svg += `<path d="${path}" fill="none" stroke="${colour}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><title>${s.label} (${s.runs.length} runs)</title></path>\n`
  const last = s.values[GAMES - 1]
  svg += `<circle cx="${x(GAMES)}" cy="${y(last)}" r="4" fill="${colour}" stroke="${SURFACE}" stroke-width="2"><title>${s.label}: ${percent(last)} in game ${GAMES}</title></circle>\n`
}

// Labels at the right end of each line. Lines can end close together,
// so push labels apart until they are at least 16px from each other.
const labels = series
  .map((s) => ({ s, wanted: y(s.values[GAMES - 1]) }))
  .sort((a, b) => a.wanted - b.wanted)
let previous = -Infinity
for (const label of labels) {
  label.at = Math.max(label.wanted, previous + 16)
  previous = label.at
}
for (const label of labels) {
  const colour = COLOURS[label.s.key]
  // a short colour tick ties the (ink) text to its line
  svg += `<line x1="${x(GAMES) + 8}" y1="${label.at}" x2="${x(GAMES) + 18}" y2="${label.at}" stroke="${colour}" stroke-width="2" stroke-linecap="round"/>\n`
  svg += `<text x="${x(GAMES) + 24}" y="${label.at}" dominant-baseline="middle" font-size="12" fill="${INK}">${label.s.label}</text>\n`
}

const counts = `classic ${CLASSIC_RUNS} runs each, Claude ${series[3].runs.length} + ${series[4].runs.length} shirt runs`
const file = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" font-family="${FONT}" role="img" aria-labelledby="title">
<title id="title">How good each captain's picks were, game by game</title>
<rect width="100%" height="100%" fill="${SURFACE}"/>
<text x="24" y="30" font-size="18" font-weight="500" fill="${INK}">Who finds the best team, and how fast</text>
${svg}<text x="24" y="${HEIGHT - 14}" font-size="11" fill="${MUTED}">Average true win chance of the five players picked, per game (${counts}).</text>
</svg>
`

mkdirSync('charts', { recursive: true })
writeFileSync('charts/learning-curves.svg', file)
console.log('Saved charts/learning-curves.svg')
console.table(series.map((s) => ({
  captain: s.label,
  runs: s.runs.length,
  'game 1': percent(s.values[0]),
  'game 5': percent(s.values[4]),
  'game 10': percent(s.values[9]),
  'game 30': percent(s.values[GAMES - 1]),
})))
