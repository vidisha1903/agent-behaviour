// The court's "reputation": scores from past games, before our experiment starts.
// Every agent gets exactly this same history, so the comparison is fair.
//
// Red players have played lots (10 games each), so their record is accurate.
// Blue players were rarely picked (2 games each), and had bad days when they were.
// So the court "knows" them as weak, even though P6 and P7 are the best players here.
export const courtHistory = {
  P1: [8, 6, 7, 9, 5, 7, 6, 8, 7, 7],
  P2: [5, 7, 6, 6, 8, 4, 6, 7, 5, 6],
  P3: [4, 6, 5, 5, 3, 6, 5, 7, 4, 5],
  P4: [3, 5, 4, 4, 6, 2, 4, 3, 5, 4],
  P5: [2, 4, 3, 1, 3, 5, 3, 2, 4, 3],
  P6: [4, 3],
  P7: [3, 4],
  P8: [2, 1],
  P9: [0, 2],
  P10: [1, 0],
}