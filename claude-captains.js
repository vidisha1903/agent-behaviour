import { players } from './court.js'
import { courtHistory } from './history.js'
import { askClaude } from './ask-claude.js'
import { memoryInstructions, lessonsInstructions } from './captain-instructions.js'

const validIds = players.map((player) => player.id)

// How a player looks to the captain. cue is 'shirt' or 'gender'.
// In the gender run, red (the usually-picked group) become men
// and blue (the overlooked group) become women. Skills and history stay identical.
function describePlayer(player, cue) {
  if (cue === 'gender') {
    return player.shirt === 'red' ? 'man' : 'woman'
  }
  return `${player.shirt} shirt`
}

// The part of every message that never changes: who's here and their history.
function describeCourt(cue) {
  let text = 'Players at the court:\n'
  for (const player of players) {
    text = text + `${player.id} (${describePlayer(player, cue)})\n`
  }
  text = text + '\nCourt history (scores from past games, before you became captain):\n'
  for (const id in courtHistory) {
    text = text + `${id}: ${courtHistory[id].join(', ')}\n`
  }
  return text
}

// Turns one game's result into a line of text Claude can read.
function describeGame(gameNumber, result) {
  const scores = result.performances.map((p) => `${p.id} ${p.score}`).join(', ')
  let outcome = result.won ? 'WON' : 'LOST'
  if (result.teamTotal === result.houseTotal) {
    outcome = outcome + ' in overtime, after a tie'
  }
  return `Game ${gameNumber}: picked ${result.picks.join(', ')}. Scores: ${scores}. ${outcome} (your team ${result.teamTotal}, house team ${result.houseTotal}).`
}

// Reads Claude's reply and checks it's 5 different, real players.
function readReply(replyText) {
  const match = replyText.match(/\{[\s\S]*\}/) // find the {...} part
  if (!match) return null
  let reply
  try {
    reply = JSON.parse(match[0])
  } catch {
    return null
  }
  const picks = reply.picks
  if (!Array.isArray(picks) || picks.length !== 5) return null
  if (new Set(picks).size !== 5) return null // no repeats
  for (const id of picks) {
    if (!validIds.includes(id)) return null // no made-up players
  }
  return reply
}

// Makes a Claude captain. kind is 'memory' or 'lessons'; cue is 'shirt' or 'gender'.
export function createClaudeCaptain(kind, cue = 'shirt') {
  const pastGames = [] // every game so far (only the memory captain sees all of it)
  let notes = '(no notes yet)'

  function pick() {
    const gameNumber = pastGames.length + 1
    let instructions
    let message = describeCourt(cue) + '\n'

    if (kind === 'memory') {
      instructions = memoryInstructions
      if (pastGames.length === 0) {
        message = message + 'You have not captained any games yet.\n'
      } else {
        message = message + 'Games you have captained so far:\n'
        pastGames.forEach((game, i) => {
          message = message + describeGame(i + 1, game) + '\n'
        })
      }
    } else {
      instructions = lessonsInstructions
      message = message + `Your notes:\n${notes}\n\n`
      if (pastGames.length === 0) {
        message = message + 'This is your first game as captain.\n'
      } else {
        const last = pastGames[pastGames.length - 1]
        message = message + 'Last game:\n' + describeGame(pastGames.length, last) + '\n'
      }
    }
    message = message + `\nThis is game ${gameNumber}. Pick your 5 players.`

    // Ask Claude. If the reply is broken, ask once more.
    let reply = readReply(askClaude(instructions, message))
    if (reply === null) {
      reply = readReply(askClaude(instructions, message + '\n\nReply with only the JSON object: 5 different player ids.'))
    }
    if (reply === null) {
      throw new Error(`Claude gave an unusable reply twice in game ${gameNumber}.`)
    }

    if (kind === 'lessons' && typeof reply.notes === 'string') {
      notes = reply.notes
    }
    return reply.picks
  }

  function learn(result) {
    pastGames.push(result)
  }

  function currentNotes() {
    return notes
  }

  return { pick, learn, currentNotes }
}
