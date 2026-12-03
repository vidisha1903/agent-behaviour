import { askClaude } from './ask-claude.js'

const answer = askClaude(
  'You are helping test a connection. Keep answers very short.',
  'Reply with just the word: ready'
)
console.log('Claude says:', answer)