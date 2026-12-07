const C=(x,y,r)=>`M${x} ${y-r}a${r} ${r} 0 1 0 0 ${2*r} ${r} ${r} 0 0 0 0-${2*r}z`
const P={
bulb:'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z',
trend:'M3 17l6-6 4 4 8-8M15 7h6v6',
calc:'M5 3h14v18H5zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01',
gear:C(12,12,3)+'M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
clip:'M9 3h6v3H9zM6 5h12v16H6zM9 11h6M9 15h6',
search:C(11,11,6)+'M16 16l5 5',
factory:'M3 21V9l6 4V9l6 4V5h6v16zM7 17h2M12 17h2M17 17h2',
target:C(12,12,9)+C(12,12,4),
mail:'M3 5h18v14H3zM3 6l9 7 9-7',
bars:'M4 20V10M10 20V4M16 20v-8M22 20H2',
cal:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h2M12 14h2',
shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
users:C(9,8,3)+'M3 20c0-3 2.5-5 6-5s6 2 6 5M17 11a2.5 2.5 0 1 0 0-5M21 20c0-2.5-1.5-4-4-4.5',
flag:'M5 21V4M5 4h12l-2 4 2 4H5',
brief:'M3 8h18v12H3zM9 8V5h6v3M3 13h18',
phone:'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z',
pin:'M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
clock:C(12,12,9)+'M12 7v5l3 2',
chat:'M4 5h16v11H9l-5 4z',file:'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',db:'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
bell:'M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',key:'M14 10a4 4 0 1 0-3.5 4L21 14v3h-3v3h-3v-3',check:'M5 12l4 4 10-10',layers:'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
card:'M3 6h18v12H3zM3 10h18',tag:'M3 12V4h8l10 10-8 8zM7.5 8h.01',folder:'M3 6h7l2 2h9v11H3z'}
export const Ic=({n,s=22})=><svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]}/></svg>
export const ICO={Overview:'bars','My Ideas':'bulb','Market Research':'trend','AI Chat':'chat',Report:'file',Financials:'calc',Suppliers:'search',Manufacturers:'factory','Raw Materials':'clip',Machinery:'gear',Consultants:'brief','Buyers & CRM':'target','Procurement Agent':'mail',Quotations:'tag','My Vendors':'users','Vendor CRM':'db',Roadmap:'cal',Documents:'folder',Notifications:'bell',Settings:'gear',Users:'users',Categories:'tag','Supplier DB':'db','Manufacturer DB':'factory','AI Models':'layers','AI Usage':'bars','Comm Logs':'mail','Quote Monitor':'search',Subscriptions:'card','Payments & Invoices':'file','API Keys':'key',Analytics:'trend','Data Sources':'db',Verification:'shield','Compliance & Audit':'check',Metrics:'bars','AI Agents':'bulb',Architecture:'layers','Build Plan':'cal'}
