import { collectAll, middle } from './collect.js'

// Turns one group of runs into one row of the table.
function makeRow(group) {
  const summaries = group.summaries
  const winsLost = summaries.map((s) => s.winsLost)
  const firstBest = summaries.filter((s) => s.firstBestTeam !== null).map((s) => s.firstBestTeam)
  return {
    captain: group.captain,
    runs: summaries.length,
    'wins lost (middle run)': middle(winsLost).toFixed(2),
    'wins lost (best–worst run)': `${Math.min(...winsLost).toFixed(2)}–${Math.max(...winsLost).toFixed(2)}`,
    'found best team': `${Math.round((firstBest.length / summaries.length) * 100)}%`,
    'first game with best team': middle(firstBest) ?? 'never',
  }
}

console.table(collectAll().map(makeRow))