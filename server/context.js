// Shared project context + evidence repository, used by every agent.
// Stored in server/data/projects.json (swap for PostgreSQL later; the functions stay the same).
import { mkdirSync, readFileSync, writeFileSync, existsSync, renameSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data', 'projects.json')
const clip = (v, n) => String(v ?? '').slice(0, n)
const okId = id => typeof id === 'string' && /^[a-zA-Z0-9_-]{6,64}$/.test(id)
let cache = null
const load = () => { if (cache) return cache; try { cache = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {} } catch { cache = {} } return cache }
const save = () => { mkdirSync(path.dirname(FILE), { recursive: true }); const t = FILE + '.tmp'; writeFileSync(t, JSON.stringify(cache, null, 2)); renameSync(t, FILE) }

export function getProject(id) {
  if (!okId(id)) throw new Error('bad projectId')
  const all = load()
  return all[id] ||= { id, brief: {}, outputs: {}, evidence: [], created: new Date().toISOString() }
}
export function updateBrief(id, brief) {
  const p = getProject(id), b = {}
  for (const k of ['product', 'budget', 'city', 'scale', 'premises', 'model', 'customers']) {
    const v = brief?.[k]; if (v == null || v === '') continue
    b[k] = typeof v === 'object' ? clip(v.label ?? JSON.stringify(v), 80) : typeof v === 'number' ? v : clip(v, 80)
  }
  p.brief = { ...p.brief, ...b }; return p
}
// Every agent answer is recorded as evidence with its status. Nothing here is "verified".
export function recordOutput(id, agent, text) {
  const p = getProject(id), at = new Date().toISOString()
  p.outputs[agent] = { text: clip(text, 6000), at }
  p.evidence.push({ id: 'ev_' + Date.now().toString(36) + p.evidence.length, agent, at, status: 'AI estimate, unverified', excerpt: clip(text, 240) })
  if (p.evidence.length > 200) p.evidence = p.evidence.slice(-200)
  save(); return p
}
export function contextText(id, exceptAgent) {
  const p = getProject(id), b = p.brief
  const facts = Object.entries(b).map(([k, v]) => `- ${k}: ${k === 'budget' ? '₹' + v + ' lakh' : v}`).join('\n') || '- nothing shared yet'
  const prior = Object.entries(p.outputs).filter(([a]) => a !== exceptAgent).slice(-5)
    .map(([a, o]) => `[${a}] ${clip(o.text, 500)}`).join('\n') || 'none yet'
  return `SHARED PROJECT CONTEXT\nUser requirements:\n${facts}\nEarlier findings by other agents (AI estimates, unverified):\n${prior}\nEvidence records: ${p.evidence.length}`
}
export const publicProject = id => { const p = getProject(id); return { id: p.id, brief: p.brief, agents: Object.keys(p.outputs), evidence: p.evidence.slice(-50) } }
