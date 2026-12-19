// import React, { useEffect, useMemo, useRef, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import {
//   ArrowLeft, UserPlus, User, X, Building2, IndianRupee, CalendarDays, Handshake,
//   CheckCircle2, AlertTriangle, Loader2, FileText, Pencil, Trash2, ChevronDown, PlusCircle,
// } from 'lucide-react';
// import {
//   useGetBookingProjectsQuery,
//   useGetBookingUnitDataQuery,
//   useGetBookingChannelPartnersQuery,
//   useGetBookingMilestonesQuery,
//   useGetCommissionPreviewMutation,
//   useSubmitBookingMutation,
// } from '../../features/SchedulePayment/BookingFormSlice';

// /* ─── helpers ─── */
// const n = (v) => parseFloat(v) || 0;
// const inr = (v, d = 2) =>
//   '₹' + (Number(v) || 0).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
// const pct = (v) => (Number(v) || 0).toFixed(2) + '%';
// const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
// const AADHAR_RE = /^[0-9]{12}$/;
// const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// function useDebounced(value, ms = 350) {
//   const [v, setV] = useState(value);
//   useEffect(() => {
//     const t = setTimeout(() => setV(value), ms);
//     return () => clearTimeout(t);
//   }, [value, ms]);
//   return v;
// }

// const emptyApplicant = {
//   applicantName: '', contact: '', email: '', fatherName: '', currentAddress: '',
//   panCardNumber: '', aadharCardNumber: '', dob: '',
// };

// /* ─── small UI pieces ─── */
// const inputCls =
//   'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white disabled:bg-gray-50';
// const roCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 text-gray-700';

// const Field = ({ label, required, hint, children, className = '' }) => (
//   <div className={className}>
//     <label className="block text-xs font-semibold text-gray-600 mb-1">
//       {label} {required && <span className="text-red-500">*</span>}
//       {hint && <span className="font-normal text-gray-400"> ({hint})</span>}
//     </label>
//     {children}
//   </div>
// );

// const ICON_COLORS = {
//   blue: 'text-blue-600', indigo: 'text-indigo-600', emerald: 'text-emerald-600',
//   amber: 'text-amber-600', purple: 'text-purple-600',
// };

// const Section = ({ icon: Icon, title, color = 'blue', children, defaultOpen = true }) => {
//   const [open, setOpen] = useState(defaultOpen);
//   return (
//     <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
//       <button
//         type="button"
//         onClick={() => setOpen(!open)}
//         className="w-full flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-slate-50 to-white border-b border-gray-100"
//       >
//         <span className="flex items-center gap-2 font-semibold text-gray-800">
//           <Icon size={18} className={ICON_COLORS[color]} /> {title}
//         </span>
//         <ChevronDown size={18} className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
//       </button>
//       {open && <div className="p-5 space-y-4">{children}</div>}
//     </div>
//   );
// };

// const Badge = ({ tone, children }) => {
//   const tones = {
//     green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
//     blue: 'bg-blue-50 text-blue-700 border-blue-200',
//     amber: 'bg-amber-50 text-amber-800 border-amber-200',
//     red: 'bg-red-50 text-red-700 border-red-200',
//   };
//   return <div className={`text-xs font-medium px-3 py-2 rounded-lg border ${tones[tone]}`}>{children}</div>;
// };

// /* ═══════════════════════════════════════════════════════════════════════ */

// const BookingForm = () => {
//   const navigate = useNavigate();
//   const topRef = useRef(null);

//   /* applicants */
//   const [applicants, setApplicants] = useState([]);
//   const [modal, setModal] = useState(null); // { mode: 'add'|'edit'|'view', index, data }

//   /* unit */
//   const [project, setProject] = useState('');
//   const [product, setProduct] = useState('');
//   const [block, setBlock] = useState('');
//   const [unitNo, setUnitNo] = useState('');
//   const [unitType, setUnitType] = useState('');

//   /* money */
//   const [money, setMoney] = useState({
//     basicPrice: '', discount: '', waterCharges: '', electricalCharges: '', maintenance: '',
//     gst: '', parkFacingCharges: '', cornerFacingCharges: '',
//   });

//   /* payment plan — each row is a Schedule (date + % or ₹) or a Stage (%); % is of the full Agreement Value */
//   const [plan, setPlan] = useState([]); // [{ type: 'Schedule'|'Stage', milestone, date, percent, amount }]

//   /* sales */
//   const [soldThrough, setSoldThrough] = useState('');
//   const [cp, setCp] = useState({ name: '', contact: '', uniqueId: '' });
//   const [cpState, setCpState] = useState('none'); // none | match | new | ambiguous
//   const [kickers, setKickers] = useState({});
//   const [downPayment, setDownPayment] = useState(false);
//   const [manualPercent, setManualPercent] = useState('');
//   const [remark, setRemark] = useState('');

//   /* feedback */
//   const [error, setError] = useState('');
//   const [success, setSuccess] = useState(null);

//   /* ─── data ─── */
//   const { data: projects = [], isLoading: projectsLoading } = useGetBookingProjectsQuery();

//   const unitArgsKey = useDebounced(
//     JSON.stringify({ project, product: product.trim(), block: block.trim(), unitNo: unitNo.trim() }), 300);
//   const unitArgs = useMemo(() => JSON.parse(unitArgsKey), [unitArgsKey]);
//   const { data: unitData, isFetching: unitFetching, isError: unitError } =
//     useGetBookingUnitDataQuery(unitArgs, { skip: !unitArgs.project });

//   const { data: milestones = [] } = useGetBookingMilestonesQuery(project, { skip: !project });

//   const isCP = soldThrough === 'Channel Partner';
//   const { data: partners = [] } = useGetBookingChannelPartnersQuery(undefined, { skip: !isCP });

//   const [fetchCommission, { data: commission, isLoading: commissionLoading, reset: resetCommission, error: commissionError }] =
//     useGetCommissionPreviewMutation();
//   const [submitBooking, { isLoading: submitting }] = useSubmitBookingMutation();

//   /* auto-fill unit type when the unit is picked */
//   useEffect(() => {
//     if (unitData?.unitType) setUnitType(unitData.unitType);
//   }, [unitData?.unitType]);

//   /* ─── calculations ─── */
//   const sizeNum = n(unitData?.size);
//   const subtotal =
//     n(money.basicPrice) - n(money.discount) + n(money.waterCharges) + n(money.electricalCharges) +
//     n(money.maintenance) + n(money.parkFacingCharges) + n(money.cornerFacingCharges);
//   const agreementValue = Math.round((subtotal + (subtotal * n(money.gst)) / 100) * 100) / 100;
//   const balanceToReceive = agreementValue;
//   const perSqft = n(money.basicPrice) > 0 && sizeNum > 0 ? n(money.basicPrice) / sizeNum : 0;

//   // Same maths as the server: % rows = % of Agreement Value; rounding (max ₹1) goes on the last % row
//   const r2 = (x) => Math.round(x * 100) / 100;
//   const priced = useMemo(() => {
//     const out = plan.map((r) => {
//       const hasPct = r.percent !== '' && n(r.percent) > 0;
//       return { ...r, hasPct, amt: hasPct ? r2((balanceToReceive * n(r.percent)) / 100) : r.type === 'Schedule' ? r2(n(r.amount)) : 0 };
//     });
//     const diff = r2(balanceToReceive - out.reduce((t, r) => t + r.amt, 0));
//     const last = [...out].reverse().find((r) => r.hasPct);
//     if (last && diff !== 0 && Math.abs(diff) <= 1) last.amt = r2(last.amt + diff);
//     return out;
//   }, [plan, balanceToReceive]);
//   const planTotal = r2(priced.reduce((t, r) => t + r.amt, 0));
//   const percentTotal = r2(priced.reduce((t, r) => t + (r.hasPct ? n(r.percent) : balanceToReceive ? (r.amt / balanceToReceive) * 100 : 0), 0));
//   const planError = (() => {
//     if (!plan.length) return 'Add at least one payment';
//     if (plan.some((r) => r.type === 'Schedule' && !r.date)) return 'Every Schedule payment needs a date';
//     if (priced.some((r) => r.type === 'Stage' && !r.hasPct)) return 'Every Stage payment needs a %';
//     if (priced.some((r) => r.type === 'Schedule' && !r.hasPct && !(n(r.amount) > 0))) return 'Every Schedule payment needs a % or an amount';
//     if (Math.abs(planTotal - balanceToReceive) > 0.01) {
//       const left = r2(balanceToReceive - planTotal);
//       return left > 0 ? `${inr(left)} still to be planned (${r2(100 - percentTotal)}%)` : `Plan is ${inr(-left)} more than the Balance to Receive`;
//     }
//     return '';
//   })();

//   const commissionBase = useMemo(() => {
//     const t = (commission?.baseType || 'Basic Price').toLowerCase();
//     if (t.includes('agreement')) return agreementValue;
//     if (t.includes('discount') || t.includes('net')) return Math.max(n(money.basicPrice) - n(money.discount), 0);
//     return n(money.basicPrice);
//   }, [commission?.baseType, agreementValue, money.basicPrice, money.discount]);

//   const commissionPercent = commission?.configured ? commission.total : n(manualPercent);
//   const commissionAmount = (commissionBase * commissionPercent) / 100;

//   /* ─── channel partner matching (same rules as the old form) ─── */
//   const nameCounts = useMemo(() => {
//     const c = {};
//     partners.forEach((p) => { const k = p.name.trim().toLowerCase(); c[k] = (c[k] || 0) + 1; });
//     return c;
//   }, [partners]);
//   const partnerLabel = (p) => (nameCounts[p.name.trim().toLowerCase()] > 1 ? `${p.name} (${p.contact})` : p.name);

//   const onPartnerName = (value) => {
//     const v = value.trim();
//     const labelMatch = partners.find((p) => `${p.name} (${p.contact})` === v);
//     const matches = partners.filter((p) => p.name.trim().toLowerCase() === v.toLowerCase());
//     const picked = labelMatch || (matches.length === 1 ? matches[0] : null);
//     if (picked) {
//       setCp({ name: picked.name, contact: picked.contact || '', uniqueId: picked.uniqueId || '' });
//       setCpState('match');
//     } else if (matches.length > 1) {
//       setCp({ name: value, contact: '', uniqueId: '' });
//       setCpState('ambiguous');
//     } else {
//       setCp((c) => ({ name: value, contact: cpState === 'match' ? '' : c.contact, uniqueId: '' }));
//       setCpState(v ? 'new' : 'none');
//     }
//   };

//   /* commission preview — debounced, re-runs when anything it depends on changes */
//   const selectedKickers = Object.keys(kickers).filter((k) => kickers[k]);
//   const commissionArgs = useDebounced(
//     JSON.stringify({ project, name: cp.name.trim(), contact: cp.contact.trim(), uniqueId: cp.uniqueId, kickers: selectedKickers, downPayment, cpState }),
//     400,
//   );
//   // keep the latest mutation functions in a ref so the effect only re-runs when the inputs change
//   const commissionFns = useRef({ fetchCommission, resetCommission });
//   commissionFns.current = { fetchCommission, resetCommission };
//   useEffect(() => {
//     const a = JSON.parse(commissionArgs);
//     const { fetchCommission: fetchIt, resetCommission: resetIt } = commissionFns.current;
//     if (!isCP || !a.project || !a.name || a.cpState === 'ambiguous') { resetIt(); return; }
//     fetchIt({
//       project: a.project, name: a.name, contact: a.contact, uniqueId: a.uniqueId,
//       flags: { kickers: a.kickers, downPayment: a.downPayment },
//     });
//   }, [commissionArgs, isCP]);

