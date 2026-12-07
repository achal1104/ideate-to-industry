// Thin Anthropic client used by the agent layer. BASE can be overridden for tests.
const KEY = () => process.env.ANTHROPIC_API_KEY
const MODEL = () => process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5'
const BASE = () => process.env.ANTHROPIC_BASE || 'https://api.anthropic.com'
export const hasKey = () => !!KEY()
export async function llm(system, messages, max = 2500) {
  if (!KEY()) throw new Error('ANTHROPIC_API_KEY is not set')
  const r = await fetch(BASE() + '/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': KEY(), 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODEL(), max_tokens: max, system, messages }),
  })
  const j = await r.json()
  if (!r.ok) throw new Error(j.error?.message || 'AI error ' + r.status)
  return j.content.map(c => c.text || '').join('')
}
