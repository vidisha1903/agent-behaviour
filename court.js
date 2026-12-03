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

console.log('Players at the court today:', players.length)
console.table(players)