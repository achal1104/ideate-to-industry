// Built-in guide used when the AI server is not running.
// It does NOT use one template. For every message it:
//   1. reads the whole conversation and extracts the project brief (product, budget, city, scale...)
//   2. works out what the latest message is: small talk, idea discovery, a new idea, one or more specific questions, or an answer to my earlier question
//   3. answers exactly that, using the user's own product, city, budget and scale
// It never invents companies, phone numbers or vendor prices.
import { OPP, OCAT, OBUD, OINFO, ST } from './data.js'
import { extract, money, fmtL, MISSING, LABEL, isIndic } from './brief.js'

const A = (l, to) => ({ l, to })
const bl = a => a.map(x => '- ' + x).join('\n')
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s
const low = s => s && !/^[A-Z]{2,}/.test(s) ? s[0].toLowerCase() + s.slice(1) : s

// Extra product knowledge for the sample industries (general starting points, not quotes).
const KB = {
  'Coconut-based biscuits': { process: ['Weigh and mix dough (flour, fat, sugar, coconut)', 'Rest and sheet or form the dough', 'Bake in a tunnel or batch oven', 'Cool on a conveyor', 'Inspect, weigh and pack in pouches or cartons', 'Batch-code and store'], people: ['Production supervisor', 'Machine operators and helpers', 'Packing staff', 'Quality checker', 'Store and dispatch', 'Sales or distributor manager'], pack: 'Printed laminated pouches (moisture barrier matters for shelf life), outer cartons, and batch coding. Decide pack sizes early because they drive machine choice.', compete: 'Established biscuit brands and many local bakeries. Differentiate on coconut quality, a clear health or taste claim, and price per pack.', demand: 'Everyday snack category with strong distributor and kirana reach. Start local, prove repeat purchase, then widen.', exportNote: 'Export needs longer shelf life, export-grade packaging and importer labelling rules. Treat it as phase two.' },
  'Millet snack packs': { process: ['Clean and grind or roast millets', 'Mix with seasonings or form the snack', 'Bake or fry', 'Season', 'Weigh and pack in nitrogen-flushed or barrier pouches'], people: ['Production supervisor', 'Operators', 'Packing staff', 'Quality checker', 'Sales lead'], pack: 'Barrier pouches, often nitrogen-flushed, to protect crispness.', compete: 'Large snack brands and a growing set of health-led startups.', demand: 'Health-led snacking is growing, and small batches are possible.', exportNote: 'Export is possible for ethnic and health stores, after FSSAI and importer norms are clear.' },
  'EV controller PCB assembly': { process: ['Incoming component inspection', 'Solder paste printing', 'Pick and place (SMT)', 'Reflow soldering', 'Inspection (visual or AOI)', 'Functional testing and programming', 'Conformal coating and packing'], people: ['Process engineer', 'SMT operators', 'Test technicians', 'Quality engineer', 'Purchase executive'], pack: 'ESD-safe trays and bags, labelled by batch and revision.', compete: 'Established EMS companies and imports. Win on speed, small-batch flexibility and local support.', demand: 'Demand follows EV makers and tier-1 suppliers. Customer qualification takes time.', exportNote: 'Possible later, but buyers will ask for certifications and traceability first.' },
  'Solar junction box components': { process: ['Mould or source enclosures', 'Assemble diodes, connectors and cables', 'Potting or sealing', 'Curing', 'Electrical and leak testing', 'Pack and label'], people: ['Production supervisor', 'Assembly operators', 'Test technician', 'Quality engineer'], pack: 'Cartons with anti-static and moisture protection, labelled per batch.', compete: 'Imports and established component makers. Price pressure is high, so cost control matters.', demand: 'Follows solar module manufacturing and installations.', exportNote: 'Buyers usually need standards-based test reports first.' },
  'Compostable food packaging': { process: ['Select material (compostable resin or paper board)', 'Extrude film or form board', 'Print', 'Convert (cut, form, seal)', 'Test and pack'], people: ['Production supervisor', 'Machine operators', 'Quality technician', 'Sales manager'], pack: 'Your product is the packaging. Plan for storage, since some materials are sensitive to heat and humidity.', compete: 'Plastic and paper packaging makers, plus a few compostable specialists.', demand: 'Food-service and brands wanting plastic alternatives. Price is the main barrier.', exportNote: 'Export buyers ask for compostability certificates.' },
  'Plastic recycling pellets': { process: ['Collect and sort scrap', 'Shred', 'Wash and dry', 'Extrude and filter', 'Pelletise', 'Test, bag and store'], people: ['Plant supervisor', 'Sorting labour', 'Machine operators', 'Lab or quality person'], pack: 'Woven or HDPE bags, labelled by polymer grade.', compete: 'Many small recyclers. Quality consistency is the differentiator.', demand: 'Moulders buy steady volumes of recycled granules.', exportNote: 'Check rules on plastic-waste products before exporting.' },
  'Industrial gaskets and seals': { process: ['Cut or mould rubber and sheet material', 'Trim and inspect', 'Test dimensions and hardness', 'Pack and label'], people: ['Production supervisor', 'Press operators', 'Quality inspector', 'Sales engineer'], pack: 'Bagged and boxed by part number.', compete: 'Established seal makers and traders. Win on lead time and custom sizes.', demand: 'Repeat B2B demand across pumps, machines and pipelines.', exportNote: 'Possible once quality documents are in place.' },
  'Spice blending and export packs': { process: ['Clean raw spices', 'Grind', 'Blend to recipe', 'Optional sterilisation', 'Weigh and pack', 'Label and store'], people: ['Production supervisor', 'Grinding and blending operators', 'Packing staff', 'Quality checker', 'Export coordinator'], pack: 'Barrier pouches or jars with batch coding. Export packs need destination-specific labels.', compete: 'Large spice brands and many regional blenders. Private label and niche blends help.', demand: 'Strong supply base and export interest.', exportNote: 'Export needs an import-export code, destination food-safety rules and documentation.' },
}