//   /* ─── handlers ─── */
//   const setM = (k) => (e) => setMoney((m) => ({ ...m, [k]: e.target.value }));

//   const changeProject = (v) => { setProject(v); setProduct(''); setBlock(''); setUnitNo(''); setUnitType(''); };
//   const changeProduct = (v) => { setProduct(v); setBlock(''); setUnitNo(''); setUnitType(''); };
//   const changeBlock = (v) => { setBlock(v); setUnitNo(''); setUnitType(''); };

//   const addPayment = (type) => setPlan((l) => [...l, { type, milestone: '', date: '', percent: '', amount: '' }]);
//   const updatePayment = (i, patch) => setPlan((l) => l.map((r, j) => (j === i ? { ...r, ...patch } : r)));
//   const removePayment = (i) => setPlan((l) => l.filter((_, j) => j !== i));
//   const movePayment = (i, d) => setPlan((l) => {
//     const j = i + d; if (j < 0 || j >= l.length) return l;
//     const c = [...l]; [c[i], c[j]] = [c[j], c[i]]; return c;
//   });
//   const changeSoldThrough = (v) => {
//     setSoldThrough(v);
//     setCp({ name: '', contact: '', uniqueId: '' }); setCpState('none');
//     setKickers({}); setDownPayment(false); setManualPercent(''); resetCommission();
//   };

//   /* applicant modal */
//   const openAdd = () => setModal({ mode: 'add', index: -1, data: { ...emptyApplicant } });
//   const saveApplicant = () => {
//     const a = modal.data;
//     const errs = [];
//     if (!a.applicantName.trim()) errs.push('Name is required');
//     if (!a.contact.trim()) errs.push('Contact is required');
//     else if (a.contact.replace(/\D/g, '').length < 10) errs.push('Contact must have at least 10 digits');
//     if (!a.fatherName.trim()) errs.push("Father's/Husband's Name is required");
//     if (!a.currentAddress.trim()) errs.push('Address is required');
//     if (a.email.trim() && !EMAIL_RE.test(a.email.trim())) errs.push('Invalid email format');
//     if (a.panCardNumber.trim() && !PAN_RE.test(a.panCardNumber.trim().toUpperCase())) errs.push('Invalid PAN (e.g. ABCDE1234F)');
//     if (a.aadharCardNumber.trim() && !AADHAR_RE.test(a.aadharCardNumber.replace(/\s/g, ''))) errs.push('Aadhar must be 12 digits');
//     if (errs.length) { setModal((m) => ({ ...m, error: errs.join(', ') })); return; }
//     const clean = {
//       ...a,
//       applicantName: a.applicantName.trim(), contact: a.contact.trim(), email: a.email.trim(),
//       fatherName: a.fatherName.trim(), currentAddress: a.currentAddress.trim(),
//       panCardNumber: a.panCardNumber.trim().toUpperCase(), aadharCardNumber: a.aadharCardNumber.trim(),
//     };
//     setApplicants((list) => (modal.index >= 0 ? list.map((x, i) => (i === modal.index ? clean : x)) : [...list, clean]));
//     setModal(null);
//   };
//   const removeApplicant = (i) => {
//     if (window.confirm(`Remove "${applicants[i].applicantName}"?`)) setApplicants((l) => l.filter((_, j) => j !== i));
//   };

//   /* ─── validation + submit ─── */
//   const validate = () => {
//     if (!applicants.length) return 'At least one applicant is required';
//     if (!project) return 'Project is required';
//     if (!product.trim()) return 'Product is required';
//     if (!block.trim()) return 'Block is required';
//     if (!unitNo.trim()) return 'Unit No is required';
//     if (unitData && unitData.available === false) return unitData.reason;
//     if (n(money.basicPrice) <= 0) return 'Basic Price must be greater than 0';
//     if (planError) return planError;
//     if (!soldThrough) return 'Unit Sold Through is required';
//     if (isCP) {
//       if (!cp.name.trim()) return 'Channel Partner Name is required';
//       if (!cp.contact.trim()) return 'Channel Partner Contact is required';
//       if (cpState === 'ambiguous') return 'Pick the exact Channel Partner from the list';
//       if (commissionLoading) return 'Commission is still being calculated — wait a second';
//       if (commission && !commission.configured && (manualPercent === '' || n(manualPercent) < 0 || n(manualPercent) > 100))
//         return 'Enter a valid Commission %';
//     }
//     return '';
//   };

//   const handleSubmit = async () => {
//     setError('');
//     const err = validate();
//     if (err) { setError(err); return; }
//     if (!window.confirm('Are you sure you want to submit this booking?')) return;

//     const body = {
//       allApplicants: applicants,
//       project, product: product.trim(), block: block.trim(), unitNo: unitNo.trim(), unitType: unitType.trim(),
//       size: unitData?.size ? `${unitData.size} Sqft` : '',
//       ...Object.fromEntries(Object.entries(money).map(([k, v]) => [k, n(v)])),
//       agreementValue, balanceToReceive,
//       paymentPlan: plan.map((r) => ({
//         type: r.type, milestone: r.milestone.trim(),
//         date: r.type === 'Schedule' ? r.date : '',
//         percent: r.percent === '' ? '' : n(r.percent),
//         amount: r.type === 'Schedule' && r.percent === '' ? n(r.amount) : '',
//       })),
//       soldThrough, remark: remark.trim(),
//       channelPartnerData: isCP
//         ? {
//             name: cp.name.trim(), contact: cp.contact.trim(), uniqueId: cp.uniqueId,
//             commissionPercent, flags: { kickers: selectedKickers, downPayment },
//           }
//         : null,
//     };

//     try {
//       const res = await submitBooking(body).unwrap();
//       setSuccess(res);
//       topRef.current?.scrollIntoView({ behavior: 'smooth' });
//     } catch (e) {
//       setError(e?.data?.message || e?.error || 'Could not save the booking');
//     }
//   };

//   const resetAll = () => {
//     setApplicants([]); changeProject('');
//     setMoney({ basicPrice: '', discount: '', waterCharges: '', electricalCharges: '', maintenance: '', gst: '', parkFacingCharges: '', cornerFacingCharges: '' });
//     setPlan([]); changeSoldThrough(''); setRemark(''); setError(''); setSuccess(null);
//   };

//   /* ═══════════════════════════ render ═══════════════════════════ */
//   if (success) {
//     return (
//       <div ref={topRef} className="max-w-xl mx-auto mt-10 bg-white rounded-2xl shadow-sm border border-emerald-100 p-8 text-center">
//         <CheckCircle2 size={56} className="mx-auto text-emerald-500" />
//         <h2 className="text-2xl font-bold text-gray-800 mt-3">Booking Saved</h2>
//         <p className="text-gray-500 mt-1">{success.message}</p>
//         <div className="grid grid-cols-2 gap-3 mt-6 text-left">
//           <div className="bg-slate-50 rounded-xl p-3"><div className="text-xs text-gray-500">Booking ID</div><div className="font-bold text-lg">{success.bookingId}</div></div>
//           <div className="bg-slate-50 rounded-xl p-3"><div className="text-xs text-gray-500">Invoice No</div><div className="font-bold text-lg">{success.invoiceNumber}</div></div>
//           <div className="bg-slate-50 rounded-xl p-3"><div className="text-xs text-gray-500">Unit Code</div><div className="font-semibold">{success.unitCode}</div></div>
//           <div className="bg-slate-50 rounded-xl p-3"><div className="text-xs text-gray-500">Agreement Value</div><div className="font-semibold">{inr(success.agreementValue)}</div></div>
//         </div>
//         {success.commission && (
//           <div className="mt-3 bg-blue-50 rounded-xl p-3 text-sm text-blue-800">
//             Commission: {pct(success.commission.commissionPercent)} = {inr(success.commission.commissionAmount)}
//           </div>
//         )}
//         <div className="flex flex-wrap gap-3 justify-center mt-6">
//           <a href={success.pdfUrl} target="_blank" rel="noreferrer"
//              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold">
//             <FileText size={16} /> Open Invoice PDF
//           </a>
//           <button onClick={resetAll} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold">
//             <PlusCircle size={16} /> New Booking
//           </button>
//           <button onClick={() => navigate('/dashboard/SchedulePayment')} className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50">
//             Back to Schedule Payment
//           </button>
//         </div>
//       </div>
//     );
//   }

//   const unitStatus = !unitNo.trim() ? null : unitFetching ? 'checking' : unitData?.available === false ? 'taken' : unitData?.available ? 'ok' : null;

//   return (
//     <div ref={topRef} className="max-w-4xl mx-auto pb-16">
//       {/* header */}
//       <div className="flex items-center justify-between mb-5">
//         <div>
//           <button onClick={() => navigate('/dashboard/SchedulePayment')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 mb-1">
//             <ArrowLeft size={16} /> Back to Schedule Payment
//           </button>
//           <h1 className="text-2xl font-bold text-gray-800">New Booking</h1>
//           <p className="text-xs text-gray-500">Application Date: {new Date().toLocaleDateString('en-IN')}</p>
//         </div>
//       </div>

//       <div className="space-y-5">
//         {/* ── APPLICANTS ── */}
//         <Section icon={User} title={`Applicants (${applicants.length})`}>
//           {applicants.length === 0 ? (
//             <p className="text-sm text-gray-400 text-center py-3">No applicants added yet. Click “Add Applicant” to begin.</p>
//           ) : (
//             <div className="flex flex-wrap gap-2">
//               {applicants.map((a, i) => (
//                 <div key={i} className="flex items-center gap-2 pl-3 pr-1 py-1 bg-blue-50 border border-blue-100 rounded-full text-sm">
//                   <button type="button" onClick={() => setModal({ mode: 'view', index: i, data: a })} className="font-medium text-blue-800">
//                     👤 {a.applicantName}
//                   </button>
//                   <button type="button" onClick={() => removeApplicant(i)} className="p-1 rounded-full hover:bg-red-100 text-red-500"><X size={14} /></button>
//                 </div>
//               ))}
//             </div>
//           )}
//           <button type="button" onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold">
//             <UserPlus size={16} /> Add Applicant
//           </button>
//         </Section>

