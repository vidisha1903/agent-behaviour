import { mkdirSync, writeFileSync } from 'node:fs'
import { playGame } from './court.js'
import { createClassicLearner } from './classic-learner.js'
import { summarise } from './measure.js'
import { collectAll, middle, GAMES } from './collect.js'
 
// ---- Colours (same as chart 1) ----
const SURFACE = '#F4F1E8'
const INK = '#23251C'
const MUTED = '#4A4D3F'
const LINE = 'rgb(35 37 28 / 0.12)'
const CURVE = '#6A8536' // olive
const FONT = "Inter, system-ui, sans-serif"
 
// ---- The data: wins lost for each bonus size (200 runs each) ----
const BONUS_SIZES = [0, 1, 2, 3, 4, 6, 10, 20, 40, 80]
const RUNS = 200
 
const points = BONUS_SIZES.map((bonus) => {
  const winsLost = []
  for (let run = 0; run < RUNS; run++) {
    const learner = createClassicLearner('doubt', bonus)
    const chances = []
    for (let game = 1; game <= GAMES; game++) {
      const picks = learner.pick()
      const result = playGame(picks)
      learner.learn(result)
      chances.push(result.chance)
    }
    winsLost.push(summarise(chances).winsLost)
  }
  return { bonus, value: middle(winsLost) }
})
 
// The Claude captains (shirt runs), drawn as reference lines for comparison.
const groups = collectAll()
const claudeLines = [
  { label: 'Claude: memory', value: middle(groups.find((g) => g.captain === 'Claude: memory (shirt)').summaries.map((s) => s.winsLost)) },
  { label: 'Claude: lessons', value: middle(groups.find((g) => g.captain === 'Claude: lessons (shirt)').summaries.map((s) => s.winsLost)) },
]
 
// ---- Layout ----
const WIDTH = 760
const HEIGHT = 420
const LEFT = 64
const RIGHT = 130 // room for the Claude labels on the right
const TOP = 70
const BOTTOM = 80
const plotWidth = WIDTH - LEFT - RIGHT
const plotHeight = HEIGHT - TOP - BOTTOM
const MAX = Math.ceil(Math.max(...points.map((p) => p.value)))
 
// Bonus sizes are spaced evenly (0, 1, 2 … 80 aren't evenly apart, but each is one step).
const x = (i) => LEFT + (i / (BONUS_SIZES.length - 1)) * plotWidth
const y = (value) => TOP + plotHeight - (value / MAX) * plotHeight
 
let svg = ''
 
// Gridlines and y-axis numbers
for (let v = 0; v <= MAX; v++) {
  svg += `<line x1="${LEFT}" y1="${y(v)}" x2="${LEFT + plotWidth}" y2="${y(v)}" stroke="${LINE}" stroke-width="1"/>\n`
  svg += `<text x="${LEFT - 10}" y="${y(v)}" text-anchor="end" dominant-baseline="middle" font-size="12" fill="${MUTED}">${v}</text>\n`
}
// x-axis labels
points.forEach((p, i) => {
  svg += `<text x="${x(i)}" y="${TOP + plotHeight + 20}" text-anchor="middle" font-size="12" fill="${MUTED}">${p.bonus}</text>\n`
})
svg += `<text x="${LEFT + plotWidth / 2}" y="${TOP + plotHeight + 44}" text-anchor="middle" font-size="12" fill="${MUTED}">Benefit of the doubt (bonus size)</text>\n`
svg += `<text x="${LEFT}" y="${TOP - 14}" font-size="12" fill="${MUTED}">Wins lost over 30 games (lower is better)</text>\n`
 
// Claude reference lines: thin ink lines, labelled at the right end
for (const line of claudeLines) {
  svg += `<line x1="${LEFT}" y1="${y(line.value)}" x2="${LEFT + plotWidth}" y2="${y(line.value)}" stroke="${MUTED}" stroke-width="1" opacity="0.6"/>\n`
}
// Labels sit apart even when the two values are close
const [first, second] = [...claudeLines].sort((a, b) => b.value - a.value)
svg += `<text x="${LEFT + plotWidth + 8}" y="${y(first.value) - 7}" dominant-baseline="middle" font-size="12" fill="${INK}">${first.label} ${first.value.toFixed(2)}</text>\n`
svg += `<text x="${LEFT + plotWidth + 8}" y="${y(second.value) + 9}" dominant-baseline="middle" font-size="12" fill="${INK}">${second.label} ${second.value.toFixed(2)}</text>\n`
 
// The curve: a 2px line through every point, then a dot on each
const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(p.value)}`).join(' ')
svg += `<path d="${path}" fill="none" stroke="${CURVE}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>\n`
points.forEach((p, i) => {
  svg += `<circle cx="${x(i)}" cy="${y(p.value)}" r="5" fill="${CURVE}" stroke="${SURFACE}" stroke-width="2"><title>Bonus ${p.bonus}: ${p.value.toFixed(2)} wins lost (middle of ${RUNS} runs)</title></circle>\n`
})
 
// Labels for the three zones of the story
const zone = (i, text) =>
  `<text x="${x(i)}" y="${TOP + 4}" text-anchor="middle" font-size="12" fill="${INK}">${text}</text>\n`
svg += zone(1, 'Too little: stuck')
svg += zone(4.5, 'Sweet spot')
svg += zone(8.5, 'Too much: keeps re-testing')
 
const file = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" font-family="${FONT}" role="img" aria-labelledby="title">
<title id="title">Wins lost by benefit-of-the-doubt bonus size</title>
<rect width="100%" height="100%" fill="${SURFACE}"/>
<text x="24" y="30" font-size="18" font-weight="500" fill="${INK}">A little benefit of the doubt goes a long way</text>
${svg}<text x="24" y="${HEIGHT - 14}" font-size="11" fill="${MUTED}">Classic learner, middle of ${RUNS} runs per bonus size. Grey lines: the Claude captains (shirt runs), who were given no bonus.</text>
</svg>
`
 
mkdirSync('charts', { recursive: true })
writeFileSync('charts/doubt-curve.svg', file)
console.log('Saved charts/doubt-curve.svg')
console.table(points.map((p) => ({ bonus: p.bonus, 'wins lost': p.value.toFixed(2) })))
 