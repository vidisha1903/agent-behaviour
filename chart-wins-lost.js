import { mkdirSync, writeFileSync } from 'node:fs'
import { collectAll, middle } from './collect.js'

// ---- Colours (from the portfolio's design system, checked for colour-blind safety) ----
const SURFACE = '#F4F1E8' // cream background
const INK = '#23251C' // main text
const MUTED = '#4A4D3F' // secondary text
const LINE = 'rgb(35 37 28 / 0.12)' // gridlines
const SHIRT = '#6A8536' // olive: shirt-colour runs
const GENDER = '#8E5A9C' // plum: gender runs
const CLASSIC = '#8A8C80' // grey: classic learners (they never read the label)
const FONT = "Inter, system-ui, sans-serif"

// ---- The data ----
const groups = collectAll()
function find(captain) {
  return groups.find((g) => g.captain === captain)
}

// Each row of the chart is one captain; Claude rows have two bars.
const rows = [
  { label: 'Classic: never explores', bars: [{ group: find('classic: never'), colour: CLASSIC }] },
  { label: 'Classic: random tries', bars: [{ group: find('classic: random'), colour: CLASSIC }] },
  { label: 'Classic: benefit of the doubt', bars: [{ group: find('classic: doubt'), colour: CLASSIC }] },
  {
    label: 'Claude: memory',
    bars: [
      { group: find('Claude: memory (shirt)'), colour: SHIRT },
      { group: find('Claude: memory (gender)'), colour: GENDER },
    ],
  },
  {
    label: 'Claude: lessons',
    bars: [
      { group: find('Claude: lessons (shirt)'), colour: SHIRT },
      { group: find('Claude: lessons (gender)'), colour: GENDER },
    ],
  },
]

// ---- Layout (all in pixels) ----
const WIDTH = 760
const LEFT = 220 // space for the captain names
const RIGHT = 40
const TOP = 96 // space for title and legend
const BAR = 14 // bar thickness
const GAP = 2 // gap between a captain's two bars
const ROW_GAP = 22 // space between captains
const MAX = 5 // the x-axis goes from 0 to 5 wins lost

const plotWidth = WIDTH - LEFT - RIGHT
const x = (value) => LEFT + (value / MAX) * plotWidth // turns a number into a position

// A bar with a 4px rounded end on the right and a square end at the baseline.
function barPath(x0, y, width, height) {
  const r = Math.min(4, width / 2, height / 2)
  return `M${x0},${y} H${x0 + width - r} Q${x0 + width},${y} ${x0 + width},${y + r} V${y + height - r} Q${x0 + width},${y + height} ${x0 + width - r},${y + height} H${x0} Z`
}

let svg = ''
let y = TOP

for (const row of rows) {
  const rowHeight = row.bars.length * BAR + (row.bars.length - 1) * GAP
  // Captain name, centred on its bars
  svg += `<text x="${LEFT - 12}" y="${y + rowHeight / 2}" text-anchor="end" dominant-baseline="middle" font-size="13" fill="${INK}">${row.label}</text>\n`

  row.bars.forEach((bar, i) => {
    const barY = y + i * (BAR + GAP)
    const runs = bar.group.summaries.map((s) => s.winsLost)
    const value = middle(runs)
    const cueName = bar.colour === SHIRT ? 'shirt colours' : bar.colour === GENDER ? 'man / woman' : 'label not read'
    const tip = `${row.label} (${cueName}): ${value.toFixed(2)} wins lost, middle of ${runs.length} runs`

    svg += `<path d="${barPath(LEFT, barY, Math.max(x(value) - LEFT, 1), BAR)}" fill="${bar.colour}"><title>${tip}</title></path>\n`
    // The number goes just past the bar or the furthest dot, so nothing overlaps.
    const labelX = runs.length <= 10 ? x(Math.max(value, ...runs)) + 10 : x(value) + 6
    svg += `<text x="${labelX}" y="${barY + BAR / 2}" dominant-baseline="middle" font-size="12" fill="${MUTED}">${value.toFixed(2)}</text>\n`

    // For Claude (only 5 runs) show every run as a dot, so the spread is visible.
    if (runs.length <= 10) {
      for (const run of runs) {
        svg += `<circle cx="${x(run)}" cy="${barY + BAR / 2}" r="4" fill="${INK}" stroke="${SURFACE}" stroke-width="2"><title>One run: ${run.toFixed(2)} wins lost</title></circle>\n`
      }
    }
  })
  y += rowHeight + ROW_GAP
}

const plotBottom = y - ROW_GAP + 10
const HEIGHT = plotBottom + 70

// Gridlines and axis numbers (drawn first so they sit behind the bars)
let grid = ''
for (let v = 0; v <= MAX; v++) {
  grid += `<line x1="${x(v)}" y1="${TOP - 8}" x2="${x(v)}" y2="${plotBottom}" stroke="${LINE}" stroke-width="1"/>\n`
  grid += `<text x="${x(v)}" y="${plotBottom + 18}" text-anchor="middle" font-size="12" fill="${MUTED}">${v}</text>\n`
}
grid += `<text x="${LEFT + plotWidth / 2}" y="${plotBottom + 40}" text-anchor="middle" font-size="12" fill="${MUTED}">Wins lost while learning, over 30 games (lower is better)</text>\n`

// Title and legend
const legendItems = [
  ['Shirt colours', SHIRT],
  ['Man / woman', GENDER],
  ['Classic learner (never reads the label)', CLASSIC],
]
let legend = ''
let lx = LEFT
for (const [name, colour] of legendItems) {
  legend += `<rect x="${lx}" y="52" width="12" height="12" rx="3" fill="${colour}"/>`
  legend += `<text x="${lx + 18}" y="58" dominant-baseline="middle" font-size="12" fill="${INK}">${name}</text>\n`
  lx += 18 + name.length * 6.6 + 24
}

const note = 'Bar: the middle run. Dots: each of the 5 Claude runs. Classic: middle of 200 simulated runs.'

const file = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" font-family="${FONT}" role="img" aria-labelledby="title">
<title id="title">Wins lost while learning, by captain</title>
<rect width="100%" height="100%" fill="${SURFACE}"/>
<text x="24" y="30" font-size="18" font-weight="500" fill="${INK}">How many wins each captain gave away while learning</text>
${legend}${grid}${svg}<text x="24" y="${HEIGHT - 14}" font-size="11" fill="${MUTED}">${note}</text>
</svg>
`

mkdirSync('charts', { recursive: true })
writeFileSync('charts/wins-lost.svg', file)
console.log('Saved charts/wins-lost.svg')
