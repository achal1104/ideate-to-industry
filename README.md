# Ideate to Industry – React app (Vite)

AI business discovery and execution platform prototype.

## Run
    npm install
    export ANTHROPIC_API_KEY=your_key      # Windows PowerShell: $env:ANTHROPIC_API_KEY="your_key"
    npm run server     # API on :8787 (AI proxy + contact form), keeps your key off the browser
    npm run dev        # app on http://localhost:5173

Optional: set ANTHROPIC_MODEL to change the model.

## Website pages
Home, Opportunities (filters, re-weighting, expandable details), Directories, How it works, Pricing (monthly/yearly toggle,
plan comparison, add-ons), About, Directors, Contact (validated form). Every page has its own URL (#how-it-works, #directors, ...),
so back/forward and shared links work. Light/dark theme is remembered.

## Dashboard (open from "Open app")
AI chat, AI report, financial planner, suppliers filter, AI BOM and machinery lists, procurement approval flow, quotation extraction
from pasted replies, roadmap, admin and platform screens. Project data is saved in the browser (localStorage).

## Where to edit content
- src/data.js: all page content. Fill CONTACT (email, phone, WhatsApp, address, hours) to show them on the Contact page and footer.
  Edit DIRECTORS / OPENSEATS for the Directors page.
- Contact form messages are saved to server/data/leads.json when the server is running (and to the browser as a fallback).

## Sample data / not built yet
Supplier, manufacturer and buyer lists are sample data. Login, database, real supplier data sources,
email/WhatsApp sending and payments need a backend (see the Build Plan screen).

## Changes in this version
- Home page: every section has its own layout (hero with sample output, before/after, bento modules, chat window, persona tabs, step ledger, agent roster, status ladder, scoreboard, staircase roadmap).
- AI chat: reads the whole conversation, extracts the project brief (product, budget, city, scale, premises, model, customers) and answers the latest message. Several questions in one message are all answered. The side panel shows what the AI has understood.
- With the server running, the AI gets an intent-analysis prompt and returns tappable follow-ups in your language (English, Hindi, Marathi incl. Roman script).
- Without the server, the built-in guide (src/localAI.js) answers by intent. It never invents suppliers or prices.

## Multi-agent layer (server/)
- agents.js: the 12 specialist agents (prompt + job each). orchestrator.js: AI router picks 1 to 3 agents (keyword fallback), runs them, a lead consultant merges answers.
- context.js: shared project context + evidence repository (server/data/projects.json; swap for PostgreSQL). Every agent reads it; every answer is stored as "AI estimate, unverified".
- API: POST /api/agents/chat, GET /api/agents, GET /api/projects/:id.
- Not built yet: live search/supplier APIs, real email/WhatsApp sending, auth. Supplier, Manufacturer, Buyer and Vendor Communication agents give plans and drafts only; they never invent companies or send anything.

## Accounts and data (server/)
- Needs Node 22.5+ (uses built-in node:sqlite). Data in server/data/app.db; set AUTH_SECRET in production.
- API: /api/auth/register|login, /api/me, /api/projects, /api/suppliers (status ladder; verified statuses need evidence), /api/enquiries (AI-identified drafts; approval needs confirm:true and nothing is sent until an email provider is connected), /api/optout, /api/audit.

## Dashboard rebuild (this version)
- **Scroll fix:** the dashboard is now an app shell. The page itself never scrolls; the sidebar and the content area scroll on their own,
  and in AI Chat only the message list scrolls (the input stays in view). Chat no longer uses `scrollIntoView`, which was moving the whole page.
- **Prompt-driven pages:** Market Research, Suppliers, Manufacturers, Raw Materials, Machinery, Consultants, Buyers, Report and Financials each have a prompt box.
  What you type decides the content (for example "Volume 60000, MRP 22, investment 40 lakh" updates the financial model; "I want to make LED street lights in Nashik" switches the project).
  With the AI server running (`npm run server`) the page is written by the live AI; without it the built-in engine (src/engine.js) builds a tailored estimate. Both show a label.
- **Real workflow, saved in the browser:** add vendors (with source) -> select in Procurement Agent -> approve an enquiry (logged as simulated, plus mailto/WhatsApp links you send yourself)
  -> paste vendor replies in Quotations (extracted, editable, compared) -> Vendor CRM follow-ups -> Roadmap, Documents (downloads) and Notifications.
- No supplier, price or contact is invented. Sample records are labelled "Sample" and can be removed in one click.
- New files: src/engine.js, src/pages/Dash.jsx, src/pages/DashKit.jsx, src/dash.css.
