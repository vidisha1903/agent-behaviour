import { spawnSync } from 'node:child_process'

// Which Claude model the captains use. 'haiku', 'sonnet' or 'opus'.
const MODEL = 'sonnet'

// Sends one message to Claude through Claude Code's script mode,
// using your Claude Pro plan, and returns Claude's answer as text.
export function askClaude(instructions, message) {
  const result = spawnSync(
    'claude',
    [
      '-p', // script mode: answer once, then stop
      '--model', MODEL,
      '--system-prompt', instructions, // who Claude is in this conversation
      '--tools', '', // no tools: it can only think and answer
      '--max-turns', '1',
      '--no-session-persistence', // don't save these chats to your history
      '--output-format', 'json',
    ],
    { input: message, encoding: 'utf8' } // the message goes in through "stdin"
  )

  if (result.error) {
    throw new Error('Could not start Claude Code: ' + result.error.message)
  }
  if (result.status !== 0) {
    throw new Error('Claude Code failed: ' + result.stderr)
  }

  const reply = JSON.parse(result.stdout)
  return reply.result
}