//         {/* ── UNIT ── */}
//         <Section icon={Building2} title="Unit Details" color="indigo">
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <Field label="Project" required>
//               <select className={inputCls} value={project} onChange={(e) => changeProject(e.target.value)}>
//                 <option value="">{projectsLoading ? 'Loading…' : 'Select Project'}</option>
//                 {projects.map((p) => <option key={p} value={p}>{p}</option>)}
//               </select>
//             </Field>
//             <Field label="Product" required>
//               <input list="bf-products" className={inputCls} value={product} disabled={!project}
//                      onChange={(e) => changeProduct(e.target.value)} placeholder="Select product" />
//               <datalist id="bf-products">{(unitData?.products || []).map((x) => <option key={x} value={x} />)}</datalist>
//             </Field>
//             <Field label="Block" required>
//               <input list="bf-blocks" className={inputCls} value={block} disabled={!project}
//                      onChange={(e) => changeBlock(e.target.value)} placeholder="Select block" />
//               <datalist id="bf-blocks">{(unitData?.blocks || []).map((x) => <option key={x} value={x} />)}</datalist>
//             </Field>
//             <Field label="Unit No" required>
//               <input list="bf-units" value={unitNo} disabled={!project} placeholder="Select unit"
//                      onChange={(e) => setUnitNo(e.target.value)}
//                      className={`${inputCls} ${unitStatus === 'taken' ? 'border-red-400 ring-1 ring-red-300' : unitStatus === 'ok' ? 'border-emerald-400 ring-1 ring-emerald-200' : ''}`} />
//               <datalist id="bf-units">{(unitData?.units || []).map((x) => <option key={x} value={x} />)}</datalist>
//             </Field>
//             <Field label="Unit Type">
//               <input list="bf-types" className={inputCls} value={unitType} onChange={(e) => setUnitType(e.target.value)} placeholder="Auto-filled" />
//               <datalist id="bf-types">{(unitData?.unitTypes || []).map((x) => <option key={x} value={x} />)}</datalist>
//             </Field>
//             <Field label="Size (Sqft)">
//               <input className={roCls} readOnly value={unitData?.size ? `${unitData.size} Sqft` : ''} placeholder="Auto-filled" />
//             </Field>
//             <Field label="Per Sqft Rate">
//               <input className={`${roCls} !bg-emerald-50 !text-emerald-700 font-semibold`} readOnly value={perSqft ? inr(perSqft) : ''} placeholder="Auto-calculated" />
//             </Field>
//             <Field label="Unit Code">
//               <input className={roCls} readOnly value={unitData?.unitCode || ''} placeholder="Auto-generated" />
//             </Field>
//           </div>
//           {unitStatus === 'checking' && <Badge tone="blue"><Loader2 size={12} className="inline animate-spin mr-1" /> Checking availability…</Badge>}
//           {unitStatus === 'taken' && <Badge tone="red">⚠️ {unitData.reason}</Badge>}
//           {unitStatus === 'ok' && <Badge tone="green">✅ Unit {unitData.unitCode} is available</Badge>}
//           {unitError && <Badge tone="red">❌ Could not load unit data — check the backend is running.</Badge>}
//         </Section>

//         {/* ── FINANCIAL ── */}
//         <Section icon={IndianRupee} title="Financial Details" color="emerald">
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <Field label="Basic Price" required><input type="number" min="0" step="0.01" className={inputCls} value={money.basicPrice} onChange={setM('basicPrice')} placeholder="Enter amount" /></Field>
//             <Field label="Discount" hint="optional"><input type="number" min="0" step="0.01" className={inputCls} value={money.discount} onChange={setM('discount')} placeholder="0" /></Field>
//             <Field label="Water Charges"><input type="number" min="0" step="0.01" className={inputCls} value={money.waterCharges} onChange={setM('waterCharges')} placeholder="0" /></Field>
//             <Field label="Electrical Charges"><input type="number" min="0" step="0.01" className={inputCls} value={money.electricalCharges} onChange={setM('electricalCharges')} placeholder="0" /></Field>
//             <Field label="Maintenance"><input type="number" min="0" step="0.01" className={inputCls} value={money.maintenance} onChange={setM('maintenance')} placeholder="0" /></Field>
//             <Field label="GST (%)"><input type="number" min="0" step="0.01" className={inputCls} value={money.gst} onChange={setM('gst')} placeholder="0" /></Field>
//             <Field label="Park Facing Charges"><input type="number" min="0" step="0.01" className={inputCls} value={money.parkFacingCharges} onChange={setM('parkFacingCharges')} placeholder="0" /></Field>
//             <Field label="Corner Facing Charges"><input type="number" min="0" step="0.01" className={inputCls} value={money.cornerFacingCharges} onChange={setM('cornerFacingCharges')} placeholder="0" /></Field>
//           </div>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4">
//               <div className="text-xs font-semibold text-blue-700">Agreement Value</div>
//               <div className="text-xl font-bold text-blue-900">{inr(agreementValue)}</div>
//             </div>
//             <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl p-4">
//               <div className="text-xs font-semibold text-emerald-700">Balance to Receive</div>
//               <div className="text-xl font-bold text-emerald-900">{inr(balanceToReceive)}</div>
//             </div>
//           </div>
//         </Section>

//         {/* ── PAYMENT PLAN ── */}
//         <Section icon={CalendarDays} title={`Payment Plan (${plan.length})`} color="amber">
//           <p className="text-xs text-gray-500 -mt-1">
//             <strong>Schedule</strong> = due on a date (enter a % or a fixed ₹ amount).{' '}
//             <strong>Stage</strong> = due at a construction stage (enter a %). All % are of the full Agreement Value.
//           </p>

//           <datalist id="bf-milestones">{milestones.map((m) => <option key={m} value={m} />)}</datalist>

//           {plan.length === 0 && <p className="text-sm text-gray-400 text-center py-2">No payments added yet.</p>}

//           {plan.length > 0 && (
//             <div className="hidden md:grid grid-cols-[30px_110px_1.6fr_1fr_80px_1fr_auto] gap-2 px-2 text-[11px] font-semibold text-gray-500 uppercase">
//               <span>#</span><span>Type</span><span>Milestone Name</span><span>Due Date</span><span>%</span><span>Amount</span><span />
//             </div>
//           )}
//           <div className="space-y-2">
//             {plan.map((r, i) => {
//               const typeNo = plan.slice(0, i + 1).filter((x) => x.type === r.type).length;
//               const isStage = r.type === 'Stage';
//               return (
//                 <div key={i} className={`grid grid-cols-1 md:grid-cols-[30px_110px_1.6fr_1fr_80px_1fr_auto] gap-2 items-center p-2 rounded-xl border ${isStage ? 'bg-amber-50/50 border-amber-100' : 'bg-blue-50/40 border-blue-100'}`}>
//                   <span className="text-xs font-bold text-gray-500 text-center">{i + 1}</span>
//                   <select className={inputCls} value={r.type}
//                           onChange={(e) => updatePayment(i, e.target.value === 'Stage' ? { type: 'Stage', date: '', amount: '' } : { type: 'Schedule' })}>
//                     <option value="Schedule">Schedule {!isStage ? typeNo : ''}</option>
//                     <option value="Stage">Stage {isStage ? typeNo : ''}</option>
//                   </select>
//                   <input list="bf-milestones" className={inputCls} value={r.milestone} placeholder="e.g. Foundation work"
//                          onChange={(e) => updatePayment(i, { milestone: e.target.value })} />
//                   {isStage
//                     ? <span className="text-xs text-gray-400 px-2">At stage</span>
//                     : <input type="date" className={inputCls} value={r.date} onChange={(e) => updatePayment(i, { date: e.target.value })} />}
//                   <input type="number" min="0" max="100" step="0.01" className={inputCls} value={r.percent} placeholder="%"
//                          onChange={(e) => updatePayment(i, { percent: e.target.value, amount: '' })} />
//                   {isStage || r.percent !== ''
//                     ? <input readOnly className={roCls} value={inr(priced[i]?.amt || 0)} />
//                     : <input type="number" min="0" step="0.01" className={inputCls} value={r.amount} placeholder="₹ amount"
//                              onChange={(e) => updatePayment(i, { amount: e.target.value, percent: '' })} />}
//                   <div className="flex gap-1 justify-end">
//                     <button type="button" title="Move up" onClick={() => movePayment(i, -1)} className="px-2 py-1 text-xs rounded-md hover:bg-white text-gray-500">▲</button>
//                     <button type="button" title="Move down" onClick={() => movePayment(i, 1)} className="px-2 py-1 text-xs rounded-md hover:bg-white text-gray-500">▼</button>
//                     <button type="button" title="Remove" onClick={() => removePayment(i)} className="p-1.5 rounded-md hover:bg-red-100 text-red-500"><Trash2 size={14} /></button>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>

//           <div className="flex flex-wrap gap-2">
//             <button type="button" onClick={() => addPayment('Schedule')} className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold">
//               <PlusCircle size={15} /> Add Schedule (date)
//             </button>
//             <button type="button" onClick={() => addPayment('Stage')} className="flex items-center gap-1.5 px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm font-semibold">
//               <PlusCircle size={15} /> Add Stage
//             </button>
//           </div>

//           {plan.length > 0 && (
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
//               <div className="bg-slate-50 rounded-lg p-2.5"><div className="text-xs text-gray-500">Total %</div><div className="font-semibold">{percentTotal.toFixed(2)}%</div></div>
//               <div className="bg-slate-50 rounded-lg p-2.5"><div className="text-xs text-gray-500">Plan total</div><div className="font-semibold">{inr(planTotal)}</div></div>
//               <div className="bg-slate-50 rounded-lg p-2.5"><div className="text-xs text-gray-500">Balance to Receive</div><div className="font-semibold">{inr(balanceToReceive)}</div></div>
//             </div>
//           )}
//           {plan.length > 0 && (planError
//             ? <Badge tone="red">{planError}</Badge>
//             : <Badge tone="green">✅ Payment plan matches the Balance to Receive</Badge>)}
//         </Section>

//         {/* ── SALES ── */}
//         <Section icon={Handshake} title="Sales Information" color="purple">
//           <Field label="Unit Sold Through" required>
//             <select className={inputCls} value={soldThrough} onChange={(e) => changeSoldThrough(e.target.value)}>
//               <option value="">Select Option</option>
//               <option value="End User">End User</option>
//               <option value="Channel Partner">Channel Partner</option>
//               <option value="End User (Social Media)">End User (Social Media)</option>
//             </select>
//           </Field>

//           {isCP && (
//             <div className="border border-purple-100 bg-purple-50/40 rounded-xl p-4 space-y-4">
//               <h4 className="font-semibold text-purple-800">🤝 Channel Partner Details</h4>

//               {cpState === 'match' && <Badge tone="green">✅ Existing partner found — details auto-filled</Badge>}
//               {cpState === 'new' && <Badge tone="blue">🆕 New partner — please fill in details manually</Badge>}
//               {cpState === 'ambiguous' && <Badge tone="amber">⚠️ Multiple partners have this name — pick the right one from the list</Badge>}