const INTENTS = [
  ['raw', /raw material|\bbom\b|bill of material|ingredient|materials? (needed|required|list)|input material|kaccha maal|kachcha maal|कच्चा माल/i],
  ['machinery', /machin|equipment|factory (set|layout)|production line|plant (and|&)|what (do i|should i) buy|yantra|मशीन/i],
  ['licence', /licen[cs]e|fssai|registration|\bgst\b|udyam|permit|compliance|certif|approval|परवाना/i],
  ['cost', /invest(ment)?\b|\bcost|profit|margin|break.?even|capex|budget split|payback|financ|revenue|working capital|kharch|kiti (paise|kharch|lagel)|price (per|of)|selling price|how much|nafa|naphe/i],
  ['buyers', /buyers?\b|customers?\b|who (will|can) buy|sell to|\bleads?\b|find (me )?(some )?distributors|distributors? (for|near|in)|supermarket|kon (vikat|ghenar)/i],
  ['suppliers', /supplier|vendor|where (to|can i) (buy|source|get)|sourcing|\boem\b|contract manufacturer|manufacturers? (for|of|in)/i],
  ['consultants', /consultant|chartered|\bca\b|lawyer|legal|laborator|r&d|designer|agency/i],
  ['marketing', /marketing|promot|social media|go.to.market|branding|sales strategy|how (to|do i) sell/i],
  ['packaging', /packag|pouch|label(l)?ing|shelf life/i],
  ['manpower', /manpower|staff|workers?|employees?|labou?r|hiring|team size/i],
  ['process', /manufacturing process|production process|how (is|are|do|to) .*(made|make|manufactured|produced)|process flow|workflow/i],
  ['timeline', /timeline|how long|how many (weeks|months)|schedule|roadmap|steps to start|where do i start|what (are|is) the (first )?steps?/i],
  ['funding', /loan|funding|finance (my|the)|subsid|pmegp|mudra|bank|investor|grant|scheme/i],
  ['export', /\bexport|\bimport\b|import substit/i],
  ['models', /business model|contract manufactur.*(vs|or|compare)|private.?label.*(vs|or)|own manufactur.*(vs|or)|compare.*model|which model/i],
  ['risk', /\brisks?\b|challenge|problem|downside|what can go wrong/i],
  ['demand', /demand|market (size|potential|research)|competit|trend|is (it|this) (a )?(good|viable|profitable)|worth (it|starting)/i],
  ['report', /\breport\b|feasibility|business plan|full plan|\bdpr\b/i],
  ['quotes', /contact (\d+ |the |these |all )?(vendor|supplier|compan)|send (an )?enquir|quotation|\bquote|rfq|follow.?up|compare (price|quot|supplier)|place (an )?order|pay(ment)? to/i],
]
const DISCOVER = /suggest|recommend|ideas?\b|opportunit|which business|what business|best business|businesses|low.?investment|trending|growing|show me (some )?business|konta (vyavsay|dhanda)|कोणता (व्यवसाय|धंदा)/i

