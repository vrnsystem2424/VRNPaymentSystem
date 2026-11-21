

// const express = require('express');
// const PDFDocument = require('pdfkit');
// const { sheets, BookingSheetId } = require('../../config/googleSheet');

// const router = express.Router();
// const spreadsheetId = BookingSheetId;

// // ─── Tab names (matched case-insensitively against the real sheet) ─────────
// const TAB = {
//   BOOKINGS: 'Bookings',
//   INVENTORY: 'Inventory',
//   PROJECTS: 'Our Projects',
//   HOLD: 'Hold Unit',
//   CP_DATA: 'Channel Partner Data',
//   CP: 'Channel Partner',
//   STRUCTURE: 'Commission Structure',
//   SETTINGS: 'Commission Settings',
//   PAYMENTS: 'Payments Plans', // one tab for every payment row: A–Q + R Milestone Name, S Percentage (%)
// };

// // ─── Small helpers ─────────────────────────────────────────────────────────
// const str = (v) => (v === null || v === undefined ? '' : String(v).trim());
// const norm = (v) => str(v).toLowerCase().replace(/\s+/g, ' ');
// const codeKey = (v) => str(v).toUpperCase().replace(/\s+/g, '');
// const digits = (v) => str(v).replace(/\D/g, '');
// const num = (v) => {
//   const n = parseFloat(str(v).replace(/[^0-9.-]/g, ''));
//   return isNaN(n) ? 0 : n;
// };
// const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
// const quote = (title) => `'${title.replace(/'/g, "''")}'`;

// // Same rule as the old form: "SIGNATURE HERITAGE" → SH, "Ultimate Heights" → UH, "MyCity" → MY
// function unitCodeFor(project, block, unitNo) {
//   project = str(project); block = str(block); unitNo = str(unitNo);
//   if (!project || !block || !unitNo) return '';
//   const prefix = project.includes(' ')
//     ? project.split(' ').filter(Boolean).map((w) => w.charAt(0).toUpperCase()).join('')
//     : project.substring(0, 2).toUpperCase();
//   return `${prefix}-${block}-${unitNo}`;
// }

// // IST timestamp in a format Google Sheets parses in every locale
// function nowIST() {
//   const d = new Date(Date.now() + 5.5 * 3600 * 1000);
//   const p = (n) => String(n).padStart(2, '0');
//   return {
//     sheet: `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`,
//     date: `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`,
//     display: `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`,
//   };
// }

// // ─── Sheet access with a short cache (inputs only, never for writes) ───────
// let titleCache = { at: 0, titles: [] };
// async function sheetTitles(force = false) {
//   if (!force && Date.now() - titleCache.at < 5 * 60 * 1000 && titleCache.titles.length) return titleCache.titles;
//   const res = await sheets.spreadsheets.get({ spreadsheetId, fields: 'sheets.properties.title' });
//   titleCache = { at: Date.now(), titles: res.data.sheets.map((s) => s.properties.title) };
//   return titleCache.titles;
// }
// async function realTitle(name) {
//   const titles = await sheetTitles();
//   const t = titles.find((x) => norm(x) === norm(name));
//   if (!t) throw new Error(`Tab "${name}" not found in the booking spreadsheet`);
//   return t;
// }
// async function readRange(name, range) {
//   const title = await realTitle(name);
//   const res = await sheets.spreadsheets.values.get({
//     spreadsheetId,
//     range: `${quote(title)}!${range}`,
//     valueRenderOption: 'UNFORMATTED_VALUE',
//     dateTimeRenderOption: 'FORMATTED_STRING',
//   });
//   return res.data.values || [];
// }

// const cache = new Map();
// async function cached(key, ttlMs, loader) {
//   const hit = cache.get(key);
//   if (hit && Date.now() - hit.at < ttlMs) return hit.value;
//   const value = await loader();
//   cache.set(key, { at: Date.now(), value });
//   return value;
// }
// const clearCache = (...keys) => keys.forEach((k) => cache.delete(k));

// // Writes a row at the real next empty row (same filter-proof approach as SchedulePayment.js)
// async function writeRowAtEnd(name, lastCol, values) {
//   const title = await realTitle(name);
//   const res = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${quote(title)}!A:A` });
//   const rowNum = (res.data.values || []).length + 1;
//   await sheets.spreadsheets.values.update({
//     spreadsheetId,
//     range: `${quote(title)}!A${rowNum}:${lastCol}${rowNum}`,
//     valueInputOption: 'USER_ENTERED',
//     requestBody: { values: [values] },
//   });
//   return rowNum;
// }
// async function writeRowsAtEnd(name, lastCol, rows) {
//   if (!rows.length) return null;
//   const title = await realTitle(name);
//   const res = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${quote(title)}!A:A` });
//   const start = (res.data.values || []).length + 1;
//   await sheets.spreadsheets.values.update({
//     spreadsheetId,
//     range: `${quote(title)}!A${start}:${lastCol}${start + rows.length - 1}`,
//     valueInputOption: 'USER_ENTERED',
//     requestBody: { values: rows },
//   });
//   return start;
// }

// // ─── Data loaders ──────────────────────────────────────────────────────────
// // Inventory: C Project, D Product, E Block, F Unit No, G Unit Type, H Floor, I Area, L Status
// const loadInventory = () => cached('inventory', 60 * 1000, async () => {
//   const rows = await readRange(TAB.INVENTORY, 'A2:L');
//   return rows
//     .map((r) => ({
//       project: str(r[2]), product: str(r[3]), block: str(r[4]), unitNo: str(r[5]),
//       unitType: str(r[6]), floor: str(r[7]), area: str(r[8]), status: str(r[11]),
//     }))
//     .filter((u) => u.project && u.unitNo);
// });

// const loadProjects = () => cached('projects', 5 * 60 * 1000, async () => {
//   const rows = await readRange(TAB.PROJECTS, 'A2:A');
//   const seen = new Set();
//   return rows.map((r) => str(r[0])).filter((p) => p && !seen.has(norm(p)) && seen.add(norm(p)));
// });

// // Hold Unit: B Unit Code, C Project, D Product, E Block, F Unit No
// const loadHoldKeys = () => cached('hold', 60 * 1000, async () => {
//   const rows = await readRange(TAB.HOLD, 'A2:K');
//   const keys = new Set();
//   rows.forEach((r) => {
//     if (str(r[1])) keys.add(codeKey(r[1]));
//     // also accept the PROJECT-PRODUCT-BLOCK-UNIT format used by the old dropdown filter
//     if (str(r[2]) && str(r[4]) && str(r[5])) {
//       keys.add(codeKey(`${r[2]}-${r[3]}-${r[4]}-${r[5]}`));
//       keys.add(codeKey(unitCodeFor(r[2], r[4], r[5])));
//     }
//   });
//   return keys;
// });

// // Bookings: A ID, Q Unit Code, AF PDF, AJ Current Status
// async function loadBookings() {
//   const rows = await readRange(TAB.BOOKINGS, 'A2:AJ');
//   return rows.map((r, i) => ({ rowNum: i + 2, row: r, id: str(r[0]), unitCode: str(r[16]), status: norm(r[35]) }));
// }
// const isCancelled = (b) => b.status.startsWith('cancel');

// const loadActiveBookedCodes = () => cached('booked', 30 * 1000, async () => {
//   const set = new Set();
//   (await loadBookings()).forEach((b) => { if (b.id && b.unitCode && !isCancelled(b)) set.add(codeKey(b.unitCode)); });
//   return set;
// });

// const loadPartners = () => cached('partners', 5 * 60 * 1000, async () => {
//   const rows = await readRange(TAB.CP_DATA, 'A2:C');
//   return rows
//     .map((r) => ({ name: str(r[0]), contact: str(r[1]), uniqueId: str(r[2]) }))
//     .filter((p) => p.name);
// });

// // Commission Settings: Setting | Value
// const loadSettings = () => cached('settings', 60 * 1000, async () => {
//   const rows = await readRange(TAB.SETTINGS, 'A2:B');
//   const s = { downPaymentBrokerage: 2, kickersOnDownPayment: false, baseType: 'Basic Price' };
//   rows.forEach((r) => {
//     const k = norm(r[0]); const v = r[1];
//     if (!k) return;
//     if (k.includes('down') && k.includes('brokerage')) s.downPaymentBrokerage = num(v);
//     else if (k.includes('kicker') && k.includes('down')) s.kickersOnDownPayment = ['yes', 'y', 'true', '1'].includes(norm(v));
//     else if (k.includes('calculated on')) s.baseType = str(v) || 'Basic Price';
//   });
//   return s;
// });

// // Commission Structure: A Group, B Projects, C Min Deals, D Slab, E Brokerage, F.. kickers, then "Total (%)"
// const loadStructure = () => cached('structure', 60 * 1000, async () => {
//   const rows = await readRange(TAB.STRUCTURE, 'A1:Z');
//   if (!rows.length) return { kickerCols: [], groups: [] };
//   const header = rows[0].map(str);
//   const brokerageIdx = header.findIndex((h) => norm(h).startsWith('brokerage'));
//   const totalIdx = header.findIndex((h) => norm(h).startsWith('total'));
//   const kickerCols = [];
//   for (let c = brokerageIdx + 1; c < (totalIdx === -1 ? header.length : totalIdx); c++) {
//     if (header[c]) kickerCols.push({ idx: c, name: header[c], label: header[c].replace(/\s*\(%\)\s*$/, '') });
//   }
//   const groups = [];
//   let lastGroup = '', lastProjects = '';
//   rows.slice(1).forEach((r) => {
//     const minDeals = str(r[2]);
//     if (minDeals === '' && !str(r[4])) return; // blank / notes row
//     const groupName = str(r[0]) || lastGroup;
//     const projects = str(r[1]) || lastProjects;
//     lastGroup = groupName; lastProjects = projects;
//     let g = groups.find((x) => x.name === groupName);
//     if (!g) {
//       g = { name: groupName, projects: projects.split(',').map(norm).filter(Boolean), slabs: [] };
//       groups.push(g);
//     }
//     g.slabs.push({
//       minDeals: num(minDeals) || 1,
//       label: str(r[3]) || `${num(minDeals)} Deal`,
//       brokerage: num(r[brokerageIdx]),
//       kickers: kickerCols.map((k) => ({ ...k, offered: str(r[k.idx]) !== '', rate: num(r[k.idx]) })),
//     });
//   });
//   groups.forEach((g) => g.slabs.sort((a, b) => a.minDeals - b.minDeals));
//   return { kickerCols, groups };
// });