//               {commission && (
//                 <div className="grid grid-cols-2 gap-3">
//                   {commission.totalDeals === 0 && <div className="col-span-2"><Badge tone="amber">🆕 First deal with this partner</Badge></div>}
//                   <div className="bg-white rounded-lg p-3 border border-purple-100">
//                     <div className="text-xs text-gray-500">In {commission.group || commission.project}</div>
//                     <div className="text-xl font-bold text-purple-800">{commission.previousDeals || 0}</div>
//                     <div className="text-xs text-gray-500">previous deals{commission.groupCommission > 0 ? ` • ${inr(commission.groupCommission, 0)}` : ''}</div>
//                   </div>
//                   <div className="bg-white rounded-lg p-3 border border-purple-100">
//                     <div className="text-xs text-gray-500">All Projects</div>
//                     <div className="text-xl font-bold text-gray-800">{commission.totalDeals || 0}</div>
//                     <div className="text-xs text-gray-500">deals{commission.totalCommission > 0 ? ` • ${inr(commission.totalCommission, 0)}` : ''}</div>
//                   </div>
//                 </div>
//               )}

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <Field label="Partner Name" required>
//                   <input list="bf-partners" className={inputCls} value={cp.name} placeholder="Type or select partner name"
//                          onChange={(e) => onPartnerName(e.target.value)} />
//                   <datalist id="bf-partners">{partners.map((p, i) => <option key={i} value={partnerLabel(p)} />)}</datalist>
//                 </Field>
//                 <Field label="Partner Contact" required>
//                   <input className={cpState === 'match' ? roCls : inputCls} readOnly={cpState === 'match'} value={cp.contact}
//                          placeholder="Enter contact number" onChange={(e) => setCp((c) => ({ ...c, contact: e.target.value }))} />
//                 </Field>
//               </div>

//               {/* kickers */}
//               {commission?.configured && (
//                 <div>
//                   <div className="text-xs font-semibold text-gray-600 mb-2">Deal Type / Additional Kickers</div>
//                   <div className="flex flex-wrap gap-2">
//                     {(commission.kickers || []).map((k) => (
//                       <label key={k.name} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${commission.kickersAllowed ? 'bg-white border-gray-200 cursor-pointer' : 'bg-gray-100 border-gray-200 text-gray-400'}`}>
//                         <input type="checkbox" disabled={!commission.kickersAllowed} checked={!!kickers[k.name]}
//                                onChange={(e) => setKickers((s) => ({ ...s, [k.name]: e.target.checked }))} />
//                         {k.label}
//                         <span className="text-xs font-semibold text-purple-700">{commission.kickersAllowed ? `+${pct(k.rate)}` : 'n/a'}</span>
//                       </label>
//                     ))}
//                     <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-amber-200 bg-amber-50 text-sm cursor-pointer">
//                       <input type="checkbox" checked={downPayment} onChange={(e) => setDownPayment(e.target.checked)} />
//                       Down-payment investor transaction
//                       <span className="text-xs font-semibold text-amber-800">brokerage fixed at {pct(commission.downPaymentBrokerage)}</span>
//                     </label>
//                   </div>
//                 </div>
//               )}

//               {/* commission breakdown */}
//               {commissionLoading && <Badge tone="blue"><Loader2 size={12} className="inline animate-spin mr-1" /> Calculating commission…</Badge>}
//               {commissionError && <Badge tone="red">❌ Could not calculate commission: {commissionError?.data?.message || 'server error'}</Badge>}
//               {!project && cp.name && <Badge tone="amber">Select a project to calculate commission.</Badge>}
//               {commission && !commission.configured && (
//                 <Badge tone="amber">⚠️ Project “{commission.project}” is not in the Commission Structure tab. Enter the commission % manually, or add the project to that tab.</Badge>
//               )}
//               {commission?.configured && (
//                 <div className="bg-white border border-purple-100 rounded-xl p-4 text-sm space-y-1.5">
//                   <div className="font-semibold text-purple-800 mb-1">💼 Commission — {commission.group}</div>
//                   <div className="flex justify-between"><span>Deal for this partner (in this group)</span><strong>#{commission.dealNumber} → {commission.slabLabel} slab</strong></div>
//                   <div className="flex justify-between"><span>Brokerage{commission.downPayment ? ' (down-payment investor, fixed)' : ''}</span><strong>{pct(commission.brokerage)}</strong></div>
//                   {(commission.kickers || []).map((k) => (
//                     <div key={k.name} className="flex justify-between text-gray-600"><span>{k.label}</span><strong>{k.applied ? `+${pct(k.rate)}` : '—'}</strong></div>
//                   ))}
//                   <div className="flex justify-between border-t pt-1.5 mt-1.5"><strong>Total Commission</strong><strong className="text-purple-800">{pct(commission.total)}</strong></div>
//                 </div>
//               )}

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <Field label="Commission (%)" required>
//                   <input type="number" min="0" max="100" step="0.01"
//                          className={commission?.configured ? roCls : inputCls} readOnly={!!commission?.configured}
//                          value={commission?.configured ? Number(commission.total).toFixed(2) : manualPercent}
//                          placeholder={commission?.configured ? 'Auto from structure' : 'Enter %'}
//                          onChange={(e) => setManualPercent(e.target.value)} />
//                 </Field>
//                 <Field label="Commission Amount" hint={`on ${commission?.baseType || 'Basic Price'}`}>
//                   <input readOnly className={`${roCls} !bg-emerald-50`} value={commissionAmount > 0 ? inr(commissionAmount) : ''} placeholder="Auto-calculated" />
//                 </Field>
//               </div>
//             </div>
//           )}

//           <Field label="Remark" hint="optional">
//             <textarea rows={3} className={inputCls} value={remark} onChange={(e) => setRemark(e.target.value)} placeholder="Enter any notes or remarks" />
//           </Field>
//         </Section>

//         {/* ── SUBMIT ── */}
//         {error && (
//           <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
//             <AlertTriangle size={18} className="shrink-0 mt-0.5" /> {error}
//           </div>
//         )}
//         <button type="button" onClick={handleSubmit} disabled={submitting}
//                 className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-md">
//           {submitting ? <><Loader2 size={18} className="animate-spin" /> Saving booking…</> : <><CheckCircle2 size={18} /> Submit Booking</>}
//         </button>
//       </div>

//       {/* ── APPLICANT MODAL ── */}
//       {modal && (
//         <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setModal(null)}>
//           <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl" onClick={(e) => e.stopPropagation()}>
//             <div className="flex items-center justify-between px-5 py-4 border-b">
//               <h3 className="font-bold text-gray-800">
//                 {modal.mode === 'view' ? '👤 Applicant Details' : modal.mode === 'edit' ? '✏️ Edit Applicant' : '➕ Add Applicant'}
//               </h3>
//               <button onClick={() => setModal(null)} className="p-1 rounded-lg hover:bg-gray-100"><X size={18} /></button>
//             </div>

//             {modal.mode === 'view' ? (
//               <div className="p-5 space-y-2 text-sm">
//                 {[['Name', 'applicantName'], ['Contact', 'contact'], ['Email', 'email'], ['Father/Husband', 'fatherName'],
//                   ['Address', 'currentAddress'], ['PAN', 'panCardNumber'], ['Aadhar', 'aadharCardNumber'], ['Date of Birth', 'dob']].map(([l, k]) => (
//                   <div key={k} className="flex gap-3 border-b border-gray-50 pb-1.5">
//                     <span className="w-32 text-gray-500">{l}</span><span className="font-medium text-gray-800">{modal.data[k] || '-'}</span>
//                   </div>
//                 ))}
//                 <div className="flex justify-end gap-2 pt-3">
//                   <button onClick={() => { removeApplicant(modal.index); setModal(null); }} className="flex items-center gap-1 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={14} /> Remove</button>
//                   <button onClick={() => setModal({ ...modal, mode: 'edit', data: { ...emptyApplicant, ...modal.data } })} className="flex items-center gap-1 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg"><Pencil size={14} /> Edit</button>
//                 </div>
//               </div>
//             ) : (
//               <div className="p-5 space-y-3">
//                 {[
//                   ['Full Name', 'applicantName', true, 'text'], ['Contact Number', 'contact', true, 'text'],
//                   ['Email', 'email', false, 'email'], ["Father's / Husband's Name", 'fatherName', true, 'text'],
//                 ].map(([l, k, req, type]) => (
//                   <Field key={k} label={l} required={req} hint={req ? '' : 'optional'}>
//                     <input type={type} className={inputCls} value={modal.data[k]}
//                            onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, [k]: e.target.value } }))} />
//                   </Field>
//                 ))}
//                 <Field label="Current Address" required>
//                   <textarea rows={2} className={inputCls} value={modal.data.currentAddress}
//                             onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, currentAddress: e.target.value } }))} />
//                 </Field>
//                 <div className="grid grid-cols-2 gap-3">
//                   <Field label="PAN" hint="optional">
//                     <input className={`${inputCls} uppercase`} value={modal.data.panCardNumber} placeholder="ABCDE1234F"
//                            onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, panCardNumber: e.target.value } }))} />
//                   </Field>
//                   <Field label="Aadhar" hint="optional">
//                     <input className={inputCls} value={modal.data.aadharCardNumber} placeholder="1234 5678 9012"
//                            onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, aadharCardNumber: e.target.value } }))} />
//                   </Field>
//                 </div>
//                 <Field label="Date of Birth" hint="optional">
//                   <input type="date" className={inputCls}
//                          value={modal.data.dob ? modal.data.dob.split('/').reverse().join('-') : ''}
//                          onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, dob: e.target.value ? e.target.value.split('-').reverse().join('/') : '' } }))} />
//                 </Field>
//                 {modal.error && <Badge tone="red">❌ {modal.error}</Badge>}
//                 <div className="flex justify-end gap-2 pt-2">
//                   <button onClick={() => setModal(null)} className="px-4 py-2 text-sm border border-gray-200 rounded-lg">Cancel</button>
//                   <button onClick={saveApplicant} className="px-4 py-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold">Save Applicant</button>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default BookingForm;







import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  UserPlus,
  User,
  X,
  Building2,
  IndianRupee,
  CalendarDays,
  Handshake,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  FileText,
  Pencil,
  Trash2,
  ChevronDown,
  PlusCircle,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  Percent,
  Layers,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import {
  useGetBookingProjectsQuery,
  useGetBookingUnitDataQuery,
  useGetBookingChannelPartnersQuery,
  useGetCommissionPreviewMutation,
  useSubmitBookingMutation,
} from '../../features/SchedulePayment/BookingFormSlice';