const detect = lc => INTENTS.map(([id, rx]) => { const m = lc.match(rx); return m ? [id, m.index] : null }).filter(Boolean).sort((a, b) => (a[0] === 'quotes' ? -1 : b[0] === 'quotes' ? 1 : a[1] - b[1])).map(x => x[0])

const chipsFor = used => [['raw', 'Raw materials needed'], ['machinery', 'Machinery needed'], ['licence', 'Licences needed'], ['cost', 'Budget split'], ['buyers', 'Who will buy it?'], ['timeline', 'Timeline to launch']]
  .filter(([id]) => !used.includes(id)).slice(0, 3).map(x => x[1])

const ctxLine = c => [c.product && `**${low(c.product)}**`, c.city, c.budget != null && fmtL(c.budget), c.scale && c.scale.label].filter(Boolean).join(' · ')

// ---------- answers per intent ----------
function ans(id, c) {
  const P = c.product, K = KB[P], I = OINFO[P], pname = P ? low(P) : 'your product', T = P ? ` for ${pname}` : ''
  const known = !!I
  switch (id) {
    case 'raw': {
      if (P === 'Coconut-based biscuits') {
        const out = c.scale?.kgMonth || 4000, f = x => Math.round(out * x).toLocaleString('en-IN')
        const rows = [['Wheat flour', 'Biscuit base', .40], ['Sugar', 'Sweetening', .15], ['Edible oil / fat', 'Texture', .14], ['Desiccated coconut', 'Formulation', .08], ['Coconut powder', 'Main flavour', .06], ['Milk powder', 'Formulation', .03], ['Packaging film', 'Packaging', .015], ['Baking powder, salt, additives', 'Leavening, flavour', .015]]
        return `**Raw materials for coconut biscuits** at **${out.toLocaleString('en-IN')} kg/month**${c.scale?.kgMonth ? '' : ' (assumed; tell me your output and I will rescale)'}:\n\n| Material | Role | Share | kg/month |\n|---|---|---|---|\n${rows.map(r => `| ${r[0]} | ${r[1]} | ${+(r[2] * 100).toFixed(1)}% | ${f(r[2])} |`).join('\n')}\n\nShares are illustrative. Your recipe from a food technologist sets the real ratios. Prices come only from supplier quotations.`
      }
      if (known) return `**Typical raw materials${T}:**\n${bl(I.mats.split(/,\s*/).map(cap))}\n\n${c.scale ? `At ${c.scale.label}, quantities` : 'Quantities'} depend on the recipe or design and on wastage. ${c.scale ? 'Share your product spec and I will turn this into monthly quantities.' : 'Tell me the monthly output and I will estimate a procurement list.'} Real prices come only from supplier quotations.`
      if (P) return `I do not have a verified material list for **${pname}** in built-in mode, and I will not guess one. Here is how the bill of materials is built:\n1. **Product spec:** dimensions, grade, recipe or design drawing\n2. **Input per unit:** weight or count of each material for one finished unit\n3. **Wastage:** add the expected loss per step\n4. **Monthly need** = input per unit × wastage × monthly output\n5. **Group** into main materials, secondary materials, packaging and consumables\n\nSend me the product spec and monthly output and I will build the table. With the AI server connected I can draft the whole list for you.`
      return 'Which product do you want a bill of materials for, and what monthly output do you plan? For example: “raw materials for millet snack packs, 3,000 kg a month”.'
    }
    case 'machinery': {
      if (known) return `**Typical machinery${T}:**\n${bl(I.mach.split(/,\s*/).map(cap))}\n\n**Plan alongside:** factory layout and material flow, power and water load, raw-material and finished-goods storage, quality-control corner, and manpower.\n**Specs to confirm with every vendor:** output per hour, power load, floor space, installation and after-sales support.${c.budget != null ? `\n\nWith ${fmtL(c.budget)}, machinery is usually the biggest single block (roughly ${fmtL(c.budget * .35)} to ${fmtL(c.budget * .45)} as a rule of thumb). Consider refurbished or semi-automatic lines for a first phase.` : ''}\n\nPrices only come from quotations.`
      if (P) return `For **${pname}**, machinery follows the process. Typical blocks to specify:\n${bl(['Material preparation (cleaning, cutting, grinding or mixing)', 'Core forming or processing step', 'Finishing (drying, curing, surface treatment)', 'Inspection and testing equipment', 'Packing and labelling', 'Utilities (power backup, compressed air, water)'])}\n\nTell me the **output per hour or per day** and the process steps and I will name the machines to ask vendors about. I will not quote prices or invent vendors.`
      return 'Which product are you making, and what daily or monthly output? Machinery depends on both.'
    }
    case 'licence': {
      const mh = /pune|mumbai|nashik|nagpur|thane|aurangabad|kolhapur|maharashtra/i.test(c.city || '')
      return `**Registrations to check${T}${c.city ? ' in ' + c.city : ''}:**\n- **Business entity:** private limited, LLP or proprietorship\n- **GST** and **Udyam** (MSME) registration\n${known ? `- **Specific to this product:** ${I.lic}\n` : P ? `- **Product-specific:** depends on the product category, so ask a consultant which standards or licences apply to ${pname}\n` : ''}- **Premises:** factory or trade permissions and local body approvals${mh ? '. In Maharashtra, industrial plots and sheds are commonly in MIDC estates' : ''}\n- **Environment:** pollution-control consent if your process needs it\n- **Brand:** trademark for your name and logo\n\nRules vary by state and product. Confirm with a qualified consultant before you commit money.`
    }
    case 'cost': {
      const b = c.budget
      const split = b != null ? `\n\n**Indicative split of ${fmtL(b)}** (rule of thumb, not a quote):\n\n| Block | Share | Amount |\n|---|---|---|\n| Machinery and equipment | 35–45% | ${fmtL(b * .35)} – ${fmtL(b * .45)} |\n| Premises deposit and fit-out | 10–15% | ${fmtL(b * .10)} – ${fmtL(b * .15)} |\n| Licences, branding, launch | 10–15% | ${fmtL(b * .10)} – ${fmtL(b * .15)} |\n| Working capital | 25–35% | ${fmtL(b * .25)} – ${fmtL(b * .35)} |` : '\n\nTell me your total budget and I will split it across machinery, premises, launch and working capital.'
      return `**How the numbers work${T}:**\n- **Net realisation per unit** = MRP − retailer margin − distributor margin\n- **Contribution per unit** = net realisation − variable cost (materials, packing, direct labour)\n- **Break-even units per month** = fixed costs (rent, salaries, utilities, loan EMI) ÷ contribution per unit\n- **Payback** = initial investment ÷ monthly profit${split}\n\nI cannot promise profit. For real figures I need monthly volume, selling price, material cost per unit, labour, rent and utilities. Put them in the **Financial planner** and test conservative, base and optimistic cases.`
    }
    case 'buyers': {
      const foodish = !P || /biscuit|snack|spice|food|millet/i.test(P)
      const list = foodish ? ['Grocery distributors and wholesalers', 'Kirana and general stores', 'Supermarkets and retail chains', 'Hotels, cafes and restaurants', 'Corporate canteens and institutional buyers', 'Online grocery platforms', 'Private-label brands', 'Export distributors'] : ['OEMs and tier-1 suppliers', 'Assemblers and system integrators', 'Distributors and trading companies', 'Government and utility projects', 'Contract-manufacturing buyers', 'Export buyers']
      return `**Likely buyers${T}${c.city ? ' around ' + c.city : ''}:**\n${bl(list)}\n\nStart with **two or three** segments, not all. Buyers & CRM keeps each lead's source and outreach status. Real buyer names must come from public sources and your own research. I will not make them up.`
    }
    case 'suppliers':
      return `**Finding suppliers${T}:**\n${known ? `- Materials to source: ${I.mats}\n` : ''}- Every supplier record on the platform shows its **source**, a **status** and a **last-verified date**\n- Status ladder: ${ST.join(' → ')}\n- A company is never called verified without evidence\n\n**What to put in your enquiry:** exact specification, monthly quantity, delivery location${c.city ? ' (' + c.city + ')' : ''}, and a request for price, MOQ, GST, transport, delivery time, payment terms, samples, certifications and capacity.\n\nI do not invent company names. The Suppliers screen shows sample records until real sources are connected.`
    case 'consultants':
      return `**Consultants you will likely need${T}:**\n${bl(['Business setup and company registration', 'Chartered accountant (GST, books, tax)', ...(/biscuit|snack|spice|food|millet/i.test(P || '') ? ['FSSAI and food-licensing consultant', 'Food technologist or R&D lab for recipe trials'] : ['Product development and testing lab']), 'Factory layout and installation', 'Packaging and brand designer', 'Legal (contracts, trademark)'])}\n\nAsk for references and check credentials before hiring.`
    case 'marketing':
      return `**Go-to-market${T}${c.city ? ' in ' + c.city : ''}:**\n1. **Position** on one clear promise (taste, health, price, origin or reliability)\n2. **Pick two channels first**${c.customers ? ` (you mentioned ${c.customers})` : ': distributors, modern trade, hotels and cafes, online or direct B2B'}\n3. **Price** so distributor and retailer margins still work\n4. **Sample** a few buyers and record feedback before scaling\n5. **Track** every lead and order in the CRM${K?.compete ? '\n\n**Competition:** ' + K.compete : ''}`
    case 'packaging':
      return `**Packaging${T}:**\n${K ? K.pack : 'Choose packaging by what the product needs: protection, shelf life, handling and shelf appeal.'}\n\n**Decide early:** pack sizes, material, print design, labelling requirements (check rules for your category), and who supplies it. Packaging suppliers set minimum order quantities, so ask for MOQ and print-plate costs in your enquiry.`
    case 'manpower':
      return `**Manpower${T}:**\n${bl(K ? K.people : ['Production supervisor', 'Machine operators and helpers', 'Quality checker', 'Store and dispatch', 'Sales or purchase executive'])}\n\nHeadcount depends on output, shifts and how automated the line is. Tell me the daily output and shifts and I will tighten this.`
    case 'process':
      return K ? `**Process flow${T}:**\n${K.process.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nYour product developer will fix parameters (temperatures, times, ratios).` : `**Process flow${T}** depends on the product. The generic order is: material receiving and inspection → preparation → core processing or forming → finishing → inspection and testing → packing → storage and dispatch. Tell me the product details and I will map each step to machines and manpower.`
    case 'timeline':
      return `**Indicative timeline to launch${T}** (varies a lot by product and state):\n\n| Stage | Typical range |\n|---|---|\n| Validate demand, finalise model and budget | 2–4 weeks |\n| Company, GST, Udyam, licences | 2–6 weeks |\n| Premises, utilities and layout | 4–8 weeks |\n| Machinery order, delivery, installation | 6–12 weeks |\n| Product trials and first batches | 3–6 weeks |\n| Supplier and buyer set-up, launch | in parallel |\n\nMany stages overlap. The **Roadmap** screen turns this into tasks with dependencies.`
    case 'funding':
      return `**Funding options to explore${T}:**\n- Your own capital and family or partner money\n- Bank term loan and working-capital limit (banks will ask for a project report, quotations and your margin money)\n- Government-backed schemes such as **PMEGP** and **MUDRA** loans, where eligible. Check current eligibility, limits and subsidy rules on the official portals or with a bank\n- Angel or private investors, if the idea can scale\n\nBanks like a clear report with quotations. Generate the **Report** and attach real vendor quotes. I cannot confirm your eligibility.`
    case 'export':
      return `**Export and import angle${T}:**\n${K?.exportNote ? K.exportNote + '\n\n' : ''}- For **export**: get an import-export code, check destination-country product and labelling rules, and start with one market\n- For **import substitution**: look at what India imports in your category, then check whether you can match quality and cost locally\n\nI cannot quote live trade figures here. With the AI server connected I can research current import data.`
    case 'models':
      return `**Four ways to start${T}:**\n\n| Model | Investment | Control | Margin | Main risk |\n|---|---|---|---|---|\n| Own manufacturing | Highest | Full | Highest at scale | Capex and utilisation |\n| Contract manufacturing | Low | Medium | Lower | Dependence on partner |\n| Private-label production | Medium | Medium | Medium | Buyer concentration |\n| Hybrid | Medium | High | Medium to high | Running two set-ups |\n\n**How to choose:** limited budget or still testing demand → contract manufacturing first. Confident of volume and have premises → own manufacturing.${c.budget != null ? `\n\nWith ${fmtL(c.budget)}, ${c.budget <= 30 ? 'contract or hybrid is usually the safer start; own manufacturing needs a tight, small-scale line.' : 'own manufacturing at small scale is realistic, with contract manufacturing as a way to test demand.'}` : ''}`
    case 'risk':
      return `**Main risks${T}:**\n${known ? `- ${I.risk}\n` : ''}- Demand not proven before you buy machines\n- Working capital running short while waiting for buyer payments\n- Dependence on one supplier or one buyer\n- Licence or compliance delays\n- Quality inconsistency in early batches\n\n**Reduce them:** pre-sell to a few buyers, start with small batches, keep 25–35% of budget as working capital, and get at least two quotations for every major input.`
    case 'demand':
      return `**Demand and competition${T}:**\n${K ? `- ${K.demand}\n- ${K.compete}\n` : known ? `- ${I.why}\n` : '- I do not have verified market data for this product in built-in mode.\n'}\n**How to check it yourself:** talk to 10 likely buyers, check what similar products sell for in shops or on B2B listings, and ask a few distributors what moves. I will not quote market-size figures without a source. With the AI server connected I can research this.`
    case 'report':
      return `The feasibility report has **25 sections**: business and industry overview, market demand, customers, competitors, product, business model, process, raw materials, machinery, factory, manpower, licences, investment, operating costs, capacity, cost per unit, selling price, margins, break-even, working capital, distribution, marketing, risks and timeline.\n${known ? `\nFor **${pname}**:\n- **Why consider it:** ${I.why}\n- **Licences:** ${I.lic}\n- **Main risk:** ${I.risk}\n` : ''}\nOpen **Report** to generate the full version. With the AI server running it writes every section for your exact idea.`
    case 'quotes':
      return 'Here is how vendor outreach works on this platform:\n1. **Shortlist** vendors in Suppliers or Procurement Agent\n2. **Review** the enquiry draft (it identifies itself as an AI assistant)\n3. **Approve** and set the follow-up schedule\n4. **Paste replies** into Quotations to extract price, MOQ, GST, transport, delivery, payment terms, samples, certifications and capacity\n5. **Compare** only what vendors actually stated\n\nI cannot send messages, place orders, accept commitments or pay on my own. Every step needs your approval.'
  }
}

const SCREEN = { raw: A('Open Raw Materials', 'Raw Materials'), machinery: A('Open Machinery', 'Machinery'), licence: A('Find consultants', 'Consultants'), cost: A('Open Financials', 'Financials'), buyers: A('Open Buyers & CRM', 'Buyers & CRM'), suppliers: A('Open Suppliers', 'Suppliers'), consultants: A('Open Consultants', 'Consultants'), marketing: A('Open Buyers & CRM', 'Buyers & CRM'), timeline: A('Open Roadmap', 'Roadmap'), report: A('Open Report', 'Report'), quotes: A('Open Procurement Agent', 'Procurement Agent'), models: A('Open Roadmap', 'Roadmap'), funding: A('Open Report', 'Report'), manpower: A('Open Machinery', 'Machinery'), packaging: A('Find suppliers', 'Suppliers') }

// ---------- discovery ----------
const CATS = [['Food', /food|biscuit|snack|bakery|agro|agri|farm|beverage|dairy|spice/i], ['EV', /\bev\b|electric|electronic|pcb|battery/i], ['Energy', /solar|renewable|energy|wind/i], ['Packaging', /packag/i], ['Recycling', /recycl|waste|scrap/i], ['Industrial', /industrial|gasket|machin|auto component|automobile/i]]
const UNCOVERED = /chemical|pharma|medicine|textile|garment|biotech|construction|cement|semiconductor|furniture|cosmetic|leather|toy|agarbatti|candle|\bled\b|paper|steel|fabrication|3d print/i

function discover(last, c) {
  const lc = last.toLowerCase(), budget = money(last)
  if (UNCOVERED.test(last)) {
    const u = last.match(UNCOVERED)[0]
    return { text: `You asked about **${u}**. My built-in sample list does not cover it in depth, so I will not guess numbers.\n\nI can rank sample ideas in Food, EV, Energy, Packaging, Recycling and Industrial now. Give me a budget and sector, or open Opportunities to re-weight the criteria yourself. With the AI server connected I can research ${u} properly.`, actions: [A('Open Opportunities', 'Opportunities')], chips: ['Suggest a business under ₹30 lakh', 'Import substitution ideas'] }
  }
  const cat = (CATS.find(([, r]) => r.test(last)) || [])[0], w = [3, 2, 2, 2, 1], limit = budget ?? c.budget ?? 100
  let rows = OPP.filter(o => (!cat || OCAT[o[0]] === cat) && OBUD[o[0]] <= limit).map(o => [o, o.slice(1).reduce((a, v, i) => a + v * w[i], 0) / 9])
  if (/export/.test(lc)) rows = rows.map(([o]) => [o, o[5] * .6 + o.slice(1, 5).reduce((a, v) => a + v, 0) / 4 * .4])
  rows = rows.sort((a, b) => b[1] - a[1]).slice(0, 5)
  if (!rows.length) {
    const lo = [...OPP].sort((a, b) => OBUD[a[0]] - OBUD[b[0]]).slice(0, 3)
    return { text: `Nothing in my sample list fits ${budget ? fmtL(budget) : 'that'}${cat ? ' in ' + cat : ''}. The lowest budgets here start near **${fmtL(OBUD[lo[0][0]])}**:\n${bl(lo.map(o => `**${o[0]}** (about ${fmtL(OBUD[o[0]])}, sample)`))}\n\nIf you can stretch the budget, or start with contract manufacturing to cut capex, tell me and I will re-rank.`, actions: [A('Open Opportunities', 'Opportunities')], chips: ['Compare business models'] }
  }
  const head = `Here are the best fits${budget ? ` within **${fmtL(budget)}**` : ''}${cat ? ` in **${cat}**` : ''}${c.city ? ` for ${c.city}` : ''}, ranked on demand, import dependency, material availability, capex fit and export potential:`
  return { text: `${head}\n\n${rows.map(([o, s], i) => `**${i + 1}. ${o[0]}** · about ${fmtL(OBUD[o[0]])} · score ${s.toFixed(1)}/5\n${OINFO[o[0]].why}\n_Main risk:_ ${OINFO[o[0]].risk}`).join('\n\n')}\n\nScores are sample values, not profit promises. Which one should I go deeper on?`, actions: [A('Open Opportunities', 'Opportunities')], chips: rows.slice(0, 3).map(([o]) => 'Tell me more about ' + o[0].toLowerCase()) }
}

