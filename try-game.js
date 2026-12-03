import { playGame } from './court.js'

const result = playGame(['P1', 'P2', 'P3', 'P4', 'P5'])

console.table(result.performances)
console.log('Our total:', result.teamTotal, '| House total:', result.houseTotal)
console.log('Won?', result.won)
console.log('True win chance:', Math.round(result.chance * 100) + '%')