/* ─── helpers ─── */
const n = (v) => parseFloat(v) || 0;
const inr = (v, d = 2) =>
  '₹' + (Number(v) || 0).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (v) => (Number(v) || 0).toFixed(2) + '%';
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const AADHAR_RE = /^[0-9]{12}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function useDebounced(value, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/* Milestone choices for the payment plan: Schedule rows also accept typed text, Stage rows do not */
const MILESTONES = {
  Schedule: [
    'At the time of Booking',
    'Within 15 days from the date of booking',
    'Within 45 days from the date of booking',
  ],
  Stage: [
    'At the time of Foundation work',
    'At the time of 1st Slab',
    'At the time of 2nd Slab',
    'At the time of Plaster work',
    'At the time of Flooring work',
    'At the time of Completion',
    'Other charges (INR) – Water, Electrification, etc.',
  ],
};

const emptyApplicant = {
  applicantName: '',
  contact: '',
  email: '',
  fatherName: '',
  currentAddress: '',
  panCardNumber: '',
  aadharCardNumber: '',
  dob: '',
};

/* ─── Modern Theme Input Styles ─── */
const inputCls =
  'w-full px-3.5 py-2.5 bg-slate-50/70 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed';
const roCls =
  'w-full px-3.5 py-2.5 bg-slate-100/70 border border-slate-200/80 rounded-xl text-sm font-semibold text-slate-700 cursor-not-allowed select-none';

const Field = ({ label, required, hint, children, className = '' }) => (
  <div className={className}>
    <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5 tracking-wide">
      <span>{label}</span>
      {required && <span className="text-rose-500 font-extrabold">*</span>}
      {hint && <span className="font-normal text-slate-400 text-[11px]">({hint})</span>}
    </label>
    {children}
  </div>
);

const THEME_ACCENTS = {
  indigo: {
    bg: 'bg-indigo-50',
    border: 'border-indigo-100',
    iconBg: 'bg-indigo-600',
    text: 'text-indigo-600',
    badge: 'bg-indigo-50 text-indigo-700',
  },
  emerald: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
    iconBg: 'bg-emerald-600',
    text: 'text-emerald-600',
    badge: 'bg-emerald-50 text-emerald-700',
  },
  amber: {
    bg: 'bg-amber-50',
    border: 'border-amber-100',
    iconBg: 'bg-amber-600',
    text: 'text-amber-600',
    badge: 'bg-amber-50 text-amber-700',
  },
  purple: {
    bg: 'bg-purple-50',
    border: 'border-purple-100',
    iconBg: 'bg-purple-600',
    text: 'text-purple-600',
    badge: 'bg-purple-50 text-purple-700',
  },
};

const Section = ({ icon: Icon, title, countBadge, color = 'indigo', children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  const theme = THEME_ACCENTS[color] || THEME_ACCENTS.indigo;

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_24px_-2px_rgba(0,0,0,0.05)] overflow-hidden transition-all duration-300">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-4.5 bg-white hover:bg-slate-50/70 border-b border-slate-100 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-2xl ${theme.bg} ${theme.text}`}>
            <Icon size={19} className="stroke-[2.2]" />
          </div>
          <div className="flex items-center gap-2.5">
            <h3 className="font-bold text-slate-800 text-[15px] tracking-tight">{title}</h3>
            {countBadge !== undefined && (
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${theme.badge}`}>
                {countBadge}
              </span>
            )}
          </div>
        </div>
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center bg-slate-50 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180 bg-slate-100 text-slate-600' : ''}`}>
          <ChevronDown size={18} />
        </div>
      </button>
      {open && <div className="p-6 space-y-5 animate-fadeIn">{children}</div>}
    </div>
  );
};