// ---------- first assessment of an idea ----------
function assess(c, answering) {
  const P = c.product, I = P && OINFO[P]
  const miss = Object.keys(MISSING).filter(k => !c[k]).slice(0, 3)
  const head = answering ? 'Noted.' : P ? `Understood: **${low(P)}**${c.city ? ' in ' + c.city : ''}${c.budget != null ? ' with about **' + fmtL(c.budget) + '**' : ''}.` : 'I understood that you want to start something, but I could not tell which product you mean.'
  let body = ''
  if (!answering) {
    if (I) body = `\n\n**First read:** ${I.why}\n**Watch out for:** ${I.risk}`
    else if (P) body = `\n\n**${cap(P)}** is not in my sample list, so I will not quote market numbers or prices. I can still help you structure it: process, machinery, bill of materials, licences, suppliers and costs. The more specific you are about the product, the better the answers.`
    if (P) body += `\n\n**Ways to start:** own manufacturing, contract manufacturing, private-label production, or a hybrid. Contract or private label cuts capex; own manufacturing gives control.`
  }
  if (!P && !answering) return { text: `${head}\n\nWhat will you make or sell? For example: “coconut biscuits”, “LED lights”, “EV controllers”. If you are still deciding, say your budget and I will suggest ideas.`, actions: [A('Open Opportunities', 'Opportunities')], chips: ['Suggest a business under ₹20 lakh'] }
  if (!miss.length) return { text: `${head}${body}\n\nYou have covered budget, scale, location, premises, model and customers. Next:\n1. Generate the full report\n2. Build the raw material and machinery lists\n3. Shortlist suppliers and request quotations with your approval`, actions: [A('Generate report', 'Report'), A('Open Roadmap', 'Roadmap')], chips: ['Raw materials needed', 'Machinery needed', 'Licences needed'] }
  const noted = Object.keys(LABEL).filter(k => c[k]).map(k => `${LABEL[k]}: ${k === 'budget' ? fmtL(c[k]) : k === 'scale' ? c[k].label : c[k]}`)
  return { text: `${head}${body}\n\nTo tailor this I still need ${miss.length > 1 ? 'a few answers' : 'one answer'}:\n${miss.map((k, i) => `${i + 1}. ${MISSING[k]}`).join('\n')}${noted.length && answering ? `\n\n_Noted so far: ${noted.join(' · ')}._` : ''}\n\nOr just ask me something specific, such as raw materials, machinery or licences.`, actions: [A('Open Report', 'Report')], chips: ['Raw materials needed', 'Machinery needed', 'Licences needed'] }
}

// ---------- main ----------
export function localReply(msgs) {
  const users = msgs.filter(m => m.role === 'user').map(m => m.content)
  const last = (users[users.length - 1] || '').trim(), lc = last.toLowerCase(), words = lc.split(/\s+/).filter(Boolean).length
  const prevAI = [...msgs].reverse().find(m => m.role === 'assistant')
  const c = extract(users)
  const note = isIndic(last) ? '\n\n_I am replying in English in this mode. With the AI server running I reply in your language._' : ''
  const out = r => ({ ...r, text: r.text + note, actions: r.actions || [], chips: r.chips || [] })

  // small talk
  if (/^(hi+|hello+|hey+|namaste|namaskar|good (morning|afternoon|evening)|yo|hola)\b[\s!.,?]*$/.test(lc)) return out({ text: 'Hello! Tell me what you want to build, or ask a question. For example:\n- “Suggest a manufacturing business under ₹20 lakh”\n- “I want to start a coconut biscuit brand in Pune with ₹25 lakh”\n- “What machinery do I need for solar junction boxes?”', chips: ['Suggest a business under ₹20 lakh', 'EV component opportunities', 'Low investment food business'] })
  if (/^(thanks?|thank you|ok(ay)?|great|nice|cool|got it|dhanyavad|shukriya)\b[\s!.,]*$/.test(lc)) return out({ text: 'You are welcome. Ask me about raw materials, machinery, licences, costs, buyers or suppliers whenever you are ready.', chips: chipsFor([]) })
  if (/what can you do|what do you do|who are you|what is this|how (does|do) (this|it|you) work|^help\b/.test(lc) && words < 14) return out({ text: 'I am the AI business consultant. I can:\n- **Suggest** ideas for your budget, city or sector\n- **Assess** an idea and ask only what is missing\n- **Answer** specific questions: raw materials, machinery, licences, costs, buyers, suppliers, packaging, manpower, timeline\n- **Plan:** feasibility report, financials, roadmap\n- **Source:** supplier discovery and quotation comparison, always with your approval', chips: ['Suggest a business under ₹20 lakh', 'Compare business models'] })

  let intents = detect(lc)
  const ideaStatement = /(want|wanna|plan|planning|looking|need|would like|like|going) to (start|launch|open|set ?up|build|manufactur|make|produce|begin)|^(start|launch|open|setup|set up)\b|suru karaych|सुरू करायचा/.test(lc) && !/\?/.test(last)
  // "I want to start X with an investment of ₹25 lakh" is an idea, not a cost question
  if (ideaStatement && !/profit|margin|break.?even|payback|how much|cost per|selling price|nafa|naphe/.test(lc)) intents = intents.filter(i => !['cost', 'demand', 'export', 'risk'].includes(i))
  const wantsIdeas = DISCOVER.test(lc) || (!c.product && money(last) != null && /business|vyavsay|dhanda|manufactur|suru|start|invest/i.test(lc))
  const specific = intents.filter(i => !['cost', 'export', 'demand', 'report', 'models', 'risk'].includes(i))

  // the user is replying to my earlier questions: they gave new details and did not ask something new
  const before = extract(users.slice(0, -1)), now = extract(users)
  const gaveDetail = Object.keys(MISSING).some(k => now[k] && JSON.stringify(now[k]) !== JSON.stringify(before[k]))
  const answering = !!prevAI && /I still need/.test(prevAI.content) && gaveDetail && !intents.length && words < 45 && !/\?|^(what|how|which|can|should|find|show|tell|suggest|explain)\b/.test(lc) && !wantsIdeas
  if (answering) return out(assess(c, true))

  // open-ended discovery
  if (wantsIdeas && !specific.length && !(c.product && !DISCOVER.test(lc))) return out(discover(last, c))

  // specific question(s): answer all of them, in the order asked, up to three
  if (intents.length) {
    const picked = intents.slice(0, 3)
    const parts = picked.map(i => ans(i, c)).filter(Boolean)
    const ctx = ctxLine(c)
    const lead = ctx ? `_Based on what you told me: ${ctx}._\n\n` : ''
    const actions = [...new Map(picked.map(i => SCREEN[i]).filter(Boolean).map(a => [a.l, a])).values()].slice(0, 3)
    return out({ text: lead + parts.join('\n\n---\n\n'), actions, chips: chipsFor(picked) })
  }

  // a new idea
  const ideaLike = /want to|wanna|plan(ning)?|start|launch|open|setup|set up|build|manufactur|make|produce|brand|business|company|unit|factory|suru|karaych|करायचा/.test(lc)
  if (c.product || ideaLike) return out(assess(c, false))

  return out({ text: `I am not sure what you want to do with “${last.length > 80 ? last.slice(0, 80) + '…' : last}”. Could you say it a little differently?\n\nYou can:\n- describe a business: “start a millet snack brand in Nashik, ₹15 lakh”\n- ask for ideas: “suggest EV businesses under ₹50 lakh”\n- ask a question: “licences for a spice unit”`, chips: ['Suggest a business under ₹20 lakh', 'What can you do?'] })
}
