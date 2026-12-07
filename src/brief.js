// Reads everything the user has typed and extracts a "project brief":
// product, budget, city, scale, premises, model, customers.
// Used by the chat side panel and by the built-in guide (localAI.js).

export const TOPICS = [
  ['Coconut-based biscuits', /coconut|biscuit|cookie|bakery/i],
  ['Millet snack packs', /millet|ragi|jowar|bajra|snack|namkeen|chips/i],
  ['EV controller PCB assembly', /\bev\b|electric (vehicle|scooter|bike)|controller|pcb|electronic/i],
  ['Solar junction box components', /solar|junction box|renewable/i],
  ['Compostable food packaging', /compostable|packag|pouch|carton|container/i],
  ['Plastic recycling pellets', /recycl|pellet|plastic scrap|granule/i],
  ['Industrial gaskets and seals', /gasket|seals?\b|rubber/i],
  ['Spice blending and export packs', /spice|masala|blend/i],
]

const CITIES = ['Pune', 'Mumbai', 'Nashik', 'Nagpur', 'Thane', 'Aurangabad', 'Kolhapur', 'Delhi', 'Noida', 'Gurgaon', 'Bengaluru', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Surat', 'Jaipur', 'Kochi', 'Coimbatore', 'Indore', 'Lucknow', 'Maharashtra', 'Gujarat', 'Karnataka', 'Tamil Nadu', 'Kerala', 'Telangana', 'Rajasthan', 'Punjab']
const CITY_RX = new RegExp('\\b(' + CITIES.join('|') + ')\\b', 'i')

export const fmtL = n => n >= 100 ? '₹' + (n / 100).toFixed(n % 100 ? 1 : 0) + ' crore' : '₹' + (Math.round(n * 10) / 10) + ' lakh'

// "₹25 lakh", "25 lakhs", "2 crore", "50k" -> value in lakh
export function money(t) {
  const m = String(t).match(/(?:₹|rs\.?\s*|inr\s*)?(\d+(?:[.,]\d+)?)\s*(lakhs?|lacs?|lk|l\b|crores?|cr\b|k\b|thousand)/i)
  if (!m) return null
  const n = parseFloat(m[1].replace(',', '.')), u = m[2].toLowerCase()
  return /^cr/.test(u) ? n * 100 : /^(k|thousand)/.test(u) ? n / 100 : n
}

export const topicOf = t => (TOPICS.find(([, r]) => r.test(t)) || [])[0]

function scaleOf(t) {
  const m = String(t).match(/(\d[\d,]*(?:\.\d+)?)\s*(kg|kgs|tons?|tonnes?|packets?|packs?|units?|pieces|pcs|boxes|litres?)\b\s*(?:\/|per|a|each|in a)?\s*(day|month|hour|year|batch)?/i)
  if (!m) return null
  const n = parseFloat(m[1].replace(/,/g, '')), unit = m[2].toLowerCase().replace(/s$/, '').replace(/^tonne$/, 'ton'), per = (m[3] || 'month').toLowerCase()
  let kgMonth = null
  if (/^(kg)$/.test(unit) || unit === 'ton') {
    const kg = unit === 'ton' ? n * 1000 : n
    kgMonth = per === 'day' ? kg * 26 : per === 'year' ? kg / 12 : per === 'hour' ? kg * 8 * 26 : kg
  }
  return { n, unit, per, label: `${n.toLocaleString('en-IN')} ${unit}${n === 1 || unit === 'kg' ? '' : 's'} per ${per}`, kgMonth }
}

const GENERIC = /^(a|an|the|my|some|something|business|new business|any|it|this|that|one|product|products|company|brand|unit|factory|plant|manufacturing)$/i
const STOP = '(?:in|at|with|under|for|using|from|near|within|upto|up to|of ₹|budget|where|which|that|and then|but|so that|because)'
const PRODUCT_RX = new RegExp(
  '(?:manufactur(?:e|ing)|produc(?:e|ing)|mak(?:e|ing)|assembl(?:e|ing)|start(?:ing)?|launch(?:ing)?|open(?:ing)?|set ?up|build(?:ing)?)\\s+' +
  '(?:a |an |the |my |our |new )*(?:(?:business|brand|company|unit|factory|plant|startup)\\s+(?:of|in|for|to (?:make|produce))\\s+)?' +
  '([a-z0-9][a-z0-9 \\-/&]{2,48}?)(?=\\s+' + STOP + '\\b|\\s+(?:business|brand|company|unit|factory|plant|startup|manufacturing|industry)\\b|[,.?!;₹]|\\s*$)', 'i')

function productOf(t) {
  const known = topicOf(t)
  if (known) return known
  const m = String(t).match(PRODUCT_RX)
  if (!m) return null
  let p = m[1].trim().replace(/\s+/g, ' ')
  p = p.replace(/\b(business|brand|company|unit|factory|plant|startup)$/i, '').trim()
  if (p.length < 3 || GENERIC.test(p) || /^(a |an |the )?(business|manufacturing)/i.test(p)) return null
  return p
}

const PREM = [[/no (premises|space|shed|land|factory)|don.?t have (a )?(premises|space|shed|land|factory)|yet to (find|get)/i, 'none yet'], [/rent(ed)?|lease|midc|industrial (estate|shed|area)/i, 'rented'], [/own (premises|shed|factory|land|space|unit|building)|have (a )?(space|shed|land|unit|factory|premises)/i, 'own']]
const MODEL = [[/own manufactur/i, 'own manufacturing'], [/contract manufactur|third.?party|outsourc/i, 'contract manufacturing'], [/private.?label|white.?label/i, 'private label'], [/hybrid/i, 'hybrid'], [/trading|resell/i, 'trading']]
const CUST = [[/supermarket|modern trade|retail chain/i, 'modern trade'], [/distributor|wholesale/i, 'distributors'], [/hotel|cafe|restaurant|canteen|institution/i, 'hotels and institutions'], [/online|d2c|direct.to.consumer|amazon|e-?commerce/i, 'online'], [/kirana|retail|general store/i, 'retail'], [/oem|b2b/i, 'B2B / OEM'], [/export/i, 'export']]

const pick = (arr, txt) => (arr.find(([r]) => r.test(txt)) || [])[1] || null

// Latest value wins, so a user can change their mind later in the chat.
export function extract(users) {
  const b = { product: null, budget: null, city: null, scale: null, premises: null, model: null, customers: null }
  for (const t of users) {
    const p = productOf(t); if (p) b.product = p
    const m = money(t); if (m != null) b.budget = m
    const c = t.match(CITY_RX); if (c) b.city = c[1][0].toUpperCase() + c[1].slice(1).toLowerCase()
    const s = scaleOf(t); if (s) b.scale = s
    b.premises = pick(PREM, t) || b.premises
    b.model = pick(MODEL, t) || b.model
    b.customers = pick(CUST, t) || b.customers
  }
  if (b.city === 'Bangalore') b.city = 'Bengaluru'
  return b
}

export const MISSING = {
  budget: 'How much can you invest in total?',
  scale: 'What output do you want to start with (for example kg or packets per month)?',
  city: 'Which city or state will you set up in?',
  premises: 'Do you already have premises: own, rented or none yet?',
  model: 'Which model suits you: own manufacturing, contract manufacturing, private label or hybrid?',
  customers: 'Who will buy first: retail, distributors, hotels and cafes, online or export?',
}
export const LABEL = { product: 'Product', budget: 'Budget', city: 'Location', scale: 'Scale', premises: 'Premises', model: 'Model', customers: 'Customers' }

export const isIndic = t => /[\u0900-\u097F]/.test(t) || /\b(mala|malaa|karaycha|karaychay|karaych|kasa|kashi|kiti|aahe|ahe|pahije|pahijet|sang|sanga|mhanje|kharch|suru|vyavsay|vyapar|dhanda|kay|kuthe|konta|lagel|lagtat|hava|chahiye|kaise|kitna|karna)\b/i.test(t)