// // Channel Partner tab: B Booking ID, G Project, H Group, S Name, T Contact, U Unique ID, AF Amount
// async function loadCpHistory() {
//   const rows = await readRange(TAB.CP, 'A2:AF');
//   return rows.map((r) => ({
//     bookingId: str(r[1]), project: str(r[6]), group: str(r[7]),
//     name: str(r[18]), contact: str(r[19]), uniqueId: str(r[20]), amount: num(r[31]),
//   })).filter((r) => r.bookingId);
// }

// // Our Projects: A Project, B..K Stage 1..10 names
// const loadProjectStages = () => cached('projectStages', 5 * 60 * 1000, async () => {
//   const rows = await readRange(TAB.PROJECTS, 'A2:K');
//   const map = new Map();
//   rows.forEach((r) => {
//     if (!str(r[0])) return;
//     map.set(norm(r[0]), r.slice(1).map(str).filter(Boolean));
//   });
//   return map;
// });

// // Dates in the sheet may come back as dd/mm/yyyy or yyyy-mm-dd (with or without time)
// function parseSheetDate(v) {
//   const t = str(v);
//   let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(t);
//   if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
//   m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(t);
//   if (m) return Date.UTC(+m[3], +m[2] - 1, +m[1]);
//   return null;
// }

// // Payments Plans grouped by booking, for "Copy plan from booking"
// async function loadPreviousPlans(project) {
//   const [rows, bookings] = await Promise.all([readRange(TAB.PAYMENTS, 'A2:S'), loadBookings()]);
//   const bookingDate = new Map(bookings.map((b) => [b.id, parseSheetDate(b.row[1])]));
//   const cancelled = new Set(bookings.filter(isCancelled).map((b) => b.id));
//   const plans = new Map();
//   rows.forEach((r) => {
//     const id = str(r[0]);
//     if (!id || cancelled.has(id) || norm(r[9]) !== norm(project)) return;
//     if (!plans.has(id)) plans.set(id, { bookingId: id, applicantName: str(r[2]), unitCode: str(r[8]), rows: [] });
//     const type = norm(r[14]).startsWith('stage') ? 'Stage' : 'Schedule';
//     const agreement = num(r[6]);
//     const percent = str(r[18]) !== '' ? num(r[18])
//       : type === 'Stage' ? num(r[15])
//       : agreement ? round2((num(r[16]) / agreement) * 100) : 0;
//     const due = type === 'Schedule' ? parseSheetDate(r[15]) : null;
//     const booked = bookingDate.get(id);
//     plans.get(id).rows.push({
//       type, milestone: str(r[17]), percent,
//       daysFromBooking: due !== null && booked ? Math.round((due - booked) / 86400000) : null,
//     });
//   });
//   return [...plans.values()].reverse(); // newest first
// }

// // ─── Commission engine (mirrors getCommissionPreview from Code.gs) ─────────
// function samePartner(row, p) {
//   if (p.uniqueId && row.uniqueId) return norm(row.uniqueId) === norm(p.uniqueId);
//   const pc = digits(p.contact).slice(-10), rc = digits(row.contact).slice(-10);
//   if (pc && rc) return pc === rc;
//   return norm(row.name) === norm(p.name);
// }

// function computeCommission({ structure, settings, history, cancelledIds, project, partner, flags }) {
//   const group = structure.groups.find((g) => g.projects.includes(norm(project)));
//   const mine = history.filter((h) => !cancelledIds.has(h.bookingId) && samePartner(h, partner));
//   const stats = {
//     totalDeals: mine.length,
//     totalCommission: round2(mine.reduce((s, h) => s + h.amount, 0)),
//   };
//   if (!group) return { configured: false, project, ...stats, previousDeals: 0, groupCommission: 0 };

//   const inGroup = mine.filter((h) => norm(h.group) === norm(group.name)
//     || group.projects.includes(norm(h.project)));
//   const previousDeals = inGroup.length;
//   const dealNumber = previousDeals + 1;
//   const slab = [...group.slabs].reverse().find((s) => dealNumber >= s.minDeals) || group.slabs[0];

//   const downPayment = !!(flags && flags.downPayment);
//   const kickersAllowed = !downPayment || settings.kickersOnDownPayment;
//   const selected = new Set(((flags && flags.kickers) || []).map(norm));
//   const kickers = slab.kickers.filter((k) => k.offered).map((k) => ({
//     name: k.name, label: k.label, rate: k.rate,
//     applied: kickersAllowed && selected.has(norm(k.name)),
//   }));
//   const brokerage = downPayment ? settings.downPaymentBrokerage : slab.brokerage;
//   const kickerTotal = kickers.filter((k) => k.applied).reduce((s, k) => s + k.rate, 0);

//   return {
//     configured: true, project, group: group.name,
//     dealNumber, previousDeals, slabLabel: slab.label,
//     brokerage: round2(brokerage), downPayment, downPaymentBrokerage: settings.downPaymentBrokerage,
//     kickers, kickersAllowed, kickerTotal: round2(kickerTotal),
//     total: round2(brokerage + kickerTotal), baseType: settings.baseType,
//     groupCommission: round2(inGroup.reduce((s, h) => s + h.amount, 0)), ...stats,
//     allKickerNames: structure.kickerCols.map((k) => k.name),
//   };
// }

// function commissionBase(baseType, { basicPrice, discount, agreementValue }) {
//   const t = norm(baseType);
//   if (t.includes('agreement')) return agreementValue;
//   if (t.includes('discount') || t.includes('net')) return Math.max(basicPrice - discount, 0);
//   return basicPrice;
// }

// async function commissionFor(project, partner, flags) {
//   const [structure, settings, history, bookings] = await Promise.all([
//     loadStructure(), loadSettings(), loadCpHistory(), loadBookings(),
//   ]);
//   const cancelledIds = new Set(bookings.filter(isCancelled).map((b) => b.id));
//   return computeCommission({ structure, settings, history, cancelledIds, project, partner, flags });
// }

// // ─── Unit availability ─────────────────────────────────────────────────────
// async function unitStatus(project, product, block, unitNo) {
//   const unitCode = unitCodeFor(project, block, unitNo);
//   if (!unitCode) return { unitCode: '', available: null, reason: '' };
//   const [hold, booked] = await Promise.all([loadHoldKeys(), loadActiveBookedCodes()]);
//   const keys = [codeKey(unitCode), codeKey(`${project}-${product}-${block}-${unitNo}`)];
//   if (keys.some((k) => hold.has(k))) return { unitCode, available: false, reason: `Unit ${unitCode} is on hold` };
//   if (booked.has(codeKey(unitCode))) return { unitCode, available: false, reason: `Unit ${unitCode} is already booked` };
//   return { unitCode, available: true, reason: '' };
// }

// // ═══════════════════════════════════════════════════════════════════════════
// // ROUTES
// // ═══════════════════════════════════════════════════════════════════════════

// router.get('/booking/projects', async (req, res) => {
//   try {
//     res.json({ success: true, data: await loadProjects() });
//   } catch (err) {
//     console.error('GET /booking/projects error:', err.message);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // Mirrors getAllData(project, product, block, unitNo) from Code.gs
// router.get('/booking/unit-data', async (req, res) => {
//   try {
//     const project = str(req.query.project), product = str(req.query.product);
//     const block = str(req.query.block), unitNo = str(req.query.unitNo);
//     const empty = { products: [], blocks: [], units: [], unitTypes: [], size: '', unitType: '', unitCode: '', available: null, reason: '' };
//     if (!project) return res.json({ success: true, data: empty });

//     const [inventory, hold, booked] = await Promise.all([loadInventory(), loadHoldKeys(), loadActiveBookedCodes()]);
//     const vacant = inventory.filter((u) => norm(u.project) === norm(project) && norm(u.status) === 'vacant'
//       && !hold.has(codeKey(unitCodeFor(u.project, u.block, u.unitNo)))
//       && !hold.has(codeKey(`${u.project}-${u.product}-${u.block}-${u.unitNo}`))
//       && !booked.has(codeKey(unitCodeFor(u.project, u.block, u.unitNo))));

//     const uniq = (arr) => [...new Set(arr.filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
//     const byProduct = product ? vacant.filter((u) => norm(u.product) === norm(product)) : vacant;
//     const byBlock = block ? byProduct.filter((u) => norm(u.block) === norm(block)) : byProduct;
//     const unit = unitNo
//       ? inventory.find((u) => norm(u.project) === norm(project) && norm(u.block) === norm(block)
//           && norm(u.unitNo) === norm(unitNo) && (!product || norm(u.product) === norm(product)))
//       : null;

//     const status = await unitStatus(project, product, block, unitNo);
//     res.json({
//       success: true,
//       data: {
//         products: uniq(vacant.map((u) => u.product)),
//         blocks: uniq(byProduct.map((u) => u.block)),
//         units: uniq(byBlock.map((u) => u.unitNo)),
//         unitTypes: uniq(byBlock.map((u) => u.unitType)),
//         size: unit ? unit.area : '',
//         unitType: unit ? unit.unitType : '',
//         ...status,
//       },
//     });
//   } catch (err) {
//     console.error('GET /booking/unit-data error:', err.message);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// router.get('/booking/channel-partners', async (req, res) => {
//   try {
//     res.json({ success: true, data: await loadPartners() });
//   } catch (err) {
//     console.error('GET /booking/channel-partners error:', err.message);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// router.get('/booking/milestones', async (req, res) => {
//   try {
//     const stages = await loadProjectStages();
//     res.json({ success: true, data: stages.get(norm(req.query.project)) || [] });
//   } catch (err) {
//     console.error('GET /booking/milestones error:', err.message);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// router.get('/booking/previous-plans', async (req, res) => {
//   try {
//     const project = str(req.query.project);
//     if (!project) return res.json({ success: true, data: [] });
//     res.json({ success: true, data: await loadPreviousPlans(project) });
//   } catch (err) {
//     console.error('GET /booking/previous-plans error:', err.message);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// router.post('/booking/commission-preview', async (req, res) => {
//   try {
//     const { project, name, contact = '', uniqueId = '', flags = {} } = req.body || {};
//     if (!str(project) || !str(name)) return res.status(400).json({ success: false, message: 'Project and partner name are required' });
//     const data = await commissionFor(project, { name, contact, uniqueId }, flags);
//     res.json({ success: true, data });
//   } catch (err) {
//     console.error('POST /booking/commission-preview error:', err.message);
//     res.status(500).json({ success: false, message: err.message });
//   }
// });