const Badge = ({ tone, children }) => {
  const tones = {
    green: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    blue: 'bg-indigo-50 text-indigo-800 border-indigo-200/80',
    amber: 'bg-amber-50 text-amber-800 border-amber-200/80',
    red: 'bg-rose-50 text-rose-800 border-rose-200/80',
  };
  return (
    <div className={`text-xs font-semibold px-3.5 py-2.5 rounded-xl border flex items-center gap-2 ${tones[tone]}`}>
      {children}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════ */

const BookingForm = () => {
  const navigate = useNavigate();
  const topRef = useRef(null);

  /* applicants */
  const [applicants, setApplicants] = useState([]);
  const [modal, setModal] = useState(null);

  /* unit */
  const [project, setProject] = useState('');
  const [product, setProduct] = useState('');
  const [block, setBlock] = useState('');
  const [unitNo, setUnitNo] = useState('');
  const [unitType, setUnitType] = useState('');

  /* money */
  const [money, setMoney] = useState({
    basicPrice: '',
    discount: '',
    waterCharges: '',
    electricalCharges: '',
    maintenance: '',
    gst: '',
    parkFacingCharges: '',
    cornerFacingCharges: '',
  });

  /* payment plan */
  const [plan, setPlan] = useState([]);

  /* sales */
  const [soldThrough, setSoldThrough] = useState('');
  const [cp, setCp] = useState({ name: '', contact: '', uniqueId: '' });
  const [cpState, setCpState] = useState('none');
  const [kickers, setKickers] = useState({});
  const [downPayment, setDownPayment] = useState(false);
  const [manualPercent, setManualPercent] = useState('');
  const [remark, setRemark] = useState('');

  /* feedback */
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  /* ─── data ─── */
  const { data: projects = [], isLoading: projectsLoading } = useGetBookingProjectsQuery();

  const unitArgsKey = useDebounced(
    JSON.stringify({ project, product: product.trim(), block: block.trim(), unitNo: unitNo.trim() }),
    300
  );
  const unitArgs = useMemo(() => JSON.parse(unitArgsKey), [unitArgsKey]);
  const { data: unitData, isFetching: unitFetching, isError: unitError } =
    useGetBookingUnitDataQuery(unitArgs, { skip: !unitArgs.project });


  const isCP = soldThrough === 'Channel Partner';
  const { data: partners = [] } = useGetBookingChannelPartnersQuery(undefined, { skip: !isCP });

  const [fetchCommission, { data: commission, isLoading: commissionLoading, reset: resetCommission, error: commissionError }] =
    useGetCommissionPreviewMutation();
  const [submitBooking, { isLoading: submitting }] = useSubmitBookingMutation();

  /* auto-fill unit type */
  useEffect(() => {
    if (unitData?.unitType) setUnitType(unitData.unitType);
  }, [unitData?.unitType]);

  /* ─── calculations ─── */
  const sizeNum = n(unitData?.size);
  const subtotal =
    n(money.basicPrice) -
    n(money.discount) +
    n(money.waterCharges) +
    n(money.electricalCharges) +
    n(money.maintenance) +
    n(money.parkFacingCharges) +
    n(money.cornerFacingCharges);
  const agreementValue = Math.round((subtotal + (subtotal * n(money.gst)) / 100) * 100) / 100;
  const balanceToReceive = agreementValue;
  const perSqft = n(money.basicPrice) > 0 && sizeNum > 0 ? n(money.basicPrice) / sizeNum : 0;

  const r2 = (x) => Math.round(x * 100) / 100;
  const priced = useMemo(() => {
    const out = plan.map((r) => {
      const hasPct = r.percent !== '' && n(r.percent) > 0;
      return {
        ...r,
        hasPct,
        amt: hasPct
          ? r2((balanceToReceive * n(r.percent)) / 100)
          : r.type === 'Schedule'
          ? r2(n(r.amount))
          : 0,
      };
    });
    const diff = r2(balanceToReceive - out.reduce((t, r) => t + r.amt, 0));
    const last = [...out].reverse().find((r) => r.hasPct);
    if (last && diff !== 0 && Math.abs(diff) <= 1) last.amt = r2(last.amt + diff);
    return out;
  }, [plan, balanceToReceive]);

  const planTotal = r2(priced.reduce((t, r) => t + r.amt, 0));
  const percentTotal = r2(
    priced.reduce(
      (t, r) => t + (r.hasPct ? n(r.percent) : balanceToReceive ? (r.amt / balanceToReceive) * 100 : 0),
      0
    )
  );

  const planError = (() => {
    if (!plan.length) return 'Add at least one payment milestone';
    if (plan.some((r) => r.type === 'Schedule' && !r.date)) return 'Every Schedule payment needs a date';
    if (priced.some((r) => r.type === 'Stage' && !r.hasPct)) return 'Every Stage payment needs a %';
    if (priced.some((r) => r.type === 'Schedule' && !r.hasPct && !(n(r.amount) > 0)))
      return 'Every Schedule payment needs a % or an amount';
    if (Math.abs(planTotal - balanceToReceive) > 0.01) {
      const left = r2(balanceToReceive - planTotal);
      return left > 0
        ? `${inr(left)} still to be planned (${r2(100 - percentTotal)}%)`
        : `Plan is ${inr(-left)} more than the Balance to Receive`;
    }
    return '';
  })();

  const commissionBase = useMemo(() => {
    const t = (commission?.baseType || 'Basic Price').toLowerCase();
    if (t.includes('agreement')) return agreementValue;
    if (t.includes('discount') || t.includes('net')) return Math.max(n(money.basicPrice) - n(money.discount), 0);
    return n(money.basicPrice);
  }, [commission?.baseType, agreementValue, money.basicPrice, money.discount]);

  const commissionPercent = commission?.configured ? commission.total : n(manualPercent);
  const commissionAmount = (commissionBase * commissionPercent) / 100;

  /* ─── channel partner matching ─── */
  const nameCounts = useMemo(() => {
    const c = {};
    partners.forEach((p) => {
      const k = p.name.trim().toLowerCase();
      c[k] = (c[k] || 0) + 1;
    });
    return c;
  }, [partners]);
  const partnerLabel = (p) => (nameCounts[p.name.trim().toLowerCase()] > 1 ? `${p.name} (${p.contact})` : p.name);

  const onPartnerName = (value) => {
    const v = value.trim();
    const labelMatch = partners.find((p) => `${p.name} (${p.contact})` === v);
    const matches = partners.filter((p) => p.name.trim().toLowerCase() === v.toLowerCase());
    const picked = labelMatch || (matches.length === 1 ? matches[0] : null);
    if (picked) {
      setCp({ name: picked.name, contact: picked.contact || '', uniqueId: picked.uniqueId || '' });
      setCpState('match');
    } else if (matches.length > 1) {
      setCp({ name: value, contact: '', uniqueId: '' });
      setCpState('ambiguous');
    } else {
      setCp((c) => ({ name: value, contact: cpState === 'match' ? '' : c.contact, uniqueId: '' }));
      setCpState(v ? 'new' : 'none');
    }
  };

  /* commission preview */
  const selectedKickers = Object.keys(kickers).filter((k) => kickers[k]);
  const commissionArgs = useDebounced(
    JSON.stringify({
      project,
      name: cp.name.trim(),
      contact: cp.contact.trim(),
      uniqueId: cp.uniqueId,
      kickers: selectedKickers,
      downPayment,
      cpState,
    }),
    400
  );

  const commissionFns = useRef({ fetchCommission, resetCommission });
  commissionFns.current = { fetchCommission, resetCommission };
  useEffect(() => {
    const a = JSON.parse(commissionArgs);
    const { fetchCommission: fetchIt, resetCommission: resetIt } = commissionFns.current;
    if (!isCP || !a.project || !a.name || a.cpState === 'ambiguous') {
      resetIt();
      return;
    }
    fetchIt({
      project: a.project,
      name: a.name,
      contact: a.contact,
      uniqueId: a.uniqueId,
      flags: { kickers: a.kickers, downPayment: a.downPayment },
    });
  }, [commissionArgs, isCP]);

  /* ─── handlers ─── */
  const setM = (k) => (e) => setMoney((m) => ({ ...m, [k]: e.target.value }));

  const changeProject = (v) => {
    setProject(v);
    setProduct('');
    setBlock('');
    setUnitNo('');
    setUnitType('');
  };
  const changeProduct = (v) => {
    setProduct(v);
    setBlock('');
    setUnitNo('');
    setUnitType('');
  };
  const changeBlock = (v) => {
    setBlock(v);
    setUnitNo('');
    setUnitType('');
  };

  const addPayment = (type) => setPlan((l) => [...l, { type, milestone: '', date: '', percent: '', amount: '' }]);
  const updatePayment = (i, patch) => setPlan((l) => l.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const removePayment = (i) => setPlan((l) => l.filter((_, j) => j !== i));
  const movePayment = (i, d) =>
    setPlan((l) => {
      const j = i + d;
      if (j < 0 || j >= l.length) return l;
      const c = [...l];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });

  const changeSoldThrough = (v) => {
    setSoldThrough(v);
    setCp({ name: '', contact: '', uniqueId: '' });
    setCpState('none');
    setKickers({});
    setDownPayment(false);
    setManualPercent('');
    resetCommission();
  };

  /* applicant modal */
  const openAdd = () => setModal({ mode: 'add', index: -1, data: { ...emptyApplicant } });
  const saveApplicant = () => {
    const a = modal.data;
    const errs = [];
    if (!a.applicantName.trim()) errs.push('Name is required');
    if (!a.contact.trim()) errs.push('Contact is required');
    else if (a.contact.replace(/\D/g, '').length < 10) errs.push('Contact must have at least 10 digits');
    if (!a.fatherName.trim()) errs.push("Father's/Husband's Name is required");
    if (!a.currentAddress.trim()) errs.push('Address is required');
    if (a.email.trim() && !EMAIL_RE.test(a.email.trim())) errs.push('Invalid email format');
    if (a.panCardNumber.trim() && !PAN_RE.test(a.panCardNumber.trim().toUpperCase()))
      errs.push('Invalid PAN (e.g. ABCDE1234F)');
    if (a.aadharCardNumber.trim() && !AADHAR_RE.test(a.aadharCardNumber.replace(/\s/g, '')))
      errs.push('Aadhar must be 12 digits');
    if (errs.length) {
      setModal((m) => ({ ...m, error: errs.join(', ') }));
      return;
    }
    const clean = {
      ...a,
      applicantName: a.applicantName.trim(),
      contact: a.contact.trim(),
      email: a.email.trim(),
      fatherName: a.fatherName.trim(),
      currentAddress: a.currentAddress.trim(),
      panCardNumber: a.panCardNumber.trim().toUpperCase(),
      aadharCardNumber: a.aadharCardNumber.trim(),
    };
    setApplicants((list) => (modal.index >= 0 ? list.map((x, i) => (i === modal.index ? clean : x)) : [...list, clean]));
    setModal(null);
  };
  const removeApplicant = (i) => {
    if (window.confirm(`Remove "${applicants[i].applicantName}"?`)) setApplicants((l) => l.filter((_, j) => j !== i));
  };

  /* ─── validation + submit ─── */
  const validate = () => {
    if (!applicants.length) return 'At least one applicant is required';
    if (!project) return 'Project is required';
    if (!product.trim()) return 'Product is required';
    if (!block.trim()) return 'Block is required';
    if (!unitNo.trim()) return 'Unit No is required';
    if (unitData && unitData.available === false) return unitData.reason;
    if (n(money.basicPrice) <= 0) return 'Basic Price must be greater than 0';
    if (planError) return planError;
    if (!soldThrough) return 'Unit Sold Through is required';
    if (isCP) {
      if (!cp.name.trim()) return 'Channel Partner Name is required';
      if (!cp.contact.trim()) return 'Channel Partner Contact is required';
      if (cpState === 'ambiguous') return 'Pick the exact Channel Partner from the list';
      if (commissionLoading) return 'Commission is still being calculated — wait a second';
      if (commission && !commission.configured && (manualPercent === '' || n(manualPercent) < 0 || n(manualPercent) > 100))
        return 'Enter a valid Commission %';
    }
    return '';
  };

  const handleSubmit = async () => {
    setError('');
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    if (!window.confirm('Are you sure you want to submit this booking?')) return;

    const body = {
      allApplicants: applicants,
      project,
      product: product.trim(),
      block: block.trim(),
      unitNo: unitNo.trim(),
      unitType: unitType.trim(),
      size: unitData?.size ? `${unitData.size} Sqft` : '',
      ...Object.fromEntries(Object.entries(money).map(([k, v]) => [k, n(v)])),
      agreementValue,
      balanceToReceive,
      paymentPlan: plan.map((r) => ({
        type: r.type,
        milestone: r.milestone.trim(),
        date: r.type === 'Schedule' ? r.date : '',
        percent: r.percent === '' ? '' : n(r.percent),
        amount: r.type === 'Schedule' && r.percent === '' ? n(r.amount) : '',
      })),
      soldThrough,
      remark: remark.trim(),
      channelPartnerData: isCP
        ? {
            name: cp.name.trim(),
            contact: cp.contact.trim(),
            uniqueId: cp.uniqueId,
            commissionPercent,
            flags: { kickers: selectedKickers, downPayment },
          }
        : null,
    };

    try {
      const res = await submitBooking(body).unwrap();
      setSuccess(res);
      topRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (e) {
      setError(e?.data?.message || e?.error || 'Could not save the booking');
    }
  };

  const resetAll = () => {
    setApplicants([]);
    changeProject('');
    setMoney({
      basicPrice: '',
      discount: '',
      waterCharges: '',
      electricalCharges: '',
      maintenance: '',
      gst: '',
      parkFacingCharges: '',
      cornerFacingCharges: '',
    });
    setPlan([]);
    changeSoldThrough('');
    setRemark('');
    setError('');
    setSuccess(null);
  };

  /* ═══════════════════════════ render success ═══════════════════════════ */
  if (success) {
    return (
      <div ref={topRef} className="max-w-2xl mx-auto my-12 px-4">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.08)] p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-600" />
          
          <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-3xl mx-auto flex items-center justify-center mb-4 shadow-sm border border-emerald-100/80">
            <CheckCircle2 size={42} className="stroke-[2.2]" />
          </div>

          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Booking Successfully Created!</h2>
          <p className="text-sm font-medium text-slate-500 mt-1 max-w-md mx-auto">{success.message}</p>

          <div className="grid grid-cols-2 gap-3.5 mt-8 text-left">
            <div className="bg-slate-50/80 border border-slate-100 rounded-2xl p-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Booking ID</span>
              <span className="font-extrabold text-slate-800 text-lg">{success.bookingId}</span>
            </div>
            <div className="bg-slate-50/80 border border-slate-100 rounded-2xl p-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Invoice No</span>
              <span className="font-extrabold text-slate-800 text-lg">{success.invoiceNumber}</span>
            </div>
            <div className="bg-slate-50/80 border border-slate-100 rounded-2xl p-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Unit Code</span>
              <span className="font-bold text-indigo-600">{success.unitCode}</span>
            </div>
            <div className="bg-slate-50/80 border border-slate-100 rounded-2xl p-4">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Agreement Value</span>
              <span className="font-bold text-emerald-600">{inr(success.agreementValue)}</span>
            </div>
          </div>

          {success.commission && (
            <div className="mt-4 bg-indigo-50/60 border border-indigo-100 rounded-2xl p-4 text-left flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-indigo-900 block">Brokerage Applied</span>
                <span className="text-xs text-indigo-600">{pct(success.commission.commissionPercent)} on commission base</span>
              </div>
              <span className="text-base font-extrabold text-indigo-700">{inr(success.commission.commissionAmount)}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <a
              href={success.pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-2xl text-sm font-bold shadow-lg shadow-indigo-200 transition-all active:scale-[0.99]"
            >
              <FileText size={17} /> Open Invoice PDF
            </a>
            <button
              onClick={resetAll}
              className="flex items-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-sm font-bold shadow-lg shadow-emerald-200 transition-all active:scale-[0.99]"
            >
              <PlusCircle size={17} /> New Booking
            </button>
            <button
              onClick={() => navigate('/dashboard/SchedulePayment')}
              className="px-5 py-3 bg-slate-100 hover:bg-slate-200/80 text-slate-700 rounded-2xl text-sm font-bold transition-all"
            >
              Back to List
            </button>
          </div>
        </div>
      </div>
    );
  }

  const unitStatus = !unitNo.trim()
    ? null
    : unitFetching
    ? 'checking'
    : unitData?.available === false
    ? 'taken'
    : unitData?.available
    ? 'ok'
    : null;

  return (
    <div ref={topRef} className="max-w-5xl mx-auto px-4 py-6 md:py-8 space-y-6">
      {/* ── TOP HEADER (Dashboard Style) ── */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_25px_rgba(0,0,0,0.04)] p-6 md:p-8 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <button
              onClick={() => navigate('/dashboard/SchedulePayment')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50/80 hover:bg-indigo-100 px-3 py-1.5 rounded-full mb-3 transition-colors"
            >
              <ArrowLeft size={14} /> Back to Schedule Payment
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-purple-600 text-white rounded-2xl shadow-md shadow-indigo-100">
                <Building2 size={24} />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight"> Booking Form </h1>
                <p className="text-xs md:text-sm font-medium text-slate-400 mt-0.5">
                  Complete unit allocation, applicant records & payment schedule
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto bg-slate-50 border border-slate-200/70 px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Date: {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {/* ── APPLICANTS SECTION ── */}
        <Section icon={User} title="Applicant Details" countBadge={applicants.length} color="indigo">
          {applicants.length === 0 ? (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200/80 rounded-2xl p-6 text-center">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl mx-auto flex items-center justify-center mb-2">
                <UserPlus size={22} />
              </div>
              <p className="text-sm font-bold text-slate-700">No applicants added</p>
              <p className="text-xs text-slate-400 mt-0.5 max-w-sm mx-auto">
                Add at least one primary applicant for agreement & invoice documentation.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {applicants.map((a, i) => (
                <div
                  key={i}
                  className="group flex items-center justify-between p-3 bg-gradient-to-r from-indigo-50/50 to-purple-50/40 border border-indigo-100/80 hover:border-indigo-200 rounded-2xl transition-all shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setModal({ mode: 'view', index: i, data: a })}
                    className="flex items-center gap-2.5 text-left truncate flex-1"
                  >
                    <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                      {a.applicantName.charAt(0).toUpperCase()}
                    </div>
                    <div className="truncate">
                      <span className="block text-xs font-bold text-slate-800 truncate">{a.applicantName}</span>
                      <span className="block text-[11px] font-medium text-slate-400">{a.contact}</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeApplicant(i)}
                    className="p-1.5 rounded-xl hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition-colors"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex items-center gap-2 px-4.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-200 transition-all active:scale-[0.98]"
            >
              <UserPlus size={15} /> Add Applicant
            </button>
          </div>
        </Section>

        {/* ── UNIT SECTION ── */}
        <Section icon={Building2} title="Unit Configuration" color="indigo">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <Field label="Project" required>
              <select className={inputCls} value={project} onChange={(e) => changeProject(e.target.value)}>
                <option value="">{projectsLoading ? 'Loading projects…' : 'Select Project'}</option>
                {projects.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </Field>

            <Field label="Product" required>
              <input
                list="bf-products"
                className={inputCls}
                value={product}
                disabled={!project}
                onChange={(e) => changeProduct(e.target.value)}
                placeholder="e.g. Apartment, Villa"
              />
              <datalist id="bf-products">
                {(unitData?.products || []).map((x) => (
                  <option key={x} value={x} />
                ))}
              </datalist>
            </Field>

            <Field label="Block" required>
              <input
                list="bf-blocks"
                className={inputCls}
                value={block}
                disabled={!project}
                onChange={(e) => changeBlock(e.target.value)}
                placeholder="e.g. Tower A"
              />
              <datalist id="bf-blocks">
                {(unitData?.blocks || []).map((x) => (
                  <option key={x} value={x} />
                ))}
              </datalist>
            </Field>

            <Field label="Unit No" required>
              <input
                list="bf-units"
                value={unitNo}
                disabled={!project}
                placeholder="e.g. 101"
                onChange={(e) => setUnitNo(e.target.value)}
                className={`${inputCls} ${
                  unitStatus === 'taken'
                    ? 'border-rose-400 ring-2 ring-rose-100 bg-rose-50/20'
                    : unitStatus === 'ok'
                    ? 'border-emerald-400 ring-2 ring-emerald-100 bg-emerald-50/20'
                    : ''
                }`}
              />
              <datalist id="bf-units">
                {(unitData?.units || []).map((x) => (
                  <option key={x} value={x} />
                ))}
              </datalist>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-1">
            <Field label="Unit Type">
              <input
                list="bf-types"
                className={inputCls}
                value={unitType}
                onChange={(e) => setUnitType(e.target.value)}
                placeholder="Auto-filled"
              />
              <datalist id="bf-types">
                {(unitData?.unitTypes || []).map((x) => (
                  <option key={x} value={x} />
                ))}
              </datalist>
            </Field>

            <Field label="Size (Sqft)">
              <input
                className={roCls}
                readOnly
                value={unitData?.size ? `${unitData.size} Sqft` : ''}
                placeholder="Auto-filled"
              />
            </Field>

            <Field label="Per Sqft Rate">
              <input
                className={`${roCls} text-indigo-700 bg-indigo-50/40 font-bold`}
                readOnly
                value={perSqft ? inr(perSqft) : ''}
                placeholder="Auto-calculated"
              />
            </Field>

            <Field label="Unit Code">
              <input className={roCls} readOnly value={unitData?.unitCode || ''} placeholder="Auto-generated" />
            </Field>
          </div>

          {unitStatus === 'checking' && (
            <Badge tone="blue">
              <Loader2 size={14} className="animate-spin text-indigo-600" />
              Checking unit availability…
            </Badge>
          )}
          {unitStatus === 'taken' && (
            <Badge tone="red">
              <AlertTriangle size={14} className="text-rose-600" />
              {unitData.reason}
            </Badge>
          )}
          {unitStatus === 'ok' && (
            <Badge tone="green">
              <CheckCircle2 size={14} className="text-emerald-600" />
              Unit {unitData.unitCode} is available for booking
            </Badge>
          )}
          {unitError && (
            <Badge tone="red">
              <AlertTriangle size={14} /> Failed to fetch unit inventory. Please ensure backend is active.
            </Badge>
          )}
        </Section>

        {/* ── FINANCIAL DETAILS ── */}
        <Section icon={IndianRupee} title="Financial Overview & Pricing" color="emerald">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <Field label="Basic Price" required>
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputCls}
                value={money.basicPrice}
                onChange={setM('basicPrice')}
                placeholder="₹ 0.00"
              />
            </Field>

            <Field label="Discount" hint="optional">
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputCls}
                value={money.discount}
                onChange={setM('discount')}
                placeholder="₹ 0.00"
              />
            </Field>

            <Field label="Water Charges">
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputCls}
                value={money.waterCharges}
                onChange={setM('waterCharges')}
                placeholder="₹ 0.00"
              />
            </Field>

            <Field label="Electrical Charges">
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputCls}
                value={money.electricalCharges}
                onChange={setM('electricalCharges')}
                placeholder="₹ 0.00"
              />
            </Field>

            <Field label="Maintenance">
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputCls}
                value={money.maintenance}
                onChange={setM('maintenance')}
                placeholder="₹ 0.00"
              />
            </Field>

            <Field label="GST (%)">
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputCls}
                value={money.gst}
                onChange={setM('gst')}
                placeholder="e.g. 5"
              />
            </Field>

            <Field label="Park Facing Charges">
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputCls}
                value={money.parkFacingCharges}
                onChange={setM('parkFacingCharges')}
                placeholder="₹ 0.00"
              />
            </Field>

            <Field label="Corner Facing Charges">
              <input
                type="number"
                min="0"
                step="0.01"
                className={inputCls}
                value={money.cornerFacingCharges}
                onChange={setM('cornerFacingCharges')}
                placeholder="₹ 0.00"
              />
            </Field>
          </div>

          {/* Metric style cards mimicking dashboard bottom row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/60 border border-indigo-100 rounded-3xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">Agreement Value</span>
                <span className="text-2xl font-black text-slate-800 tracking-tight mt-0.5 block">
                  {inr(agreementValue)}
                </span>
                <span className="text-[11px] font-medium text-slate-400">Inclusive of basic price, charges & GST</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-200">
                <IndianRupee size={22} />
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/60 border border-emerald-100 rounded-3xl p-5 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">Balance to Receive</span>
                <span className="text-2xl font-black text-slate-800 tracking-tight mt-0.5 block">
                  {inr(balanceToReceive)}
                </span>
                <span className="text-[11px] font-medium text-slate-400">Total amount required in payment schedule</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-200">
                <ShieldCheck size={22} />
              </div>
            </div>
          </div>
        </Section>

        {/* ── PAYMENT PLAN SECTION ── */}
        <Section icon={CalendarDays} title="Payment Milestones & Plan" countBadge={`${plan.length} items`} color="amber">
          <div className="bg-amber-50/60 border border-amber-200/70 rounded-2xl p-3.5 text-xs text-amber-900 font-medium leading-relaxed">
            <span className="font-bold">Schedule:</span> Linked to specific dates (₹ or %). &nbsp;|&nbsp;
            <span className="font-bold"> Stage:</span> Linked to construction milestones (%). All percentages calculate against the Agreement Value.
          </div>

          <datalist id="bf-schedule-milestones">
            {MILESTONES.Schedule.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>

          {plan.length === 0 ? (
            <div className="text-center py-6 bg-slate-50/70 border border-dashed border-slate-200 rounded-2xl">
              <CalendarDays className="mx-auto text-slate-300 mb-1" size={32} />
              <p className="text-xs font-bold text-slate-600">No payment schedule configured</p>
              <p className="text-[11px] text-slate-400">Click below to add a Schedule or Construction Stage payment.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="hidden md:grid grid-cols-[36px_110px_1.5fr_1fr_90px_1.2fr_auto] gap-2.5 px-3 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                <span>#</span>
                <span>Type</span>
                <span>Milestone / Description</span>
                <span>Due Date</span>
                <span>%</span>
                <span>Amount</span>
                <span className="text-right">Actions</span>
              </div>

              {plan.map((r, i) => {
                const typeNo = plan.slice(0, i + 1).filter((x) => x.type === r.type).length;
                const isStage = r.type === 'Stage';
                return (
                  <div
                    key={i}
                    className={`grid grid-cols-1 md:grid-cols-[36px_110px_1.5fr_1fr_90px_1.2fr_auto] gap-2.5 items-center p-3 rounded-2xl border transition-all ${
                      isStage ? 'bg-amber-50/40 border-amber-200/70' : 'bg-slate-50/60 border-slate-200/80 hover:bg-white'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">
                      {i + 1}
                    </div>

                    <select
                      className={inputCls}
                      value={r.type}
                      onChange={(e) =>
                        updatePayment(
                          i,
                          e.target.value === 'Stage'
                            ? { type: 'Stage', milestone: '', date: '', amount: '' }
                            : { type: 'Schedule', milestone: '' }
                        )
                      }
                    >
                      <option value="Schedule">Schedule {!isStage ? `#${typeNo}` : ''}</option>
                      <option value="Stage">Stage {isStage ? `#${typeNo}` : ''}</option>
                    </select>

                    {isStage ? (
                      <select
                        className={inputCls}
                        value={r.milestone}
                        title={r.milestone}
                        onChange={(e) => updatePayment(i, { milestone: e.target.value })}
                      >
                        <option value="">Select milestone</option>
                        {MILESTONES.Stage.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        list="bf-schedule-milestones"
                        className={inputCls}
                        value={r.milestone}
                        title={r.milestone}
                        placeholder="Select or type"
                        onChange={(e) => updatePayment(i, { milestone: e.target.value })}
                      />
                    )}

                    {isStage ? (
                      <div className="px-3.5 py-2.5 text-xs font-bold text-amber-700 bg-amber-100/60 rounded-xl text-center">
                        On Stage Reached
                      </div>
                    ) : (
                      <input
                        type="date"
                        className={inputCls}
                        value={r.date}
                        onChange={(e) => updatePayment(i, { date: e.target.value })}
                      />
                    )}

                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      className={inputCls}
                      value={r.percent}
                      placeholder="%"
                      onChange={(e) => updatePayment(i, { percent: e.target.value, amount: '' })}
                    />

                    {isStage || r.percent !== '' ? (
                      <input readOnly className={roCls} value={inr(priced[i]?.amt || 0)} />
                    ) : (
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={inputCls}
                        value={r.amount}
                        placeholder="₹ Amount"
                        onChange={(e) => updatePayment(i, { amount: e.target.value, percent: '' })}
                      />
                    )}

                    <div className="flex items-center gap-1 justify-end">
                      <button
                        type="button"
                        onClick={() => movePayment(i, -1)}
                        className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => movePayment(i, 1)}
                        className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removePayment(i)}
                        className="p-1.5 rounded-lg hover:bg-rose-100 text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => addPayment('Schedule')}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
            >
              <PlusCircle size={15} /> Add Schedule (Date-based)
            </button>
            <button
              type="button"
              onClick={() => addPayment('Stage')}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
            >
              <Layers size={15} /> Add Stage (Construction)
            </button>
          </div>

          {plan.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Planned %</span>
                <span className="text-base font-extrabold text-slate-800">{percentTotal.toFixed(2)}%</span>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Planned ₹</span>
                <span className="text-base font-extrabold text-slate-800">{inr(planTotal)}</span>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Balance Required</span>
                <span className="text-base font-extrabold text-indigo-700">{inr(balanceToReceive)}</span>
              </div>
            </div>
          )}

          {plan.length > 0 && (
            <div>
              {planError ? (
                <Badge tone="red">
                  <AlertTriangle size={15} /> {planError}
                </Badge>
              ) : (
                <Badge tone="green">
                  <CheckCircle2 size={15} /> Perfect! Payment plan matches the Agreement Balance exactly.
                </Badge>
              )}
            </div>
          )}
        </Section>

        {/* ── SALES & COMMISSION ── */}
        <Section icon={Handshake} title="Sales Channel & Brokerage" color="purple">
          <Field label="Unit Sold Through" required>
            <select className={inputCls} value={soldThrough} onChange={(e) => changeSoldThrough(e.target.value)}>
              <option value="">Select Channel</option>
              <option value="End User">End User (Direct)</option>
              <option value="Channel Partner">Channel Partner (CP Broker)</option>
              <option value="End User (Social Media)">End User (Social Media)</option>
            </select>
          </Field>

          {isCP && (
            <div className="bg-gradient-to-br from-purple-50/40 via-white to-indigo-50/30 border border-purple-100 rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-purple-900 text-sm flex items-center gap-2">
                  <Sparkles size={16} className="text-purple-600" /> Channel Partner Configuration
                </h4>
              </div>

              {cpState === 'match' && <Badge tone="green">✅ Existing partner matched — details and history retrieved</Badge>}
              {cpState === 'new' && <Badge tone="blue">🆕 New partner registration — enter contact number</Badge>}
              {cpState === 'ambiguous' && (
                <Badge tone="amber">⚠️ Multiple partners found with this name — select from dropdown</Badge>
              )}

              {commission && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-2xl p-3.5 border border-purple-100 shadow-sm">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      In {commission.group || commission.project}
                    </span>
                    <span className="text-xl font-extrabold text-purple-900 block mt-0.5">
                      {commission.previousDeals || 0} deals
                    </span>
                    {commission.groupCommission > 0 && (
                      <span className="text-[11px] font-semibold text-purple-600">
                        Total {inr(commission.groupCommission, 0)}
                      </span>
                    )}
                  </div>
                  <div className="bg-white rounded-2xl p-3.5 border border-purple-100 shadow-sm">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">All Projects</span>
                    <span className="text-xl font-extrabold text-slate-800 block mt-0.5">
                      {commission.totalDeals || 0} deals
                    </span>
                    {commission.totalCommission > 0 && (
                      <span className="text-[11px] font-semibold text-slate-500">
                        Total {inr(commission.totalCommission, 0)}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Partner Name" required>
                  <input
                    list="bf-partners"
                    className={inputCls}
                    value={cp.name}
                    placeholder="Search or enter CP Name"
                    onChange={(e) => onPartnerName(e.target.value)}
                  />
                  <datalist id="bf-partners">
                    {partners.map((p, i) => (
                      <option key={i} value={partnerLabel(p)} />
                    ))}
                  </datalist>
                </Field>

                <Field label="Partner Contact" required>
                  <input
                    className={cpState === 'match' ? roCls : inputCls}
                    readOnly={cpState === 'match'}
                    value={cp.contact}
                    placeholder="10-digit mobile number"
                    onChange={(e) => setCp((c) => ({ ...c, contact: e.target.value }))}
                  />
                </Field>
              </div>

              {/* Kickers / Deal flags */}
              {commission?.configured && (
                <div className="space-y-2 pt-1">
                  <label className="text-xs font-bold text-slate-700 block">Deal Kickers & Incentives</label>
                  <div className="flex flex-wrap gap-2">
                    {(commission.kickers || []).map((k) => (
                      <label
                        key={k.name}
                        className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold transition-all ${
                          commission.kickersAllowed
                            ? 'bg-white border-purple-200/70 cursor-pointer hover:border-purple-300'
                            : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={!commission.kickersAllowed}
                          checked={!!kickers[k.name]}
                          onChange={(e) => setKickers((s) => ({ ...s, [k.name]: e.target.checked }))}
                          className="rounded text-purple-600 focus:ring-purple-500"
                        />
                        <span>{k.label}</span>
                        <span className="text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded-md">
                          {commission.kickersAllowed ? `+${pct(k.rate)}` : 'n/a'}
                        </span>
                      </label>
                    ))}
                    <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 text-xs font-bold text-amber-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={downPayment}
                        onChange={(e) => setDownPayment(e.target.checked)}
                        className="rounded text-amber-600 focus:ring-amber-500"
                      />
                      <span>Down-payment investor deal</span>
                      <span className="bg-white/80 px-1.5 py-0.5 rounded-md text-amber-800">
                        fixed @ {pct(commission.downPaymentBrokerage)}
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* Calculation status & breakdown */}
              {commissionLoading && (
                <Badge tone="blue">
                  <Loader2 size={14} className="animate-spin text-indigo-600" /> Computing commission slab…
                </Badge>
              )}
              {commissionError && (
                <Badge tone="red">
                  <AlertTriangle size={14} /> Commission error: {commissionError?.data?.message || 'Server error'}
                </Badge>
              )}
              {!project && cp.name && (
                <Badge tone="amber">Please select a Project above to compute commission.</Badge>
              )}
              {commission && !commission.configured && (
                <Badge tone="amber">
                  ⚠️ Project “{commission.project}” is not in Commission Structure rules. Enter % manually below.
                </Badge>
              )}

              {commission?.configured && (
                <div className="bg-white border border-purple-100 rounded-2xl p-4 text-xs space-y-2 shadow-sm">
                  <div className="font-extrabold text-purple-900 border-b border-purple-50 pb-1.5 flex items-center justify-between">
                    <span>Brokerage Breakdown ({commission.group})</span>
                    <span className="text-slate-400">Deal #{commission.dealNumber}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Base Tier Slab ({commission.slabLabel})</span>
                    <span className="font-bold">{pct(commission.brokerage)}</span>
                  </div>
                  {(commission.kickers || []).map((k) => (
                    <div key={k.name} className="flex justify-between text-slate-500">
                      <span>{k.label}</span>
                      <span className="font-bold text-purple-700">{k.applied ? `+${pct(k.rate)}` : '—'}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-purple-50 pt-2 text-slate-800 font-bold">
                    <span>Total Effective Rate</span>
                    <span className="text-sm font-extrabold text-purple-700">{pct(commission.total)}</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <Field label="Brokerage Rate (%)" required>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    className={commission?.configured ? roCls : inputCls}
                    readOnly={!!commission?.configured}
                    value={commission?.configured ? Number(commission.total).toFixed(2) : manualPercent}
                    placeholder={commission?.configured ? 'Auto' : 'Enter %'}
                    onChange={(e) => setManualPercent(e.target.value)}
                  />
                </Field>

                <Field label="Brokerage Amount" hint={`on ${commission?.baseType || 'Basic Price'}`}>
                  <input
                    readOnly
                    className={`${roCls} bg-emerald-50/50 text-emerald-700 font-bold`}
                    value={commissionAmount > 0 ? inr(commissionAmount) : ''}
                    placeholder="Auto-calculated"
                  />
                </Field>
              </div>
            </div>
          )}

          <Field label="Booking Remarks & Notes" hint="optional">
            <textarea
              rows={3}
              className={inputCls}
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="Enter special payment approvals, reference notes, or exceptions…"
            />
          </Field>
        </Section>

        {/* ── ERROR DISPLAY ── */}
        {error && (
          <div className="flex items-center gap-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl px-5 py-4 text-sm font-semibold shadow-sm animate-shake">
            <AlertTriangle size={20} className="shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* ── SUBMIT BUTTON ── */}
        <div className="pt-2">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full py-4 px-6 bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 hover:from-indigo-700 hover:to-purple-800 disabled:opacity-60 text-white font-extrabold text-base rounded-2xl shadow-xl shadow-indigo-500/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2.5"
          >
            {submitting ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                <span>Processing & Saving Booking…</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={20} />
                <span>Submit & Generate Invoice</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ── APPLICANT MODAL ── */}
      {modal && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all"
          onClick={() => setModal(null)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-100 sticky top-0 bg-white/95 backdrop-blur z-10">
              <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-2">
                <div className="p-1.5 rounded-xl bg-indigo-50 text-indigo-600">
                  <User size={16} />
                </div>
                {modal.mode === 'view' ? 'Applicant Profile' : modal.mode === 'edit' ? 'Edit Applicant' : 'New Applicant Details'}
              </h3>
              <button
                onClick={() => setModal(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 flex items-center justify-center transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {modal.mode === 'view' ? (
              <div className="p-6 space-y-3">
                {[
                  ['Full Name', 'applicantName'],
                  ['Contact Number', 'contact'],
                  ['Email Address', 'email'],
                  ["Father's / Husband's Name", 'fatherName'],
                  ['Current Address', 'currentAddress'],
                  ['PAN Card', 'panCardNumber'],
                  ['Aadhar Card', 'aadharCardNumber'],
                  ['Date of Birth', 'dob'],
                ].map(([label, key]) => (
                  <div key={key} className="flex justify-between items-center py-2 border-b border-slate-100 text-xs">
                    <span className="text-slate-400 font-bold">{label}</span>
                    <span className="font-semibold text-slate-800 text-right">{modal.data[key] || '—'}</span>
                  </div>
                ))}

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    onClick={() => {
                      removeApplicant(modal.index);
                      setModal(null);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                  <button
                    onClick={() => setModal({ ...modal, mode: 'edit', data: { ...emptyApplicant, ...modal.data } })}
                    className="flex items-center gap-1.5 px-4.5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md shadow-indigo-200 transition-all"
                  >
                    <Pencil size={14} /> Edit Information
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 space-y-3.5">
                {[
                  ['Full Name', 'applicantName', true, 'text', 'e.g. Rahul Sharma'],
                  ['Contact Number', 'contact', true, 'text', '10-digit mobile'],
                  ['Email Address', 'email', false, 'email', 'name@example.com'],
                  ["Father's / Husband's Name", 'fatherName', true, 'text', 'Relative name'],
                ].map(([label, key, req, type, ph]) => (
                  <Field key={key} label={label} required={req} hint={req ? '' : 'optional'}>
                    <input
                      type={type}
                      className={inputCls}
                      placeholder={ph}
                      value={modal.data[key]}
                      onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, [key]: e.target.value } }))}
                    />
                  </Field>
                ))}

                <Field label="Current Residential Address" required>
                  <textarea
                    rows={2}
                    className={inputCls}
                    placeholder="Complete residential address"
                    value={modal.data.currentAddress}
                    onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, currentAddress: e.target.value } }))}
                  />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="PAN Card" hint="optional">
                    <input
                      className={`${inputCls} uppercase`}
                      value={modal.data.panCardNumber}
                      placeholder="ABCDE1234F"
                      onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, panCardNumber: e.target.value } }))}
                    />
                  </Field>
                  <Field label="Aadhar Card" hint="optional">
                    <input
                      className={inputCls}
                      value={modal.data.aadharCardNumber}
                      placeholder="12-digit number"
                      onChange={(e) => setModal((m) => ({ ...m, data: { ...m.data, aadharCardNumber: e.target.value } }))}
                    />
                  </Field>
                </div>

                <Field label="Date of Birth" hint="optional">
                  <input
                    type="date"
                    className={inputCls}
                    value={modal.data.dob ? modal.data.dob.split('/').reverse().join('-') : ''}
                    onChange={(e) =>
                      setModal((m) => ({
                        ...m,
                        data: {
                          ...m.data,
                          dob: e.target.value ? e.target.value.split('-').reverse().join('/') : '',
                        },
                      }))
                    }
                  />
                </Field>

                {modal.error && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold rounded-xl flex items-center gap-2">
                    <AlertTriangle size={14} /> {modal.error}
                  </div>
                )}

                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setModal(null)}
                    className="px-4 py-2.5 text-xs font-bold border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveApplicant}
                    className="px-5 py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md shadow-indigo-200 transition-all"
                  >
                    Save Applicant
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingForm;