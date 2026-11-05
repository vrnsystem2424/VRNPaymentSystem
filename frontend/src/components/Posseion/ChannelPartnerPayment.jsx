








// import React, { useState } from "react";
// import {
//   useGetAllCPPaymentsQuery,
//   useUpdateCPPaymentMutation,
// } from "../../features/UnitPosseion/CPPaymentSlice";

// const parseAmt = (val) => parseFloat((val || "0").toString().replace(/,/g, "")) || 0;
// const formatAmt = (amt) =>
//   `Rs. ${Number(amt || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

// const StatusBadge = ({ status }) => {
//   const s = (status || "").toLowerCase();
//   const styles = {
//     pending:  "bg-amber-100 text-amber-700 border border-amber-200",
//     partial:  "bg-blue-100 text-blue-700 border border-blue-200",
//     done:     "bg-green-100 text-green-700 border border-green-200",
//     rejected: "bg-red-100 text-red-700 border border-red-200",
//   };
//   return (
//     <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${styles[s] || "bg-gray-100 text-gray-600 border border-gray-200"}`}>
//       {status || "—"}
//     </span>
//   );
// };

// // ─── UPDATE / PAYMENT MODAL ──────────────────────────────────
// const UpdateModal = ({ record, onClose }) => {
//   const [updateCPPayment, { isLoading }] = useUpdateCPPaymentMutation();
//   const isDone = (record?.Status || "").toLowerCase() === "done";

//   // Financials
//   const basicPrice     = parseAmt(record?.basicPriceAfterDiscount); // M Col
//   const fixedCommPct   = record?.Commission_Percent || record?.Percent_of_Basic_Price || ""; // G Col % (Fixed)
//   const pctNum         = parseAmt(fixedCommPct);
  
//   const totalAmount    = parseAmt(record?.Total_Amount_to_be_Paid) ||
//     (pctNum > 0 ? (basicPrice * pctNum) / 100 : 0);

//   const paidAmount     = parseAmt(record?.Paid_Amount); // AI
//   const remaining      = Math.max(0, totalAmount - paidAmount);

//   const [form, setForm] = useState({
//     status:    record?.Status || "",
//     payingNow: "",
//     remarks:   record?.Remarks || "",
//   });
//   const [docFiles, setDocFiles]     = useState([]);
//   const [photoFiles, setPhotoFiles] = useState([]);
//   const [toast, setToast]           = useState(null);

//   const showToast = (msg, type = "success") => {
//     setToast({ msg, type });
//     setTimeout(() => setToast(null), 3000);
//   };

//   const handleSubmit = async () => {
//     try {
//       if (!isDone) {
//         if (!form.status) return showToast("Status select karo", "error");
//         if (!form.payingNow && photoFiles.length === 0 && docFiles.length === 0) {
//           return showToast("Amount ya file zaroori hai", "error");
//         }
//       }

//       const payload = {
//         id: record.id,
//         status: isDone ? record.Status : form.status,
//         amountToBePaid: form.payingNow || "0",
//         percentOfBasicPrice: fixedCommPct, // ✅ Always send FIXED % (e.g., 2)
//         remarks: form.remarks,
//         documents: isDone ? photoFiles : [...docFiles, ...photoFiles],
//       };

//       const res = await updateCPPayment(payload);
//       if (res?.data?.success) {
//         showToast(isDone ? "Photo upload ho gayi!" : "Payment record ho gaya!");
//         setTimeout(onClose, 1200);
//       } else {
//         showToast(res?.error?.data?.message || res?.error?.message || "Failed", "error");
//       }
//     } catch {
//       showToast("Kuch gadbad ho gayi", "error");
//     }
//   };

//   const inputCls    = "w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-purple-400";
//   const readonlyCls = "w-full border border-slate-100 rounded-xl px-4 py-2.5 text-sm text-slate-400 bg-slate-100 cursor-not-allowed";

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
//       <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden max-h-[95vh] flex flex-col">