// // ─── PAYMENT PLAN (mixed Schedule + Stage rows) ───────────────────────────
// // Each row: { type: 'Schedule'|'Stage', milestone, percent, date, amount }
// //   Stage    → % of the full Agreement Value (Balance to Receive)
// //   Schedule → a date, plus EITHER a % of the Agreement Value OR a fixed ₹ amount
// // All rows together must equal the Balance to Receive.
// function normalisePlan(b) {
//   if (Array.isArray(b.paymentPlan)) {
//     return b.paymentPlan.map((r) => {
//       const type = norm(r.type) === 'stage' ? 'Stage' : 'Schedule';
//       const hasPct = str(r.percent) !== '' && num(r.percent) > 0;
//       return {
//         type, milestone: str(r.milestone),
//         date: type === 'Schedule' ? str(r.date) : '',
//         percent: hasPct ? num(r.percent) : null,
//         amount: !hasPct && type === 'Schedule' ? num(r.amount) : null,
//       };
//     });
//   }
//   // old payload shape (Schedule Wise / Stage Wise only)
//   if (b.paymentType === 'Stage Wise') return (b.stageDetails || []).map((r) => ({ type: 'Stage', milestone: '', percent: num(r.percent), amount: null, date: '' }));
//   return (b.scheduleDetails || []).map((r) => ({ type: 'Schedule', milestone: '', date: str(r.date), amount: num(r.amount), percent: null }));
// }

// // Works out every row's ₹ amount. Rounding difference (max ₹1) goes on the last %-row.
// function pricePlan(plan, balance) {
//   const out = plan.map((r) => ({ ...r, amount: r.percent !== null ? round2((balance * r.percent) / 100) : round2(r.amount) }));
//   const diff = round2(balance - out.reduce((t, r) => t + r.amount, 0));
//   const lastPct = [...out].reverse().find((r) => r.percent !== null);
//   if (lastPct && diff !== 0 && Math.abs(diff) <= 1) lastPct.amount = round2(lastPct.amount + diff);
//   return out.map((r) => ({ ...r, percentShown: r.percent !== null ? r.percent : (balance ? round2((r.amount / balance) * 100) : 0) }));
// }

// function planErrors(plan, balance) {
//   const errors = [];
//   if (!plan.length) return ['Add at least one payment to the payment plan'];
//   if (plan.some((r) => r.type === 'Schedule' && !r.date)) errors.push('Every Schedule payment needs a date');
//   if (plan.some((r) => r.type === 'Stage' && !(r.percent > 0))) errors.push('Every Stage payment needs a %');
//   if (plan.some((r) => r.type === 'Schedule' && r.percent === null && !(r.amount > 0))) errors.push('Every Schedule payment needs a % or an amount');
//   const total = pricePlan(plan, balance).reduce((t, r) => t + r.amount, 0);
//   if (Math.abs(total - balance) > 0.01) {
//     errors.push(`Payment plan total (${round2(total)}) must equal Balance to Receive (${round2(balance)})`);
//   }
//   return errors;
// }

// function planType(plan) {
//   const hasS = plan.some((r) => r.type === 'Schedule'), hasT = plan.some((r) => r.type === 'Stage');
//   return hasS && hasT ? 'Schedule + Stage' : hasT ? 'Stage Wise' : 'Schedule Wise';
// }

// // ─── SUBMIT ────────────────────────────────────────────────────────────────
// function validateBooking(b) {
//   const errors = [];
//   if (!Array.isArray(b.allApplicants) || !b.allApplicants.length) errors.push('At least one applicant is required');
//   (b.allApplicants || []).forEach((a, i) => {
//     if (!str(a.applicantName)) errors.push(`Applicant ${i + 1}: name is required`);
//     if (digits(a.contact).length < 10) errors.push(`Applicant ${i + 1}: contact must have at least 10 digits`);
//     if (!str(a.fatherName)) errors.push(`Applicant ${i + 1}: father's/husband's name is required`);
//     if (!str(a.currentAddress)) errors.push(`Applicant ${i + 1}: address is required`);
//   });
//   ['project', 'product', 'block', 'unitNo', 'soldThrough'].forEach((k) => {
//     if (!str(b[k])) errors.push(`${k} is required`);
//   });
//   if (num(b.basicPrice) <= 0) errors.push('Basic Price must be greater than 0');

//   errors.push(...planErrors(normalisePlan(b), num(b.balanceToReceive)));
//   if (b.soldThrough === 'Channel Partner') {
//     const cp = b.channelPartnerData || {};
//     if (!str(cp.name)) errors.push('Channel Partner Name is required');
//     if (!str(cp.contact)) errors.push('Channel Partner Contact is required');
//   }
//   return errors;
// }

// router.post('/booking/submit', async (req, res) => {
//   const b = req.body || {};
//   try {
//     const errors = validateBooking(b);
//     if (errors.length) return res.status(400).json({ success: false, message: errors[0], errors });

//     // Recalculate money on the server — never trust totals sent by the browser
//     const basicPrice = num(b.basicPrice), discount = num(b.discount);
//     const waterCharges = num(b.waterCharges), electricalCharges = num(b.electricalCharges);
//     const maintenance = num(b.maintenance), parkFacingCharges = num(b.parkFacingCharges);
//     const cornerFacingCharges = num(b.cornerFacingCharges), gst = num(b.gst);
//     const subtotal = basicPrice - discount + waterCharges + electricalCharges + maintenance + parkFacingCharges + cornerFacingCharges;
//     const agreementValue = round2(subtotal + (subtotal * gst) / 100);
//     const bookingAmount = 0;
//     const balanceToReceive = agreementValue;
//     if (Math.abs(agreementValue - num(b.agreementValue)) > 1) {
//       return res.status(400).json({ success: false, message: 'Agreement Value mismatch — please refresh the form and try again' });
//     }

//     const project = str(b.project), product = str(b.product), block = str(b.block), unitNo = str(b.unitNo);
//     const unitCode = unitCodeFor(project, block, unitNo);

//     // 1. Availability (hold + active bookings) — fresh read, no cache
//     clearCache('hold', 'booked');
//     const status = await unitStatus(project, product, block, unitNo);
//     if (!status.available) return res.status(409).json({ success: false, message: `⚠️ ${status.reason}` });

//     // 2. New Booking ID (B084 → B085) and Invoice Number
//     const bookings = await loadBookings();
//     const maxNo = bookings.reduce((m, x) => {
//       const mm = /^B(\d+)$/i.exec(x.id);
//       return mm ? Math.max(m, parseInt(mm[1], 10)) : m;
//     }, 0);
//     const seq = String(maxNo + 1).padStart(3, '0');
//     const bookingId = `B${seq}`;
//     const invoiceNumber = `INV${seq}`;

//     // Unit size / type from Inventory (fallback to what the form sent)
//     const inventory = await loadInventory();
//     const unit = inventory.find((u) => norm(u.project) === norm(project) && norm(u.block) === norm(block) && norm(u.unitNo) === norm(unitNo));
//     const sizeNum = num(unit ? unit.area : b.size);
//     const sizeText = sizeNum ? `${sizeNum.toFixed(4)} Sqft` : str(b.size);
//     const unitType = str(b.unitType) || (unit ? unit.unitType : '');
//     const perSqftRate = sizeNum > 0 ? basicPrice / sizeNum : 0;

//     const apps = b.allApplicants;
//     const join = (key, sep = ', ') => apps.map((a) => str(a[key])).filter(Boolean).join(sep);
//     const applicantName = join('applicantName');
//     const contact = apps.map((a) => str(a.contact)).join(', ');
//     const email = join('email');
//     const currentAddress = join('currentAddress', ' | ');
//     const pan = apps.map((a) => str(a.panCardNumber).toUpperCase()).filter(Boolean).join(', ');
//     const aadhar = join('aadharCardNumber');
//     const now = nowIST();

//     const plan = pricePlan(normalisePlan(b), balanceToReceive);
//     const paymentType = planType(plan);
//     const count = plan.length;

//     const baseUrl = (process.env.BACKEND_PUBLIC_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
//     const pdfUrl = `${baseUrl}/api/payment/booking/invoice/${bookingId}`;
//     const soldBy = str(b.soldThrough);
//     const text = (v) => (str(v) ? `'${str(v)}` : ''); // keep numbers like phone / Aadhar as text

//     // 3. Bookings row (A → AI, same 35 columns as the Apps Script)
//     const bookingRow = [
//       bookingId, now.sheet, applicantName, join('fatherName'), text(contact), email, currentAddress,
//       pan, text(aadhar), project, product, block, unitNo, unitType,
//       sizeText, perSqftRate, unitCode, basicPrice, discount, waterCharges, electricalCharges,
//       maintenance, parkFacingCharges, cornerFacingCharges, gst, agreementValue, bookingAmount,
//       balanceToReceive, paymentType, count, invoiceNumber, `=HYPERLINK("${pdfUrl}","📄 View PDF")`,
//       soldBy, str(b.remark), join('dob'),
//     ];
//     const bookingRowNum = await writeRowAtEnd(TAB.BOOKINGS, 'AI', bookingRow);

//     // 4. Race check: if someone else booked the same unit / took the same ID at the same moment,
//     //    the earlier row wins and ours is cleared.
//     const after = await loadBookings();
//     const clash = after.find((x) => x.rowNum !== bookingRowNum && x.rowNum < bookingRowNum && !isCancelled(x)
//       && (codeKey(x.unitCode) === codeKey(unitCode) || x.id === bookingId));
//     if (clash) {
//       const title = await realTitle(TAB.BOOKINGS);
//       await sheets.spreadsheets.values.clear({ spreadsheetId, range: `${quote(title)}!A${bookingRowNum}:AI${bookingRowNum}` });
//       clearCache('booked');
//       const why = clash.id === bookingId ? 'another booking was saved at the same moment' : `unit ${unitCode} was just booked`;
//       return res.status(409).json({ success: false, message: `⚠️ Not saved — ${why}. Please try again.` });
//     }

//     // 5. Payment rows → single "Payments Plans" tab (Schedule and Stage rows together)
//     const typeCount = { Schedule: 0, Stage: 0 };
//     const paymentRows = plan.map((p, i) => {
//       typeCount[p.type] += 1;
//       return [
//         bookingId, `${bookingId}_${String(i + 1).padStart(2, '0')}`, applicantName, text(contact), email, currentAddress,
//         agreementValue, bookingAmount, unitCode, project, block, unitNo, unitType, sizeText,
//         `${p.type} ${typeCount[p.type]}`, p.type === 'Schedule' ? p.date : p.percent, p.amount,
//         p.milestone, p.percentShown, // R Milestone Name, S Percentage (%)
//       ];
//     });
//     await writeRowsAtEnd(TAB.PAYMENTS, 'S', paymentRows);

//     // 6. Channel Partner row (commission recalculated on the server)
//     let commission = null;
//     if (soldBy === 'Channel Partner') {
//       const cp = b.channelPartnerData || {};
//       const partner = { name: str(cp.name), contact: str(cp.contact), uniqueId: str(cp.uniqueId) };
//       const c = await commissionFor(project, partner, cp.flags || {});
//       const baseType = c.configured ? c.baseType : (await loadSettings()).baseType;
//       const commissionPercent = c.configured ? c.total : num(cp.commissionPercent); // manual % only when project not in structure
//       const baseAmount = commissionBase(baseType, { basicPrice, discount, agreementValue });
//       const commissionAmount = round2((baseAmount * commissionPercent) / 100);
//       const structure = await loadStructure();
//       const kickerCells = structure.kickerCols.map((k) => {
//         const kk = (c.kickers || []).find((x) => x.name === k.name);
//         return kk ? (kk.applied ? kk.rate : 0) : '';
//       });
//       commission = { ...c, commissionPercent, commissionAmount };
//       const cpRow = [
//         now.date, bookingId, now.date, applicantName, text(contact), email,
//         project, c.group || '', product, block, unitNo, unitType, sizeText, unitCode,
//         basicPrice, discount, agreementValue, paymentType,
//         partner.name, text(partner.contact), partner.uniqueId,
//         c.previousDeals || 0, c.dealNumber || 1, c.slabLabel || 'Manual (not in structure)',
//         c.configured ? c.brokerage : commissionPercent, c.downPayment ? 'Yes' : 'No',
//         (c.kickers || []).filter((k) => k.applied).map((k) => k.label).join(', ') || 'None',
//         c.kickerTotal || 0, commissionPercent, baseType, baseAmount, commissionAmount, str(b.remark),
//         ...kickerCells,
//       ];
//       const lastCol = colLetter(cpRow.length);
//       await writeRowAtEnd(TAB.CP, lastCol, cpRow);
//     }

//     clearCache('booked');
//     res.json({
//       success: true,
//       message: `Booking ${bookingId} saved for unit ${unitCode}`,
//       bookingId, invoiceNumber, unitCode, pdfUrl, agreementValue, commission,
//     });
//   } catch (err) {
//     console.error('POST /booking/submit error:', err);
//     res.status(500).json({ success: false, message: err.message || 'Server error' });
//   }
// });

// function colLetter(n) {
//   let s = '';
//   while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); }
//   return s;
// }

// // ─── INVOICE PDF ───────────────────────────────────────────────────────────
// router.get('/booking/invoice/:bookingId', async (req, res) => {
//   try {
//     const id = str(req.params.bookingId).toUpperCase();
//     const bookings = await loadBookings();
//     const found = bookings.find((x) => x.id.toUpperCase() === id);
//     if (!found) return res.status(404).send('Booking not found');
//     const r = found.row;
//     const v = (i) => str(r[i]);
//     const money = (i) => `Rs. ${num(r[i]).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

//     const payments = (await readRange(TAB.PAYMENTS, 'A2:S').catch(() => []))
//       .filter((p) => str(p[0]).toUpperCase() === id);

//     res.setHeader('Content-Type', 'application/pdf');
//     res.setHeader('Content-Disposition', `inline; filename="${v(30) || id}.pdf"`);
//     const doc = new PDFDocument({ size: 'A4', margin: 40 });
//     doc.pipe(res);

//     doc.fontSize(18).font('Helvetica-Bold').text('BOOKING INVOICE', { align: 'center' });
//     doc.moveDown(0.3).fontSize(10).font('Helvetica')
//       .text(`Invoice No: ${v(30)}     Booking ID: ${v(0)}     Date: ${v(1)}`, { align: 'center' });
//     doc.moveDown(1);

//     const section = (title, pairs) => {
//       doc.x = 40;
//       doc.font('Helvetica-Bold').fontSize(12).fillColor('#1a73e8').text(title, 40);
//       doc.moveTo(40, doc.y + 2).lineTo(555, doc.y + 2).strokeColor('#d0d7e2').stroke();
//       doc.moveDown(0.4).fillColor('black').fontSize(10);
//       pairs.forEach(([k, val]) => {
//         if (!str(val)) return;
//         const y = doc.y;
//         doc.font('Helvetica-Bold').text(k, 40, y, { width: 170 });
//         doc.font('Helvetica').text(str(val), 215, y, { width: 340 });
//         doc.moveDown(0.2);
//       });
//       doc.moveDown(0.6);
//     };

//     section('Applicant Details', [
//       ['Applicant Name', v(2)], ['Father / Husband Name', v(3)], ['Contact', v(4)], ['Email', v(5)],
//       ['Address', v(6)], ['PAN', v(7)], ['Aadhar', v(8)], ['Date of Birth', v(34)],
//     ]);
//     section('Unit Details', [
//       ['Project', v(9)], ['Product', v(10)], ['Block', v(11)], ['Unit No', v(12)], ['Unit Type', v(13)],
//       ['Size', v(14)], ['Unit Code', v(16)],
//       ['Per Sqft Rate', num(r[15]) ? `Rs. ${num(r[15]).toLocaleString('en-IN', { maximumFractionDigits: 2 })}` : ''],
//     ]);
//     section('Financial Details', [
//       ['Basic Price', money(17)], ['Discount', num(r[18]) ? money(18) : ''],
//       ['Water Charges', num(r[19]) ? money(19) : ''], ['Electrical Charges', num(r[20]) ? money(20) : ''],
//       ['Maintenance', num(r[21]) ? money(21) : ''], ['Park Facing Charges', num(r[22]) ? money(22) : ''],
//       ['Corner Facing Charges', num(r[23]) ? money(23) : ''], ['GST', num(r[24]) ? `${num(r[24])}%` : ''],
//       ['Agreement Value', money(25)], ['Balance to Receive', money(27)],
//     ]);

//     if (payments.length) {
//       doc.x = 40;
//       doc.font('Helvetica-Bold').fontSize(12).fillColor('#1a73e8').text(`Payment Plan (${v(28)})`, 40);
//       doc.moveTo(40, doc.y + 2).lineTo(555, doc.y + 2).strokeColor('#d0d7e2').stroke();
//       doc.moveDown(0.4).fillColor('black').fontSize(10);
//       payments.forEach((p) => {
//         const y = doc.y;
//         const isStage = norm(p[14]).startsWith('stage');
//         const when = isStage ? `${num(p[18] || p[15])}%` : `${str(p[15])}${str(p[18]) !== '' ? `  (${num(p[18])}%)` : ''}`;
//         doc.font('Helvetica-Bold').text(str(p[14]), 40, y, { width: 70 });
//         doc.font('Helvetica').text(str(p[17]) || '-', 112, y, { width: 190 });
//         doc.text(when, 305, y, { width: 130 });
//         doc.text(`Rs. ${num(p[16]).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, 435, y, { width: 120, align: 'right' });
//         doc.moveDown(0.25);
//       });
//       if (payments.some((p) => str(p[18]) !== '')) {
//         doc.x = 40;
//         doc.moveDown(0.3).fontSize(8).fillColor('#666666')
//           .text('Percentages are of the Agreement Value.', 40);
//         doc.fillColor('black').fontSize(10);
//       }
//       doc.moveDown(0.6);
//     }
//     section('Other', [['Unit Sold Through', v(32)], ['Remark', v(33)]]);

//     doc.x = 40;
//     doc.moveDown(2).fontSize(9).fillColor('#666666')
//       .text('This is a system-generated booking invoice.', 40, doc.y, { width: 515, align: 'center' });
//     doc.end();
//   } catch (err) {
//     console.error('GET /booking/invoice error:', err.message);
//     if (!res.headersSent) res.status(500).send('Could not generate invoice: ' + err.message);
//   }
// });

// // exported for tests
// router._test = { unitCodeFor, computeCommission, commissionBase, validateBooking, colLetter, normalisePlan, planErrors, pricePlan };
// module.exports = router;










const express = require('express');
const PDFDocument = require('pdfkit');
const stream = require('stream');
const { sheets, drive, BookingSheetId } = require('../../config/googleSheet');

const router = express.Router();
const spreadsheetId = BookingSheetId;

// ─── Tab names (matched case-insensitively against the real sheet) ─────────
const TAB = {
  BOOKINGS: 'Bookings',
  INVENTORY: 'Inventory',
  PROJECTS: 'Our Projects',
  HOLD: 'Hold Unit',
  CP_DATA: 'Channel Partner Data',
  CP: 'Channel Partner',
  STRUCTURE: 'Commission Structure',
  SETTINGS: 'Commission Settings',
  PAYMENTS: 'Payments Plans', // one tab for every payment row: A–Q + R Milestone Name, S Percentage (%)
};

// ─── Small helpers ─────────────────────────────────────────────────────────
const str = (v) => (v === null || v === undefined ? '' : String(v).trim());
const norm = (v) => str(v).toLowerCase().replace(/\s+/g, ' ');
const codeKey = (v) => str(v).toUpperCase().replace(/\s+/g, '');
const digits = (v) => str(v).replace(/\D/g, '');
const num = (v) => {
  const n = parseFloat(str(v).replace(/[^0-9.-]/g, ''));
  return isNaN(n) ? 0 : n;
};
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const quote = (title) => `'${title.replace(/'/g, "''")}'`;

// Same rule as the old form: "SIGNATURE HERITAGE" → SH, "Ultimate Heights" → UH, "MyCity" → MY
function unitCodeFor(project, block, unitNo) {
  project = str(project); block = str(block); unitNo = str(unitNo);
  if (!project || !block || !unitNo) return '';
  const prefix = project.includes(' ')
    ? project.split(' ').filter(Boolean).map((w) => w.charAt(0).toUpperCase()).join('')
    : project.substring(0, 2).toUpperCase();
  return `${prefix}-${block}-${unitNo}`;
}

// IST timestamp in a format Google Sheets parses in every locale
function nowIST() {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000);
  const p = (n) => String(n).padStart(2, '0');
  return {
    sheet: `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`,
    date: `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`,
    display: `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`,
  };
}

// ─── Sheet access with a short cache (inputs only, never for writes) ───────
let titleCache = { at: 0, titles: [] };
async function sheetTitles(force = false) {
  if (!force && Date.now() - titleCache.at < 5 * 60 * 1000 && titleCache.titles.length) return titleCache.titles;
  const res = await sheets.spreadsheets.get({ spreadsheetId, fields: 'sheets.properties.title' });
  titleCache = { at: Date.now(), titles: res.data.sheets.map((s) => s.properties.title) };
  return titleCache.titles;
}
async function realTitle(name) {
  const titles = await sheetTitles();
  const t = titles.find((x) => norm(x) === norm(name));
  if (!t) throw new Error(`Tab "${name}" not found in the booking spreadsheet`);
  return t;
}
async function readRange(name, range) {
  const title = await realTitle(name);
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${quote(title)}!${range}`,
    valueRenderOption: 'UNFORMATTED_VALUE',
    dateTimeRenderOption: 'FORMATTED_STRING',
  });
  return res.data.values || [];
}

const cache = new Map();
async function cached(key, ttlMs, loader) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value;
  const value = await loader();
  cache.set(key, { at: Date.now(), value });
  return value;
}
const clearCache = (...keys) => keys.forEach((k) => cache.delete(k));

// Writes a row at the real next empty row (same filter-proof approach as SchedulePayment.js)
async function writeRowAtEnd(name, lastCol, values) {
  const title = await realTitle(name);
  const res = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${quote(title)}!A:A` });
  const rowNum = (res.data.values || []).length + 1;
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${quote(title)}!A${rowNum}:${lastCol}${rowNum}`,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [values] },
  });
  return rowNum;
}
async function writeRowsAtEnd(name, lastCol, rows) {
  if (!rows.length) return null;
  const title = await realTitle(name);
  const res = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${quote(title)}!A:A` });
  const start = (res.data.values || []).length + 1;
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${quote(title)}!A${start}:${lastCol}${start + rows.length - 1}`,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: rows },
  });
  return start;
}

// ─── Data loaders ──────────────────────────────────────────────────────────
// Inventory: C Project, D Product, E Block, F Unit No, G Unit Type, H Floor, I Area, L Status
const loadInventory = () => cached('inventory', 60 * 1000, async () => {
  const rows = await readRange(TAB.INVENTORY, 'A2:L');
  return rows
    .map((r) => ({
      project: str(r[2]), product: str(r[3]), block: str(r[4]), unitNo: str(r[5]),
      unitType: str(r[6]), floor: str(r[7]), area: str(r[8]), status: str(r[11]),
    }))
    .filter((u) => u.project && u.unitNo);
});

const loadProjects = () => cached('projects', 5 * 60 * 1000, async () => {
  const rows = await readRange(TAB.PROJECTS, 'A2:A');
  const seen = new Set();
  return rows.map((r) => str(r[0])).filter((p) => p && !seen.has(norm(p)) && seen.add(norm(p)));
});

// Hold Unit: B Unit Code, C Project, D Product, E Block, F Unit No
const loadHoldKeys = () => cached('hold', 60 * 1000, async () => {
  const rows = await readRange(TAB.HOLD, 'A2:K');
  const keys = new Set();
  rows.forEach((r) => {
    if (str(r[1])) keys.add(codeKey(r[1]));
    // also accept the PROJECT-PRODUCT-BLOCK-UNIT format used by the old dropdown filter
    if (str(r[2]) && str(r[4]) && str(r[5])) {
      keys.add(codeKey(`${r[2]}-${r[3]}-${r[4]}-${r[5]}`));
      keys.add(codeKey(unitCodeFor(r[2], r[4], r[5])));
    }
  });
  return keys;
});

// Bookings: A ID, Q Unit Code, AF PDF, AJ Current Status
async function loadBookings() {
  const rows = await readRange(TAB.BOOKINGS, 'A2:AJ');
  return rows.map((r, i) => ({ rowNum: i + 2, row: r, id: str(r[0]), unitCode: str(r[16]), status: norm(r[35]) }));
}
const isCancelled = (b) => b.status.startsWith('cancel');

const loadActiveBookedCodes = () => cached('booked', 30 * 1000, async () => {
  const set = new Set();
  (await loadBookings()).forEach((b) => { if (b.id && b.unitCode && !isCancelled(b)) set.add(codeKey(b.unitCode)); });
  return set;
});

const loadPartners = () => cached('partners', 5 * 60 * 1000, async () => {
  const rows = await readRange(TAB.CP_DATA, 'A2:C');
  return rows
    .map((r) => ({ name: str(r[0]), contact: str(r[1]), uniqueId: str(r[2]) }))
    .filter((p) => p.name);
});

// Commission Settings: Setting | Value
const loadSettings = () => cached('settings', 60 * 1000, async () => {
  const rows = await readRange(TAB.SETTINGS, 'A2:B');
  const s = { downPaymentBrokerage: 2, kickersOnDownPayment: false, baseType: 'Basic Price' };
  rows.forEach((r) => {
    const k = norm(r[0]); const v = r[1];
    if (!k) return;
    if (k.includes('down') && k.includes('brokerage')) s.downPaymentBrokerage = num(v);
    else if (k.includes('kicker') && k.includes('down')) s.kickersOnDownPayment = ['yes', 'y', 'true', '1'].includes(norm(v));
    else if (k.includes('calculated on')) s.baseType = str(v) || 'Basic Price';
  });
  return s;
});

// Commission Structure: A Group, B Projects, C Min Deals, D Slab, E Brokerage, F.. kickers, then "Total (%)"
const loadStructure = () => cached('structure', 60 * 1000, async () => {
  const rows = await readRange(TAB.STRUCTURE, 'A1:Z');
  if (!rows.length) return { kickerCols: [], groups: [] };
  const header = rows[0].map(str);
  const brokerageIdx = header.findIndex((h) => norm(h).startsWith('brokerage'));
  const totalIdx = header.findIndex((h) => norm(h).startsWith('total'));
  const kickerCols = [];
  for (let c = brokerageIdx + 1; c < (totalIdx === -1 ? header.length : totalIdx); c++) {
    if (header[c]) kickerCols.push({ idx: c, name: header[c], label: header[c].replace(/\s*\(%\)\s*$/, '') });
  }
  const groups = [];
  let lastGroup = '', lastProjects = '';
  rows.slice(1).forEach((r) => {
    const minDeals = str(r[2]);
    if (minDeals === '' && !str(r[4])) return; // blank / notes row
    const groupName = str(r[0]) || lastGroup;
    const projects = str(r[1]) || lastProjects;
    lastGroup = groupName; lastProjects = projects;
    let g = groups.find((x) => x.name === groupName);
    if (!g) {
      g = { name: groupName, projects: projects.split(',').map(norm).filter(Boolean), slabs: [] };
      groups.push(g);
    }
    g.slabs.push({
      minDeals: num(minDeals) || 1,
      label: str(r[3]) || `${num(minDeals)} Deal`,
      brokerage: num(r[brokerageIdx]),
      kickers: kickerCols.map((k) => ({ ...k, offered: str(r[k.idx]) !== '', rate: num(r[k.idx]) })),
    });
  });
  groups.forEach((g) => g.slabs.sort((a, b) => a.minDeals - b.minDeals));
  return { kickerCols, groups };
});

// Channel Partner tab: B Booking ID, G Project, H Group, S Name, T Contact, U Unique ID, AF Amount
async function loadCpHistory() {
  const rows = await readRange(TAB.CP, 'A2:AF');
  return rows.map((r) => ({
    bookingId: str(r[1]), project: str(r[6]), group: str(r[7]),
    name: str(r[18]), contact: str(r[19]), uniqueId: str(r[20]), amount: num(r[31]),
  })).filter((r) => r.bookingId);
}

// Our Projects: A Project, B..K Stage 1..10 names
const loadProjectStages = () => cached('projectStages', 5 * 60 * 1000, async () => {
  const rows = await readRange(TAB.PROJECTS, 'A2:K');
  const map = new Map();
  rows.forEach((r) => {
    if (!str(r[0])) return;
    map.set(norm(r[0]), r.slice(1).map(str).filter(Boolean));
  });
  return map;
});

// Dates in the sheet may come back as dd/mm/yyyy or yyyy-mm-dd (with or without time)
function parseSheetDate(v) {
  const t = str(v);
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(t);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(t);
  if (m) return Date.UTC(+m[3], +m[2] - 1, +m[1]);
  return null;
}

// Payments Plans grouped by booking, for "Copy plan from booking"
async function loadPreviousPlans(project) {
  const [rows, bookings] = await Promise.all([readRange(TAB.PAYMENTS, 'A2:S'), loadBookings()]);
  const bookingDate = new Map(bookings.map((b) => [b.id, parseSheetDate(b.row[1])]));
  const cancelled = new Set(bookings.filter(isCancelled).map((b) => b.id));
  const plans = new Map();
  rows.forEach((r) => {
    const id = str(r[0]);
    if (!id || cancelled.has(id) || norm(r[9]) !== norm(project)) return;
    if (!plans.has(id)) plans.set(id, { bookingId: id, applicantName: str(r[2]), unitCode: str(r[8]), rows: [] });
    const type = norm(r[14]).startsWith('stage') ? 'Stage' : 'Schedule';
    const agreement = num(r[6]);
    const percent = str(r[18]) !== '' ? num(r[18])
      : type === 'Stage' ? num(r[15])
      : agreement ? round2((num(r[16]) / agreement) * 100) : 0;
    const due = type === 'Schedule' ? parseSheetDate(r[15]) : null;
    const booked = bookingDate.get(id);
    plans.get(id).rows.push({
      type, milestone: str(r[17]), percent,
      daysFromBooking: due !== null && booked ? Math.round((due - booked) / 86400000) : null,
    });
  });
  return [...plans.values()].reverse(); // newest first
}

// ─── Commission engine (mirrors getCommissionPreview from Code.gs) ─────────
function samePartner(row, p) {
  if (p.uniqueId && row.uniqueId) return norm(row.uniqueId) === norm(p.uniqueId);
  const pc = digits(p.contact).slice(-10), rc = digits(row.contact).slice(-10);
  if (pc && rc) return pc === rc;
  return norm(row.name) === norm(p.name);
}

function computeCommission({ structure, settings, history, cancelledIds, project, partner, flags }) {
  const group = structure.groups.find((g) => g.projects.includes(norm(project)));
  const mine = history.filter((h) => !cancelledIds.has(h.bookingId) && samePartner(h, partner));
  const stats = {
    totalDeals: mine.length,
    totalCommission: round2(mine.reduce((s, h) => s + h.amount, 0)),
  };
  if (!group) return { configured: false, project, ...stats, previousDeals: 0, groupCommission: 0 };

  const inGroup = mine.filter((h) => norm(h.group) === norm(group.name)
    || group.projects.includes(norm(h.project)));
  const previousDeals = inGroup.length;
  const dealNumber = previousDeals + 1;
  const slab = [...group.slabs].reverse().find((s) => dealNumber >= s.minDeals) || group.slabs[0];

  const downPayment = !!(flags && flags.downPayment);
  const kickersAllowed = !downPayment || settings.kickersOnDownPayment;
  const selected = new Set(((flags && flags.kickers) || []).map(norm));
  const kickers = slab.kickers.filter((k) => k.offered).map((k) => ({
    name: k.name, label: k.label, rate: k.rate,
    applied: kickersAllowed && selected.has(norm(k.name)),
  }));
  const brokerage = downPayment ? settings.downPaymentBrokerage : slab.brokerage;
  const kickerTotal = kickers.filter((k) => k.applied).reduce((s, k) => s + k.rate, 0);

  return {
    configured: true, project, group: group.name,
    dealNumber, previousDeals, slabLabel: slab.label,
    brokerage: round2(brokerage), downPayment, downPaymentBrokerage: settings.downPaymentBrokerage,
    kickers, kickersAllowed, kickerTotal: round2(kickerTotal),
    total: round2(brokerage + kickerTotal), baseType: settings.baseType,
    groupCommission: round2(inGroup.reduce((s, h) => s + h.amount, 0)), ...stats,
    allKickerNames: structure.kickerCols.map((k) => k.name),
  };
}

function commissionBase(baseType, { basicPrice, discount, agreementValue }) {
  const t = norm(baseType);
  if (t.includes('agreement')) return agreementValue;
  if (t.includes('discount') || t.includes('net')) return Math.max(basicPrice - discount, 0);
  return basicPrice;
}

async function commissionFor(project, partner, flags) {
  const [structure, settings, history, bookings] = await Promise.all([
    loadStructure(), loadSettings(), loadCpHistory(), loadBookings(),
  ]);
  const cancelledIds = new Set(bookings.filter(isCancelled).map((b) => b.id));
  return computeCommission({ structure, settings, history, cancelledIds, project, partner, flags });
}

// ─── Unit availability ─────────────────────────────────────────────────────
async function unitStatus(project, product, block, unitNo) {
  const unitCode = unitCodeFor(project, block, unitNo);
  if (!unitCode) return { unitCode: '', available: null, reason: '' };
  const [hold, booked] = await Promise.all([loadHoldKeys(), loadActiveBookedCodes()]);
  const keys = [codeKey(unitCode), codeKey(`${project}-${product}-${block}-${unitNo}`)];
  if (keys.some((k) => hold.has(k))) return { unitCode, available: false, reason: `Unit ${unitCode} is on hold` };
  if (booked.has(codeKey(unitCode))) return { unitCode, available: false, reason: `Unit ${unitCode} is already booked` };
  return { unitCode, available: true, reason: '' };
}

// ═══════════════════════════════════════════════════════════════════════════
// ROUTES
// ═══════════════════════════════════════════════════════════════════════════

router.get('/booking/projects', async (req, res) => {
  try {
    res.json({ success: true, data: await loadProjects() });
  } catch (err) {
    console.error('GET /booking/projects error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// Mirrors getAllData(project, product, block, unitNo) from Code.gs
router.get('/booking/unit-data', async (req, res) => {
  try {
    const project = str(req.query.project), product = str(req.query.product);
    const block = str(req.query.block), unitNo = str(req.query.unitNo);
    const empty = { products: [], blocks: [], units: [], unitTypes: [], size: '', unitType: '', unitCode: '', available: null, reason: '' };
    if (!project) return res.json({ success: true, data: empty });

    const [inventory, hold, booked] = await Promise.all([loadInventory(), loadHoldKeys(), loadActiveBookedCodes()]);
    const vacant = inventory.filter((u) => norm(u.project) === norm(project) && norm(u.status) === 'vacant'
      && !hold.has(codeKey(unitCodeFor(u.project, u.block, u.unitNo)))
      && !hold.has(codeKey(`${u.project}-${u.product}-${u.block}-${u.unitNo}`))
      && !booked.has(codeKey(unitCodeFor(u.project, u.block, u.unitNo))));

    const uniq = (arr) => [...new Set(arr.filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const byProduct = product ? vacant.filter((u) => norm(u.product) === norm(product)) : vacant;
    const byBlock = block ? byProduct.filter((u) => norm(u.block) === norm(block)) : byProduct;
    const unit = unitNo
      ? inventory.find((u) => norm(u.project) === norm(project) && norm(u.block) === norm(block)
          && norm(u.unitNo) === norm(unitNo) && (!product || norm(u.product) === norm(product)))
      : null;

    const status = await unitStatus(project, product, block, unitNo);
    res.json({
      success: true,
      data: {
        products: uniq(vacant.map((u) => u.product)),
        blocks: uniq(byProduct.map((u) => u.block)),
        units: uniq(byBlock.map((u) => u.unitNo)),
        unitTypes: uniq(byBlock.map((u) => u.unitType)),
        size: unit ? unit.area : '',
        unitType: unit ? unit.unitType : '',
        ...status,
      },
    });
  } catch (err) {
    console.error('GET /booking/unit-data error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/booking/channel-partners', async (req, res) => {
  try {
    res.json({ success: true, data: await loadPartners() });
  } catch (err) {
    console.error('GET /booking/channel-partners error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/booking/milestones', async (req, res) => {
  try {
    const stages = await loadProjectStages();
    res.json({ success: true, data: stages.get(norm(req.query.project)) || [] });
  } catch (err) {
    console.error('GET /booking/milestones error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/booking/previous-plans', async (req, res) => {
  try {
    const project = str(req.query.project);
    if (!project) return res.json({ success: true, data: [] });
    res.json({ success: true, data: await loadPreviousPlans(project) });
  } catch (err) {
    console.error('GET /booking/previous-plans error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/booking/commission-preview', async (req, res) => {
  try {
    const { project, name, contact = '', uniqueId = '', flags = {} } = req.body || {};
    if (!str(project) || !str(name)) return res.status(400).json({ success: false, message: 'Project and partner name are required' });
    const data = await commissionFor(project, { name, contact, uniqueId }, flags);
    res.json({ success: true, data });
  } catch (err) {
    console.error('POST /booking/commission-preview error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── PAYMENT PLAN (mixed Schedule + Stage rows) ───────────────────────────
// Each row: { type: 'Schedule'|'Stage', milestone, percent, date, amount }
//   Stage    → % of the full Agreement Value (Balance to Receive)
//   Schedule → a date, plus EITHER a % of the Agreement Value OR a fixed ₹ amount
// All rows together must equal the Balance to Receive.
function normalisePlan(b) {
  if (Array.isArray(b.paymentPlan)) {
    return b.paymentPlan.map((r) => {
      const type = norm(r.type) === 'stage' ? 'Stage' : 'Schedule';
      const hasPct = str(r.percent) !== '' && num(r.percent) > 0;
      return {
        type, milestone: str(r.milestone),
        date: type === 'Schedule' ? str(r.date) : '',
        percent: hasPct ? num(r.percent) : null,
        amount: !hasPct && type === 'Schedule' ? num(r.amount) : null,
      };
    });
  }
  // old payload shape (Schedule Wise / Stage Wise only)
  if (b.paymentType === 'Stage Wise') return (b.stageDetails || []).map((r) => ({ type: 'Stage', milestone: '', percent: num(r.percent), amount: null, date: '' }));
  return (b.scheduleDetails || []).map((r) => ({ type: 'Schedule', milestone: '', date: str(r.date), amount: num(r.amount), percent: null }));
}

// Works out every row's ₹ amount. Rounding difference (max ₹1) goes on the last %-row.
function pricePlan(plan, balance) {
  const out = plan.map((r) => ({ ...r, amount: r.percent !== null ? round2((balance * r.percent) / 100) : round2(r.amount) }));
  const diff = round2(balance - out.reduce((t, r) => t + r.amount, 0));
  const lastPct = [...out].reverse().find((r) => r.percent !== null);
  if (lastPct && diff !== 0 && Math.abs(diff) <= 1) lastPct.amount = round2(lastPct.amount + diff);
  return out.map((r) => ({ ...r, percentShown: r.percent !== null ? r.percent : (balance ? round2((r.amount / balance) * 100) : 0) }));
}

function planErrors(plan, balance) {
  const errors = [];
  if (!plan.length) return ['Add at least one payment to the payment plan'];
  if (plan.some((r) => r.type === 'Schedule' && !r.date)) errors.push('Every Schedule payment needs a date');
  if (plan.some((r) => r.type === 'Stage' && !(r.percent > 0))) errors.push('Every Stage payment needs a %');
  if (plan.some((r) => r.type === 'Schedule' && r.percent === null && !(r.amount > 0))) errors.push('Every Schedule payment needs a % or an amount');
  const total = pricePlan(plan, balance).reduce((t, r) => t + r.amount, 0);
  if (Math.abs(total - balance) > 0.01) {
    errors.push(`Payment plan total (${round2(total)}) must equal Balance to Receive (${round2(balance)})`);
  }
  return errors;
}

function planType(plan) {
  const hasS = plan.some((r) => r.type === 'Schedule'), hasT = plan.some((r) => r.type === 'Stage');
  return hasS && hasT ? 'Schedule + Stage' : hasT ? 'Stage Wise' : 'Schedule Wise';
}

// ─── SUBMIT ────────────────────────────────────────────────────────────────
function validateBooking(b) {
  const errors = [];
  if (!Array.isArray(b.allApplicants) || !b.allApplicants.length) errors.push('At least one applicant is required');
  (b.allApplicants || []).forEach((a, i) => {
    if (!str(a.applicantName)) errors.push(`Applicant ${i + 1}: name is required`);
    if (digits(a.contact).length < 10) errors.push(`Applicant ${i + 1}: contact must have at least 10 digits`);
    if (!str(a.fatherName)) errors.push(`Applicant ${i + 1}: father's/husband's name is required`);
    if (!str(a.currentAddress)) errors.push(`Applicant ${i + 1}: address is required`);
  });
  ['project', 'product', 'block', 'unitNo', 'soldThrough'].forEach((k) => {
    if (!str(b[k])) errors.push(`${k} is required`);
  });
  if (num(b.basicPrice) <= 0) errors.push('Basic Price must be greater than 0');

  errors.push(...planErrors(normalisePlan(b), num(b.balanceToReceive)));
  if (b.soldThrough === 'Channel Partner') {
    const cp = b.channelPartnerData || {};
    if (!str(cp.name)) errors.push('Channel Partner Name is required');
    if (!str(cp.contact)) errors.push('Channel Partner Contact is required');
  }
  return errors;
}

router.post('/booking/submit', async (req, res) => {
  const b = req.body || {};
  try {
    const errors = validateBooking(b);
    if (errors.length) return res.status(400).json({ success: false, message: errors[0], errors });

    // Recalculate money on the server — never trust totals sent by the browser
    const basicPrice = num(b.basicPrice), discount = num(b.discount);
    const waterCharges = num(b.waterCharges), electricalCharges = num(b.electricalCharges);
    const maintenance = num(b.maintenance), parkFacingCharges = num(b.parkFacingCharges);
    const cornerFacingCharges = num(b.cornerFacingCharges), gst = num(b.gst);
    const subtotal = basicPrice - discount + waterCharges + electricalCharges + maintenance + parkFacingCharges + cornerFacingCharges;
    const agreementValue = round2(subtotal + (subtotal * gst) / 100);
    const bookingAmount = 0;
    const balanceToReceive = agreementValue;
    if (Math.abs(agreementValue - num(b.agreementValue)) > 1) {
      return res.status(400).json({ success: false, message: 'Agreement Value mismatch — please refresh the form and try again' });
    }

    const project = str(b.project), product = str(b.product), block = str(b.block), unitNo = str(b.unitNo);
    const unitCode = unitCodeFor(project, block, unitNo);

    // 1. Availability (hold + active bookings) — fresh read, no cache
    clearCache('hold', 'booked');
    const status = await unitStatus(project, product, block, unitNo);
    if (!status.available) return res.status(409).json({ success: false, message: `⚠️ ${status.reason}` });

    // 2. New Booking ID (B084 → B085) and Invoice Number
    const bookings = await loadBookings();
    const maxNo = bookings.reduce((m, x) => {
      const mm = /^B(\d+)$/i.exec(x.id);
      return mm ? Math.max(m, parseInt(mm[1], 10)) : m;
    }, 0);
    const seq = String(maxNo + 1).padStart(3, '0');
    const bookingId = `B${seq}`;
    const invoiceNumber = `INV${seq}`;

    // Unit size / type from Inventory (fallback to what the form sent)
    const inventory = await loadInventory();
    const unit = inventory.find((u) => norm(u.project) === norm(project) && norm(u.block) === norm(block) && norm(u.unitNo) === norm(unitNo));
    const sizeNum = num(unit ? unit.area : b.size);
    const sizeText = sizeNum ? `${sizeNum.toFixed(4)} Sqft` : str(b.size);
    const unitType = str(b.unitType) || (unit ? unit.unitType : '');
    const perSqftRate = sizeNum > 0 ? basicPrice / sizeNum : 0;

    const apps = b.allApplicants;
    const join = (key, sep = ', ') => apps.map((a) => str(a[key])).filter(Boolean).join(sep);
    const applicantName = join('applicantName');
    const contact = apps.map((a) => str(a.contact)).join(', ');
    const email = join('email');
    const currentAddress = join('currentAddress', ' | ');
    const pan = apps.map((a) => str(a.panCardNumber).toUpperCase()).filter(Boolean).join(', ');
    const aadhar = join('aadharCardNumber');
    const now = nowIST();

    const plan = pricePlan(normalisePlan(b), balanceToReceive);
    const paymentType = planType(plan);
    const count = plan.length;

    const baseUrl = (process.env.BACKEND_PUBLIC_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    // Backup link (server route). Replaced by the Google Drive link after upload.
    const serverPdfUrl = `${baseUrl}/api/payment/booking/invoice/${bookingId}`;
    const soldBy = str(b.soldThrough);
    const text = (v) => (str(v) ? `'${str(v)}` : ''); // keep numbers like phone / Aadhar as text

    // 3. Bookings row (A → AI, same 35 columns as the Apps Script)
    const bookingRow = [
      bookingId, now.sheet, applicantName, join('fatherName'), text(contact), email, currentAddress,
      pan, text(aadhar), project, product, block, unitNo, unitType,
      sizeText, perSqftRate, unitCode, basicPrice, discount, waterCharges, electricalCharges,
      maintenance, parkFacingCharges, cornerFacingCharges, gst, agreementValue, bookingAmount,
      balanceToReceive, paymentType, count, invoiceNumber, `=HYPERLINK("${serverPdfUrl}","📄 View PDF")`,
      soldBy, str(b.remark), join('dob'),
    ];
    const bookingRowNum = await writeRowAtEnd(TAB.BOOKINGS, 'AI', bookingRow);

    // 4. Race check: if someone else booked the same unit / took the same ID at the same moment,
    //    the earlier row wins and ours is cleared.
    const after = await loadBookings();
    const clash = after.find((x) => x.rowNum !== bookingRowNum && x.rowNum < bookingRowNum && !isCancelled(x)
      && (codeKey(x.unitCode) === codeKey(unitCode) || x.id === bookingId));
    if (clash) {
      const title = await realTitle(TAB.BOOKINGS);
      await sheets.spreadsheets.values.clear({ spreadsheetId, range: `${quote(title)}!A${bookingRowNum}:AI${bookingRowNum}` });
      clearCache('booked');
      const why = clash.id === bookingId ? 'another booking was saved at the same moment' : `unit ${unitCode} was just booked`;
      return res.status(409).json({ success: false, message: `⚠️ Not saved — ${why}. Please try again.` });
    }

    // 5. Payment rows → single "Payments Plans" tab (Schedule and Stage rows together)
    const typeCount = { Schedule: 0, Stage: 0 };
    const paymentRows = plan.map((p, i) => {
      typeCount[p.type] += 1;
      return [
        bookingId, `${bookingId}_${String(i + 1).padStart(2, '0')}`, applicantName, text(contact), email, currentAddress,
        agreementValue, bookingAmount, unitCode, project, block, unitNo, unitType, sizeText,
        `${p.type} ${typeCount[p.type]}`, p.type === 'Schedule' ? p.date : p.percent, p.amount,
        p.milestone, p.percentShown, // R Milestone Name, S Percentage (%)
      ];
    });
    await writeRowsAtEnd(TAB.PAYMENTS, 'S', paymentRows);

    // 6. Channel Partner row (commission recalculated on the server)
    let commission = null;
    if (soldBy === 'Channel Partner') {
      const cp = b.channelPartnerData || {};
      const partner = { name: str(cp.name), contact: str(cp.contact), uniqueId: str(cp.uniqueId) };
      const c = await commissionFor(project, partner, cp.flags || {});
      const baseType = c.configured ? c.baseType : (await loadSettings()).baseType;
      const commissionPercent = c.configured ? c.total : num(cp.commissionPercent); // manual % only when project not in structure
      const baseAmount = commissionBase(baseType, { basicPrice, discount, agreementValue });
      const commissionAmount = round2((baseAmount * commissionPercent) / 100);
      const structure = await loadStructure();
      const kickerCells = structure.kickerCols.map((k) => {
        const kk = (c.kickers || []).find((x) => x.name === k.name);
        return kk ? (kk.applied ? kk.rate : 0) : '';
      });
      commission = { ...c, commissionPercent, commissionAmount };
      const cpRow = [
        now.date, bookingId, now.date, applicantName, text(contact), email,
        project, c.group || '', product, block, unitNo, unitType, sizeText, unitCode,
        basicPrice, discount, agreementValue, paymentType,
        partner.name, text(partner.contact), partner.uniqueId,
        c.previousDeals || 0, c.dealNumber || 1, c.slabLabel || 'Manual (not in structure)',
        c.configured ? c.brokerage : commissionPercent, c.downPayment ? 'Yes' : 'No',
        (c.kickers || []).filter((k) => k.applied).map((k) => k.label).join(', ') || 'None',
        c.kickerTotal || 0, commissionPercent, baseType, baseAmount, commissionAmount, str(b.remark),
        ...kickerCells,
      ];
      const lastCol = colLetter(cpRow.length);
      await writeRowAtEnd(TAB.CP, lastCol, cpRow);
    }

    // 7. Invoice PDF → Google Drive (same as Bill upload) → link in Bookings!AF
    let pdfUrl = serverPdfUrl;
    let invoiceWarning = '';
    try {
      pdfUrl = await createAndUploadInvoice(bookingRow, paymentRows, bookingRowNum);
    } catch (e) {
      console.error('Invoice Drive upload failed:', e.message);
      invoiceWarning = `Booking saved, but the invoice could not be uploaded to Google Drive (${e.message}). The server link has been saved instead.`;
    }

    clearCache('booked');
    res.json({
      success: true,
      message: `Booking ${bookingId} saved for unit ${unitCode}`,
      bookingId, invoiceNumber, unitCode, pdfUrl, invoiceWarning, agreementValue, commission,
    });
  } catch (err) {
    console.error('POST /booking/submit error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
});

function colLetter(n) {
  let s = '';
  while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); }
  return s;
}

// ─── INVOICE PDF ───────────────────────────────────────────────────────────
// Bookings row (A..AI) + Payments Plans rows (A..S) → PDF Buffer
function fmtDateText(v) {
  const t = str(v);
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(t);
  return m ? `${m[3].padStart(2, '0')}/${m[2].padStart(2, '0')}/${m[1]}` : t;
}

function buildInvoicePdf(r, payments) {
  return new Promise((resolve, reject) => {
    // leading ' (used to keep phone / Aadhar as text in the sheet) is removed for the PDF
    const v = (i) => str(r[i]).replace(/^'/, '');
    const money = (i) => `Rs. ${num(r[i]).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const ensureSpace = (h = 30) => { if (doc.y + h > doc.page.height - 50) doc.addPage(); };

    doc.fontSize(18).font('Helvetica-Bold').text('BOOKING INVOICE', { align: 'center' });
    doc.moveDown(0.3).fontSize(10).font('Helvetica')
      .text(`Invoice No: ${v(30)}     Booking ID: ${v(0)}     Date: ${fmtDateText(v(1))}`, { align: 'center' });
    doc.moveDown(1);

    const heading = (title) => {
      ensureSpace(50);
      doc.x = 40;
      doc.font('Helvetica-Bold').fontSize(12).fillColor('#1a73e8').text(title, 40);
      doc.moveTo(40, doc.y + 2).lineTo(555, doc.y + 2).strokeColor('#d0d7e2').stroke();
      doc.moveDown(0.4).fillColor('black').fontSize(10);
    };

    const section = (title, pairs) => {
      heading(title);
      pairs.forEach(([k, val]) => {
        if (!str(val)) return;
        ensureSpace(30);
        const y = doc.y;
        doc.font('Helvetica-Bold').text(k, 40, y, { width: 170 });
        const afterLabel = doc.y;
        doc.font('Helvetica').text(str(val), 215, y, { width: 340 });
        doc.y = Math.max(doc.y, afterLabel);
        doc.moveDown(0.2);
      });
      doc.moveDown(0.6);
    };

    section('Applicant Details', [
      ['Applicant Name', v(2)], ['Father / Husband Name', v(3)], ['Contact', v(4)], ['Email', v(5)],
      ['Address', v(6)], ['PAN', v(7)], ['Aadhar', v(8)], ['Date of Birth', v(34)],
    ]);
    section('Unit Details', [
      ['Project', v(9)], ['Product', v(10)], ['Block', v(11)], ['Unit No', v(12)], ['Unit Type', v(13)],
      ['Size', v(14)], ['Unit Code', v(16)],
      ['Per Sqft Rate', num(r[15]) ? `Rs. ${num(r[15]).toLocaleString('en-IN', { maximumFractionDigits: 2 })}` : ''],
    ]);
    section('Financial Details', [
      ['Basic Price', money(17)], ['Discount', num(r[18]) ? money(18) : ''],
      ['Water Charges', num(r[19]) ? money(19) : ''], ['Electrical Charges', num(r[20]) ? money(20) : ''],
      ['Maintenance', num(r[21]) ? money(21) : ''], ['Park Facing Charges', num(r[22]) ? money(22) : ''],
      ['Corner Facing Charges', num(r[23]) ? money(23) : ''], ['GST', num(r[24]) ? `${num(r[24])}%` : ''],
      ['Agreement Value', money(25)], ['Balance to Receive', money(27)],
    ]);

    if (payments.length) {
      heading(`Payment Plan (${v(28)})`);
      payments.forEach((p) => {
        ensureSpace(30);
        const y = doc.y;
        const isStage = norm(p[14]).startsWith('stage');
        const when = isStage
          ? `${num(p[18] || p[15])}%`
          : `${fmtDateText(p[15])}${str(p[18]) !== '' ? `  (${num(p[18])}%)` : ''}`;
        doc.font('Helvetica-Bold').text(str(p[14]), 40, y, { width: 70 });
        doc.font('Helvetica').text(str(p[17]) || '-', 112, y, { width: 190 });
        const afterMilestone = doc.y;
        doc.text(when, 305, y, { width: 130 });
        doc.text(`Rs. ${num(p[16]).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, 435, y, { width: 120, align: 'right' });
        doc.y = Math.max(doc.y, afterMilestone);
        doc.moveDown(0.25);
      });
      if (payments.some((p) => str(p[18]) !== '')) {
        doc.x = 40;
        doc.moveDown(0.3).fontSize(8).fillColor('#666666').text('Percentages are of the Agreement Value.', 40);
        doc.fillColor('black').fontSize(10);
      }
      doc.moveDown(0.6);
    }
    section('Other', [['Unit Sold Through', v(32)], ['Remark', v(33)]]);

    ensureSpace(60);
    doc.x = 40;
    doc.moveDown(2).fontSize(9).fillColor('#666666')
      .text('This is a system-generated booking invoice.', 40, doc.y, { width: 515, align: 'center' });
    doc.end();
  });
}

// Same as the Bill upload: put the file in the Drive folder and make it "anyone with the link can view"
async function uploadInvoiceToDrive(buffer, fileName) {
  if (!drive) throw new Error('Google Drive client is not exported from config/googleSheet');
  const folderId = process.env.BOOKING_INVOICE_FOLDER_ID ;
  if (!folderId) throw new Error('GOOGLE_DRIVE_FOLDER_ID (or BOOKING_INVOICE_FOLDER_ID) is not set in .env');

  const body = new stream.PassThrough();
  body.end(buffer);
  const created = await drive.files.create({
    requestBody: { name: fileName, mimeType: 'application/pdf', parents: [folderId] },
    media: { mimeType: 'application/pdf', body },
    fields: 'id',
    supportsAllDrives: true,
  });
  await drive.permissions.create({
    fileId: created.data.id,
    requestBody: { role: 'reader', type: 'anyone' },
    supportsAllDrives: true,
  });
  return `https://drive.google.com/file/d/${created.data.id}/view`;
}

// Writes the link into Bookings column AF
async function setInvoiceLink(rowNum, url) {
  const title = await realTitle(TAB.BOOKINGS);
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${quote(title)}!AF${rowNum}`,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [[`=HYPERLINK("${url}","📄 View PDF")`]] },
  });
}

async function createAndUploadInvoice(bookingRow, paymentRows, rowNum) {
  const id = str(bookingRow[0]);
  const pdf = await buildInvoicePdf(bookingRow, paymentRows);
  const url = await uploadInvoiceToDrive(pdf, `${str(bookingRow[30]) || 'INV'}_${id}.pdf`);
  await setInvoiceLink(rowNum, url);
  return url;
}

// Opens / downloads the PDF directly from the server (backup, always works)
router.get('/booking/invoice/:bookingId', async (req, res) => {
  try {
    const id = str(req.params.bookingId).toUpperCase();
    const bookings = await loadBookings();
    const found = bookings.find((x) => x.id.toUpperCase() === id);
    if (!found) return res.status(404).send('Booking not found');
    const payments = (await readRange(TAB.PAYMENTS, 'A2:S').catch(() => []))
      .filter((p) => str(p[0]).toUpperCase() === id);

    const pdf = await buildInvoicePdf(found.row, payments);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${str(found.row[30]) || id}.pdf"`);
    res.send(pdf);
  } catch (err) {
    console.error('GET /booking/invoice error:', err.message);
    if (!res.headersSent) res.status(500).send('Could not generate invoice: ' + err.message);
  }
});

// Re-create the PDF on Drive for an old booking whose link does not open
router.post('/booking/invoice/:bookingId/regenerate', async (req, res) => {
  try {
    const id = str(req.params.bookingId).toUpperCase();
    const bookings = await loadBookings();
    const found = bookings.find((x) => x.id.toUpperCase() === id);
    if (!found) return res.status(404).json({ success: false, message: 'Booking not found' });
    const payments = (await readRange(TAB.PAYMENTS, 'A2:S').catch(() => []))
      .filter((p) => str(p[0]).toUpperCase() === id);
    const pdfUrl = await createAndUploadInvoice(found.row, payments, found.rowNum);
    res.json({ success: true, message: `Invoice for ${id} uploaded to Drive`, pdfUrl });
  } catch (err) {
    console.error('POST /booking/invoice/regenerate error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// exported for tests
router._test = { buildInvoicePdf, unitCodeFor, computeCommission, commissionBase, validateBooking, colLetter, normalisePlan, planErrors, pricePlan };
module.exports = router;