//         {/* Header */}
//         <div className={`px-6 py-4 flex items-center justify-between flex-shrink-0 bg-gradient-to-r ${isDone ? "from-green-700 to-green-600" : "from-purple-700 to-purple-600"}`}>
//           <div>
//             <h2 className="text-white font-bold text-lg">
//               {isDone ? "📸 Photo Upload (Done)" : "💰 Make CP Payment"}
//             </h2>
//             <p className="text-xs text-white/80 mt-0.5">
//               ID: {record?.id} — {record?.applicantName} | CP: {record?.Channel_Partner_Name || "—"}
//             </p>
//           </div>
//           <button onClick={onClose} className="text-2xl text-white/70 hover:text-white leading-none">×</button>
//         </div>

//         <div className="p-6 space-y-5 overflow-y-auto flex-1">

//           {/* 📊 FINANCIAL SUMMARY */}
//           <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
//             <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
//               📊 Financial Summary
//               <span className="text-[10px] font-normal text-slate-400 normal-case">
//                 (Basic M × Comm% G)
//               </span>
//             </h3>
//             <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
//               <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
//                 <p className="text-[10px] font-bold text-slate-400 uppercase">Basic Price (M)</p>
//                 <p className="text-sm font-bold text-slate-800 mt-1">{formatAmt(basicPrice)}</p>
//               </div>
//               <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
//                 <p className="text-[10px] font-bold text-slate-400 uppercase">Comm % (G)</p>
//                 <p className="text-sm font-bold text-purple-600 mt-1">
//                   {fixedCommPct ? `${fixedCommPct}%` : "—"}
//                 </p>
//               </div>
//               <div className="bg-purple-50 p-3 rounded-xl border border-purple-200 shadow-sm">
//                 <p className="text-[10px] font-bold text-purple-500 uppercase">Total Amount</p>
//                 <p className="text-sm font-bold text-purple-700 mt-1">{formatAmt(totalAmount)}</p>
//               </div>
//               <div className="bg-green-50 p-3 rounded-xl border border-green-200 shadow-sm">
//                 <p className="text-[10px] font-bold text-green-500 uppercase">Paid (AI)</p>
//                 <p className="text-sm font-bold text-green-700 mt-1">{formatAmt(paidAmount)}</p>
//               </div>
//               <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 shadow-sm">
//                 <p className="text-[10px] font-bold text-amber-500 uppercase">Remaining</p>
//                 <p className="text-sm font-bold text-amber-700 mt-1">{formatAmt(remaining)}</p>
//               </div>
//             </div>
//           </div>

//           {/* Status + Paying Now */}
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <div>
//               <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Status</label>
//               {isDone ? (
//                 <div className={readonlyCls}>Done</div>
//               ) : (
//                 <select
//                   value={form.status}
//                   onChange={(e) => setForm({ ...form, status: e.target.value })}
//                   className={inputCls}
//                 >
//                   <option value="">-- Select Status --</option>
//                   <option value="partial">Partial</option>
//                   <option value="Done">Done</option>
//                   <option value="Rejected">Rejected</option>
//                 </select>
//               )}
//             </div>
//             <div>
//               <label className="block text-xs font-bold text-purple-600 mb-1 uppercase">
//                 Paying Now (Actual Amount)
//               </label>
//               <input
//                 type="number"
//                 readOnly={isDone}
//                 placeholder={remaining > 0 ? `Remaining: ${remaining}` : "Amount..."}
//                 value={form.payingNow}
//                 onChange={(e) => !isDone && setForm({ ...form, payingNow: e.target.value })}
//                 className={isDone ? readonlyCls : `${inputCls} border-purple-300 ring-2 ring-purple-50`}
//               />
//             </div>
//           </div>

//           {/* CP Info (readonly) */}
//           <div className="grid grid-cols-2 gap-4">
//             <div>
//               <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">Channel Partner</label>
//               <div className={readonlyCls}>{record?.Channel_Partner_Name || "—"}</div>
//             </div>
//             <div>
//               <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">CP Contact</label>
//               <div className={readonlyCls}>{record?.CP_Contact || "—"}</div>
//             </div>
//           </div>

//           {/* Uploads */}
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             {!isDone && (
//               <div>
//                 <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">
//                   Documents (PDF / Word)
//                 </label>
//                 <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-slate-300 rounded-xl py-4 cursor-pointer hover:border-purple-400 bg-slate-50 transition">
//                   <span className="text-xl">📄</span>
//                   <span className="text-xs text-slate-500 mt-1">
//                     {docFiles.length > 0 ? `${docFiles.length} file(s)` : "Choose documents"}
//                   </span>
//                   <input type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx" className="hidden"
//                     onChange={(e) => setDocFiles(Array.from(e.target.files))} />
//                 </label>
//               </div>
//             )}
//             <div>
//               <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">
//                 Photos {isDone && <span className="text-green-500 normal-case">(only editable)</span>}
//               </label>
//               <label className={`flex flex-col items-center justify-center w-full border-2 border-dashed rounded-xl py-4 cursor-pointer transition ${isDone ? "border-green-300 bg-green-50 hover:border-green-500" : "border-slate-300 bg-slate-50 hover:border-purple-400"}`}>
//                 <span className="text-xl">🖼️</span>
//                 <span className="text-xs text-slate-500 mt-1">
//                   {photoFiles.length > 0 ? `${photoFiles.length} photo(s)` : "Choose photos"}
//                 </span>
//                 <input type="file" multiple accept="image/*" className="hidden"
//                   onChange={(e) => setPhotoFiles(Array.from(e.target.files))} />
//               </label>
//             </div>
//           </div>

//           {/* Remarks */}
//           <div>
//             <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">
//               Remarks {isDone ? "" : "(overwrite)"}
//             </label>
//             <textarea
//               rows={2}
//               readOnly={isDone}
//               placeholder="UTR / notes..."
//               value={isDone ? (record?.Remarks || "—") : form.remarks}
//               onChange={(e) => !isDone && setForm({ ...form, remarks: e.target.value })}
//               className={`${isDone ? readonlyCls : inputCls} resize-none`}
//             />
//           </div>

//           {toast && (
//             <div className={`rounded-xl px-4 py-2.5 text-sm font-medium text-center ${
//               toast.type === "error"
//                 ? "bg-red-50 text-red-600 border border-red-200"
//                 : "bg-green-50 text-green-600 border border-green-200"
//             }`}>
//               {toast.msg}
//             </div>
//           )}
//         </div>

//         {/* Footer */}
//         <div className="px-6 py-4 flex gap-3 flex-shrink-0 border-t border-slate-100 bg-slate-50">
//           <button onClick={onClose}
//             className="flex-1 border border-slate-300 text-slate-600 rounded-xl py-2.5 text-sm font-bold hover:bg-white transition">
//             Cancel
//           </button>
//           <button
//             onClick={handleSubmit}
//             disabled={isLoading || (isDone && photoFiles.length === 0)}
//             className={`flex-1 text-white rounded-xl py-2.5 text-sm font-bold transition disabled:opacity-50 ${
//               isDone ? "bg-green-600 hover:bg-green-700" : "bg-purple-600 hover:bg-purple-700"
//             }`}
//           >
//             {isLoading ? "Saving..." : isDone ? "Upload Photo" : "Submit Payment"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // ─── MAIN PAGE ───────────────────────────────────────────────
// const ChannelPartnerPayment = () => {
//   const { data, isLoading, isError, error, refetch } = useGetAllCPPaymentsQuery();
//   const [search, setSearch] = useState("");
//   const [selectedRecord, setSelectedRecord] = useState(null);

//   const records = data?.data || [];

//   const filtered = records.filter((r) => {
//     const q = search.toLowerCase();
//     return (
//       r.applicantName?.toLowerCase().includes(q) ||
//       r.id?.toString().toLowerCase().includes(q) ||
//       r.project?.toLowerCase().includes(q) ||
//       r.unitCode?.toLowerCase().includes(q) ||
//       r.Channel_Partner_Name?.toLowerCase().includes(q)
//     );
//   });

//   if (isLoading) {
//     return (
//       <div className="min-h-screen bg-slate-50 flex items-center justify-center">
//         <div className="text-center">
//           <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-3" />
//           <p className="text-slate-500 text-sm">Loading CP payments...</p>
//         </div>
//       </div>
//     );
//   }

//   if (isError) {
//     return (
//       <div className="min-h-screen bg-slate-50 flex items-center justify-center">
//         <div className="bg-white border border-red-200 rounded-2xl p-8 text-center max-w-sm shadow-sm">
//           <p className="text-red-600 font-semibold mb-2">Data load nahi hua</p>
//           <p className="text-slate-400 text-xs mb-4">{error?.message || "Error"}</p>
//           <button onClick={refetch} className="bg-purple-700 text-white px-5 py-2 rounded-xl text-sm font-semibold">
//             Retry
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-slate-50">
//       {selectedRecord && (
//         <UpdateModal record={selectedRecord} onClose={() => { setSelectedRecord(null); refetch(); }} />
//       )}

//       <div className="max-w-[96%] mx-auto px-4 py-8">
//         {/* Header */}
//         <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
//           <div>
//             <h1 className="text-2xl font-bold text-slate-800">Channel Partner Payment</h1>
//             <p className="text-slate-500 text-sm mt-1">
//               Basic Price (M) × Fixed Comm % (Channel Partner G)
//             </p>
//           </div>
//           <div className="flex gap-2">
//             <input
//               type="text"
//               placeholder="ID, name, project, CP, unit code..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-300 w-full sm:w-72"
//             />
//             <button onClick={refetch} className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 shadow-sm hover:bg-slate-50">
//               🔄
//             </button>
//           </div>
//         </div>

//         {/* Stats */}
//         <div className="flex gap-3 mb-6 flex-wrap">
//           <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-center shadow-sm">
//             <p className="text-xl font-bold text-slate-800">{records.length}</p>
//             <p className="text-xs text-slate-400">Total Partial Records</p>
//           </div>
//         </div>

//         {/* Table */}
//         <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="w-full text-sm">
//               <thead>
//                 <tr className="bg-slate-50 border-b border-slate-200">
//                   {[
//                     "#", "ID", "Applicant", "Unit Code", "CP Name",
//                     "Basic Price (M)", "Comm % (G)", "Total Amount",
//                     "Paid (AI)", "Remaining", "Status", "Action",
//                   ].map((h) => (
//                     <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
//                       {h}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-100">
//                 {filtered.length === 0 ? (
//                   <tr>
//                     <td colSpan={12} className="text-center py-16 text-slate-400">
//                       <div className="text-3xl mb-2">📭</div>
//                       Koi Partial record nahi mila
//                     </td>
//                   </tr>
//                 ) : (
//                   filtered.map((item, idx) => {
//                     const basic  = parseAmt(item.basicPriceAfterDiscount); // M
//                     const pct    = parseAmt(item.Commission_Percent);      // G matched
//                     const total  = parseAmt(item.Total_Amount_to_be_Paid) ||
//                       (pct > 0 ? (basic * pct) / 100 : 0);
//                     const paid   = parseAmt(item.Paid_Amount);             // AI
//                     const bal    = Math.max(0, total - paid);

//                     return (
//                       <tr key={item.id || idx} className="hover:bg-slate-50 transition">
//                         <td className="px-4 py-3 text-slate-400 text-xs">{idx + 1}</td>
//                         <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">{item.id}</td>
//                         <td className="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">{item.applicantName}</td>
//                         <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{item.unitCode || "—"}</td>
//                         <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{item.Channel_Partner_Name || "—"}</td>
//                         <td className="px-4 py-3 text-slate-700 font-medium whitespace-nowrap">{formatAmt(basic)}</td>
//                         <td className="px-4 py-3 font-bold text-purple-600">{pct ? `${pct}%` : "—"}</td>
//                         <td className="px-4 py-3 font-bold text-slate-800 whitespace-nowrap">{formatAmt(total)}</td>
//                         <td className="px-4 py-3 font-bold text-green-600 whitespace-nowrap">{formatAmt(paid)}</td>
//                         <td className="px-4 py-3 font-bold text-amber-600 whitespace-nowrap">{formatAmt(bal)}</td>
//                         <td className="px-4 py-3"><StatusBadge status={item.Status} /></td>
//                         <td className="px-4 py-3">
//                           <button
//                             onClick={() => setSelectedRecord(item)}
//                             className="bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
//                           >
//                             Pay / Update
//                           </button>
//                         </td>
//                       </tr>
//                     );
//                   })
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ChannelPartnerPayment;








import React, { useState } from "react";
import {
  useGetAllCPPaymentsQuery,
  useUpdateCPPaymentMutation,
} from "../../features/UnitPosseion/CPPaymentSlice";

const parseAmt = (val) => parseFloat((val || "0").toString().replace(/,/g, "")) || 0;
const formatAmt = (amt) =>
  `Rs. ${Number(amt || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const StatusBadge = ({ status }) => {
  const s = (status || "").toLowerCase();
  const styles = {
    pending: "bg-amber-100 text-amber-700 border border-amber-200",
    partial: "bg-blue-100 text-blue-700 border border-blue-200",
    done: "bg-green-100 text-green-700 border border-green-200",
    rejected: "bg-red-100 text-red-700 border border-red-200",
  };
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
        styles[s] || "bg-gray-100 text-gray-600 border border-gray-200"
      }`}
    >
      {status || "—"}
    </span>
  );
};

// ─── UPDATE / PAYMENT MODAL ──────────────────────────────────
const UpdateModal = ({ record, onClose }) => {
  const [updateCPPayment, { isLoading }] = useUpdateCPPaymentMutation();
  const isDone = (record?.Status || "").toLowerCase() === "done";

  // Financials
  const basicPrice = parseAmt(record?.basicPriceAfterDiscount); // M Col
  const initialPct = parseAmt(
    record?.Commission_Percent || record?.Percent_of_Basic_Price
  );

  const initialTotal =
    parseAmt(record?.Total_Amount_to_be_Paid) ||
    (initialPct > 0 ? (basicPrice * initialPct) / 100 : 0);

  const paidAmount = parseAmt(record?.Paid_Amount); // AI

  // ✅ Editable Total + Auto Percentage
  const [editableTotal, setEditableTotal] = useState(initialTotal || "");
  const [dynamicPct, setDynamicPct] = useState(initialPct || 0);

  const handleTotalChange = (e) => {
    const newTotal = e.target.value;
    setEditableTotal(newTotal);

    const numTotal = parseAmt(newTotal);
    if (basicPrice > 0 && numTotal >= 0) {
      // (Total Amount / Basic Price) * 100
      const calcPct = ((numTotal / basicPrice) * 100).toFixed(2);
      setDynamicPct(parseFloat(calcPct));
    } else {
      setDynamicPct(0);
    }
  };

  const remaining = Math.max(0, parseAmt(editableTotal) - paidAmount);

  const [form, setForm] = useState({
    status: record?.Status || "",
    payingNow: "",
    remarks: record?.Remarks || "",
  });
  const [docFiles, setDocFiles] = useState([]);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async () => {
    try {
      if (!isDone) {
        if (!form.status) return showToast("Status select karo", "error");
        if (
          !form.payingNow &&
          photoFiles.length === 0 &&
          docFiles.length === 0
        ) {
          return showToast("Amount ya file zaroori hai", "error");
        }
      }

      const payload = {
  id: record.id,
  status: isDone ? record.Status : form.status,
  amountToBePaid: form.payingNow || "0",
  totalAmount: editableTotal,              // ✅ edit wala total
  percentOfBasicPrice: dynamicPct,         // ✅ auto % (Total ÷ Basic × 100)
  remarks: form.remarks,
  documents: isDone ? photoFiles : [...docFiles, ...photoFiles],
};



      const res = await updateCPPayment(payload);
      if (res?.data?.success) {
        showToast(
          isDone ? "Photo / Amount update ho gaya!" : "Payment record ho gaya!"
        );
        setTimeout(onClose, 1200);
      } else {
        showToast(
          res?.error?.data?.message || res?.error?.message || "Failed",
          "error"
        );
      }
    } catch {
      showToast("Kuch gadbad ho gayi", "error");
    }
  };

  const inputCls =
    "w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-purple-400";
  const readonlyCls =
    "w-full border border-slate-100 rounded-xl px-4 py-2.5 text-sm text-slate-400 bg-slate-100 cursor-not-allowed";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden max-h-[95vh] flex flex-col">
        {/* Header */}
        <div
          className={`px-6 py-4 flex items-center justify-between flex-shrink-0 bg-gradient-to-r ${
            isDone
              ? "from-green-700 to-green-600"
              : "from-purple-700 to-purple-600"
          }`}
        >
          <div>
            <h2 className="text-white font-bold text-lg">
              {isDone ? "📸 Photo Upload & Edit (Done)" : "💰 Make CP Payment"}
            </h2>
            <p className="text-xs text-white/80 mt-0.5">
              ID: {record?.id} — {record?.applicantName} | CP:{" "}
              {record?.Channel_Partner_Name || "—"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-2xl text-white/70 hover:text-white leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* 📊 FINANCIAL SUMMARY */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
              📊 Financial Summary
              <span className="text-[10px] font-normal text-slate-400 normal-case">
                (Total edit → % auto)
              </span>
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {/* Basic Price */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-bold text-slate-400 uppercase">
                  Basic Price (M)
                </p>
                <p className="text-sm font-bold text-slate-800 mt-1">
                  {formatAmt(basicPrice)}
                </p>
              </div>

              {/* Comm % - Auto calculated */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                <p className="text-[10px] font-bold text-slate-400 uppercase">
                  Comm % (Auto)
                </p>
                <p className="text-sm font-bold text-purple-600 mt-1">
                  {dynamicPct ? `${dynamicPct}%` : "0%"}
                </p>
              </div>

              {/* ✅ EDITABLE Total Amount */}
              <div className="bg-purple-50 p-3 rounded-xl border border-purple-300 shadow-sm">
                <p className="text-[10px] font-bold text-purple-600 uppercase">
                  Total Amount
                </p>
                <input
                  type="number"
                  value={editableTotal}
                  onChange={handleTotalChange}
                  className="w-full mt-1 bg-white border border-purple-400 rounded-lg px-2 py-1.5 text-sm font-bold text-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter Total..."
                />
              </div>

              {/* Paid */}
              <div className="bg-green-50 p-3 rounded-xl border border-green-200 shadow-sm">
                <p className="text-[10px] font-bold text-green-500 uppercase">
                  Paid (AI)
                </p>
                <p className="text-sm font-bold text-green-700 mt-1">
                  {formatAmt(paidAmount)}
                </p>
              </div>

              {/* Remaining */}
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 shadow-sm">
                <p className="text-[10px] font-bold text-amber-500 uppercase">
                  Remaining
                </p>
                <p className="text-sm font-bold text-amber-700 mt-1">
                  {formatAmt(remaining)}
                </p>
              </div>
            </div>
          </div>

          {/* Status + Paying Now */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">
                Status
              </label>
              {isDone ? (
                <div className={readonlyCls}>Done</div>
              ) : (
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className={inputCls}
                >
                  <option value="">-- Select Status --</option>
                  <option value="partial">Partial</option>
                  <option value="Done">Done</option>
                  <option value="Rejected">Rejected</option>
                </select>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-purple-600 mb-1 uppercase">
                Paying Now (Actual Amount)
              </label>
              <input
                type="number"
                readOnly={isDone}
                placeholder={
                  remaining > 0 ? `Remaining: ${remaining}` : "Amount..."
                }
                value={form.payingNow}
                onChange={(e) =>
                  !isDone && setForm({ ...form, payingNow: e.target.value })
                }
                className={
                  isDone
                    ? readonlyCls
                    : `${inputCls} border-purple-300 ring-2 ring-purple-50`
                }
              />
            </div>
          </div>

          {/* CP Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">
                Channel Partner
              </label>
              <div className={readonlyCls}>
                {record?.Channel_Partner_Name || "—"}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">
                CP Contact
              </label>
              <div className={readonlyCls}>{record?.CP_Contact || "—"}</div>
            </div>
          </div>

          {/* Uploads */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {!isDone && (
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">
                  Documents (PDF / Word)
                </label>
                <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-slate-300 rounded-xl py-4 cursor-pointer hover:border-purple-400 bg-slate-50 transition">
                  <span className="text-xl">📄</span>
                  <span className="text-xs text-slate-500 mt-1">
                    {docFiles.length > 0
                      ? `${docFiles.length} file(s)`
                      : "Choose documents"}
                  </span>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.xls,.xlsx"
                    className="hidden"
                    onChange={(e) => setDocFiles(Array.from(e.target.files))}
                  />
                </label>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">
                Photos{" "}
                {isDone && (
                  <span className="text-green-500 normal-case">
                    (only editable)
                  </span>
                )}
              </label>
              <label
                className={`flex flex-col items-center justify-center w-full border-2 border-dashed rounded-xl py-4 cursor-pointer transition ${
                  isDone
                    ? "border-green-300 bg-green-50 hover:border-green-500"
                    : "border-slate-300 bg-slate-50 hover:border-purple-400"
                }`}
              >
                <span className="text-xl">🖼️</span>
                <span className="text-xs text-slate-500 mt-1">
                  {photoFiles.length > 0
                    ? `${photoFiles.length} photo(s)`
                    : "Choose photos"}
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setPhotoFiles(Array.from(e.target.files))}
                />
              </label>
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase">
              Remarks {isDone ? "" : "(overwrite)"}
            </label>
            <textarea
              rows={2}
              readOnly={isDone}
              placeholder="UTR / notes..."
              value={isDone ? record?.Remarks || "—" : form.remarks}
              onChange={(e) =>
                !isDone && setForm({ ...form, remarks: e.target.value })
              }
              className={`${isDone ? readonlyCls : inputCls} resize-none`}
            />
          </div>

          {toast && (
            <div
              className={`rounded-xl px-4 py-2.5 text-sm font-medium text-center ${
                toast.type === "error"
                  ? "bg-red-50 text-red-600 border border-red-200"
                  : "bg-green-50 text-green-600 border border-green-200"
              }`}
            >
              {toast.msg}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 flex gap-3 flex-shrink-0 border-t border-slate-100 bg-slate-50">
          <button
            onClick={onClose}
            className="flex-1 border border-slate-300 text-slate-600 rounded-xl py-2.5 text-sm font-bold hover:bg-white transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isLoading || (isDone && photoFiles.length === 0 && !editableTotal)}
            className={`flex-1 text-white rounded-xl py-2.5 text-sm font-bold transition disabled:opacity-50 ${
              isDone
                ? "bg-green-600 hover:bg-green-700"
                : "bg-purple-600 hover:bg-purple-700"
            }`}
          >
            {isLoading
              ? "Saving..."
              : isDone
              ? "Update Photo / Amount"
              : "Submit Payment"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── MAIN PAGE ───────────────────────────────────────────────
const ChannelPartnerPayment = () => {
  const { data, isLoading, isError, error, refetch } =
    useGetAllCPPaymentsQuery();
  const [search, setSearch] = useState("");
  const [selectedRecord, setSelectedRecord] = useState(null);

  const records = data?.data || [];

  const filtered = records.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.applicantName?.toLowerCase().includes(q) ||
      r.id?.toString().toLowerCase().includes(q) ||
      r.project?.toLowerCase().includes(q) ||
      r.unitCode?.toLowerCase().includes(q) ||
      r.Channel_Partner_Name?.toLowerCase().includes(q)
    );
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-500 text-sm">Loading CP payments...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="bg-white border border-red-200 rounded-2xl p-8 text-center max-w-sm shadow-sm">
          <p className="text-red-600 font-semibold mb-2">Data load nahi hua</p>
          <p className="text-slate-400 text-xs mb-4">
            {error?.message || "Error"}
          </p>
          <button
            onClick={refetch}
            className="bg-purple-700 text-white px-5 py-2 rounded-xl text-sm font-semibold"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {selectedRecord && (
        <UpdateModal
          record={selectedRecord}
          onClose={() => {
            setSelectedRecord(null);
            refetch();
          }}
        />
      )}

      <div className="max-w-[96%] mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Channel Partner Payment
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Total Amount edit → Comm % auto calculate → dono sheets me save
            </p>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="ID, name, project, CP, unit code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-300 w-full sm:w-72"
            />
            <button
              onClick={refetch}
              className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 shadow-sm hover:bg-slate-50"
            >
              🔄
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-center shadow-sm">
            <p className="text-xl font-bold text-slate-800">{records.length}</p>
            <p className="text-xs text-slate-400">Total Partial Records</p>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  {[
                    "#",
                    "ID",
                    "Applicant",
                    "Unit Code",
                    "CP Name",
                    "Basic Price (M)",
                    "Comm %",
                    "Total Amount",
                    "Paid (AI)",
                    "Remaining",
                    "Status",
                    "Action",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={12}
                      className="text-center py-16 text-slate-400"
                    >
                      <div className="text-3xl mb-2">📭</div>
                      Koi Partial record nahi mila
                    </td>
                  </tr>
                ) : (
                  filtered.map((item, idx) => {
                    const basic = parseAmt(item.basicPriceAfterDiscount);
                    const pct = parseAmt(item.Commission_Percent);
                    const total =
                      parseAmt(item.Total_Amount_to_be_Paid) ||
                      (pct > 0 ? (basic * pct) / 100 : 0);
                    const paid = parseAmt(item.Paid_Amount);
                    const bal = Math.max(0, total - paid);

                    return (
                      <tr
                        key={item.id || idx}
                        className="hover:bg-slate-50 transition"
                      >
                        <td className="px-4 py-3 text-slate-400 text-xs">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">
                          {item.id}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">
                          {item.applicantName}
                        </td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          {item.unitCode || "—"}
                        </td>
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                          {item.Channel_Partner_Name || "—"}
                        </td>
                        <td className="px-4 py-3 text-slate-700 font-medium whitespace-nowrap">
                          {formatAmt(basic)}
                        </td>
                        <td className="px-4 py-3 font-bold text-purple-600">
                          {pct ? `${pct}%` : "—"}
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-800 whitespace-nowrap">
                          {formatAmt(total)}
                        </td>
                        <td className="px-4 py-3 font-bold text-green-600 whitespace-nowrap">
                          {formatAmt(paid)}
                        </td>
                        <td className="px-4 py-3 font-bold text-amber-600 whitespace-nowrap">
                          {formatAmt(bal)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={item.Status} />
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => setSelectedRecord(item)}
                            className="bg-purple-700 hover:bg-purple-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
                          >
                            Pay / Update
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChannelPartnerPayment;