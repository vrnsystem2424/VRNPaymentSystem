

// import React, { useState, useEffect, useRef } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import {
//   addSocialBill,
//   fetchSocialAdvances,
//   fetchSocialBills,
//   fetchSocialSummary,
//   clearSocialMessage,
// } from "../../features/OfficeExpense/SocialMediaSlice";

// const SocialMedia = () => {
//   const dispatch = useDispatch();
//   const fileInputRef = useRef(null);

//   const { advances, bills, summary, loading, error, successMessage } =
//     useSelector((state) => state.socialMedia);

//   const [activeTab, setActiveTab] = useState("bill");
//   const [filterMonth, setFilterMonth] = useState("");
//   const [advanceFilterMonth, setAdvanceFilterMonth] = useState("");

//   const [billForm, setBillForm] = useState({
//     date: "",
//     invoiceNo: "",
//     amount: "",
//     description: "",
//     invoicePdf: null,
//   });

//   useEffect(() => {
//     dispatch(fetchSocialAdvances());
//     dispatch(fetchSocialBills());
//     dispatch(fetchSocialSummary());
//   }, [dispatch]);

//   useEffect(() => {
//     if (successMessage) {
//       const timer = setTimeout(() => dispatch(clearSocialMessage()), 3000);
//       return () => clearTimeout(timer);
//     }
//   }, [successMessage, dispatch]);

//   useEffect(() => {
//     if (successMessage) {
//       dispatch(fetchSocialAdvances());
//       dispatch(fetchSocialBills());
//       dispatch(fetchSocialSummary());
//     }
//   }, [successMessage, dispatch]);

//   const handleBillSubmit = (e) => {
//     e.preventDefault();

//     const formData = new FormData();
//     formData.append("date", billForm.date);
//     formData.append("invoiceNo", billForm.invoiceNo);
//     formData.append("amount", billForm.amount);
//     formData.append("description", billForm.description);
//     formData.append("invoicePdf", billForm.invoicePdf);

//     dispatch(addSocialBill(formData));

//     setBillForm({
//       date: "",
//       invoiceNo: "",
//       amount: "",
//       description: "",
//       invoicePdf: null,
//     });

//     if (fileInputRef.current) {
//       fileInputRef.current.value = "";
//     }
//   };

//   // 🎯 Check if form is valid (All mandatory fields + File present)
//   const isFormInvalid =
//     !billForm.date ||
//     !billForm.invoiceNo ||
//     !billForm.amount ||
//     !billForm.invoicePdf ||
//     loading;

//   // ---- Helpers ----
//   const getMonthKey = (val) => {
//     if (!val) return "";
//     if (/^\d{4}-\d{2}/.test(val)) return val.slice(0, 7);
    
//     if (val.includes('/')) {
//       const parts = val.split('/');
//       if (parts.length >= 3) {
//         const year = parts[2].split(' ')[0];
//         const month = parts[1].padStart(2, '0');
//         return `${year}-${month}`;
//       }
//     }

//     const d = new Date(val);
//     if (!isNaN(d)) {
//       const y = d.getFullYear();
//       const m = String(d.getMonth() + 1).padStart(2, "0");
//       return `${y}-${m}`;
//     }
//     return val;
//   };

//   const filteredAdvances = advanceFilterMonth
//     ? advances.filter((a) => getMonthKey(a.date) === advanceFilterMonth || getMonthKey(a.timestamp) === advanceFilterMonth)
//     : advances;

//   const filteredBills = filterMonth
//     ? bills.filter((b) => getMonthKey(b.date) === filterMonth)
//     : bills;

//   const filteredAdvForLedger = filterMonth
//     ? advances.filter((a) => getMonthKey(a.date) === filterMonth || getMonthKey(a.timestamp) === filterMonth)
//     : advances;

//   const displayAdvanceTotal = filterMonth
//     ? filteredAdvForLedger.reduce((s, a) => s + (Number(a.amount) || 0), 0)
//     : Number(summary?.totalAdvance) || advances.reduce((s, a) => s + (Number(a.amount) || 0), 0);

//   const displayBillTotal = filterMonth
//     ? filteredBills.reduce((s, b) => s + (Number(b.amount) || 0), 0)
//     : Number(summary?.totalBills) || bills.reduce((s, b) => s + (Number(b.amount) || 0), 0);

//   const displayRemaining = displayAdvanceTotal - displayBillTotal;

//   const advanceGivenTotal = filteredAdvances.reduce(
//     (s, a) => s + (Number(a.amount) || 0),
//     0
//   );

//   const months = [
//     "2025-01", "2025-02", "2025-03", "2025-04",
//     "2025-05", "2025-06", "2025-07", "2025-08",
//     "2025-09", "2025-10", "2025-11", "2025-12",
//     "2026-01", "2026-02", "2026-03", "2026-04",
//   ];

//   const styles = {
//     container: {
//       padding: "24px",
//       fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
//       backgroundColor: "#f0f2f5",
//       minHeight: "100vh",
//     },
//     header: {
//       fontSize: "26px",
//       fontWeight: "700",
//       color: "#1a1a2e",
//       marginBottom: "24px",
//     },
//     summaryRow: {
//       display: "grid",
//       gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
//       gap: "16px",
//       marginBottom: "28px",
//     },
//     card: (color) => ({
//       background: `linear-gradient(135deg, ${color}, ${color}dd)`,
//       borderRadius: "12px",
//       padding: "20px 24px",
//       color: "#fff",
//       boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
//     }),
//     cardLabel: {
//       fontSize: "12px",
//       opacity: 0.9,
//       marginBottom: "6px",
//       textTransform: "uppercase",
//       letterSpacing: "0.5px",
//     },
//     cardValue: { fontSize: "26px", fontWeight: "700" },
//     tabBar: {
//       display: "flex",
//       gap: "0",
//       marginBottom: "24px",
//       borderBottom: "2px solid #e0e0e0",
//       overflowX: "auto",
//     },
//     tab: (isActive) => ({
//       padding: "12px 24px",
//       cursor: "pointer",
//       fontWeight: isActive ? "700" : "500",
//       color: isActive ? "#4361ee" : "#666",
//       borderBottom: isActive ? "3px solid #4361ee" : "3px solid transparent",
//       transition: "all 0.2s",
//       fontSize: "14px",
//       whiteSpace: "nowrap",
//     }),
//     formCard: {
//       background: "#fff",
//       borderRadius: "12px",
//       padding: "28px",
//       boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
//       marginBottom: "24px",
//     },
//     formTitle: {
//       fontSize: "18px",
//       fontWeight: "600",
//       color: "#333",
//       marginBottom: "20px",
//     },
//     formGrid: {
//       display: "grid",
//       gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
//       gap: "16px",
//     },
//     label: {
//       display: "block",
//       fontSize: "13px",
//       fontWeight: "600",
//       color: "#555",
//       marginBottom: "6px",
//     },
//     input: {
//       width: "100%",
//       padding: "10px 14px",
//       border: "1.5px solid #ddd",
//       borderRadius: "8px",
//       fontSize: "14px",
//       outline: "none",
//       boxSizing: "border-box",
//     },
//     select: {
//       padding: "10px 14px",
//       border: "1.5px solid #ddd",
//       borderRadius: "8px",
//       fontSize: "14px",
//       outline: "none",
//       boxSizing: "border-box",
//       background: "#fff",
//     },
//     btn: (bg, isDisabled) => ({
//       padding: "12px 32px",
//       background: isDisabled ? "#a0a0a0" : bg || "#4361ee", // 🎯 Disabled होने पर Grey कलर
//       color: "#fff",
//       border: "none",
//       borderRadius: "8px",
//       fontSize: "15px",
//       fontWeight: "600",
//       cursor: isDisabled ? "not-allowed" : "pointer",
//       marginTop: "16px",
//       opacity: isDisabled ? 0.6 : 1,
//       transition: "all 0.2s ease-in-out",
//     }),
//     table: {
//       width: "100%",
//       borderCollapse: "collapse",
//       fontSize: "13px",
//     },
//     th: {
//       background: "#4361ee",
//       color: "#fff",
//       padding: "12px 10px",
//       textAlign: "left",
//       fontWeight: "600",
//       fontSize: "12px",
//     },
//     td: {
//       padding: "10px",
//       borderBottom: "1px solid #eee",
//       color: "#333",
//     },
//     badge: (type) => ({
//       display: "inline-block",
//       padding: "4px 12px",
//       borderRadius: "20px",
//       fontSize: "11px",
//       fontWeight: "700",
//       background: type === "advance" ? "#d1ecf1" : "#fff3cd",
//       color: type === "advance" ? "#0c5460" : "#856404",
//     }),
//     alert: (type) => ({
//       padding: "12px 20px",
//       borderRadius: "8px",
//       marginBottom: "16px",
//       fontWeight: "500",
//       fontSize: "14px",
//       background: type === "success" ? "#d4edda" : "#f8d7da",
//       color: type === "success" ? "#155724" : "#721c24",
//       border: `1px solid ${type === "success" ? "#c3e6cb" : "#f5c6cb"}`,
//     }),
//     filterRow: {
//       display: "flex",
//       alignItems: "center",
//       gap: "12px",
//       marginBottom: "16px",
//       flexWrap: "wrap",
//     },
//     fileInput: {
//       padding: "8px",
//       border: "1.5px dashed #ccc",
//       borderRadius: "8px",
//       width: "100%",
//       boxSizing: "border-box",
//       cursor: "pointer",
//     },
//     statBox: {
//       display: "grid",
//       gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
//       gap: "12px",
//       marginBottom: "20px",
//     },
//     statItem: (bg) => ({
//       background: bg,
//       borderRadius: "10px",
//       padding: "16px",
//       textAlign: "center",
//     }),
//     statNumber: {
//       fontSize: "22px",
//       fontWeight: "700",
//       color: "#1a1a2e",
//     },
//     statLabel: {
//       fontSize: "11px",
//       color: "#666",
//       marginTop: "4px",
//       textTransform: "uppercase",
//     },
//   };

//   return (
//     <div style={styles.container}>
//       <div style={styles.header}>📱 Social Media Expense Tracker</div>

//       {successMessage && (
//         <div style={styles.alert("success")}>✅ {successMessage}</div>
//       )}
//       {error && (
//         <div style={styles.alert("error")}>
//           ❌ {typeof error === "string" ? error : error?.message || "Error"}
//         </div>
//       )}

//       {/* ===== TOP SUMMARY ===== */}
//       <div style={styles.summaryRow}>
//         <div style={styles.card("#2ecc71")}>
//           <div style={styles.cardLabel}>Total Advance</div>
//           <div style={styles.cardValue}>
//             ₹{displayAdvanceTotal.toLocaleString()}
//           </div>
//         </div>
//         <div style={styles.card("#e74c3c")}>
//           <div style={styles.cardLabel}>Total Bills Deducted</div>
//           <div style={styles.cardValue}>
//             ₹{displayBillTotal.toLocaleString()}
//           </div>
//         </div>
//         <div
//           style={styles.card(displayRemaining >= 0 ? "#4361ee" : "#e67e22")}
//         >
//           <div style={styles.cardLabel}>Remaining Balance</div>
//           <div style={styles.cardValue}>
//             ₹{displayRemaining.toLocaleString()}
//           </div>
//         </div>
//       </div>

//       {/* ===== TABS ===== */}
//       <div style={styles.tabBar}>
//         <div
//           style={styles.tab(activeTab === "bill")}
//           onClick={() => setActiveTab("bill")}
//         >
//           🧾 Bill Entry
//         </div>
//         <div
//           style={styles.tab(activeTab === "advanceHistory")}
//           onClick={() => setActiveTab("advanceHistory")}
//         >
//           💰 Advance History
//         </div>
//         <div
//           style={styles.tab(activeTab === "history")}
//           onClick={() => setActiveTab("history")}
//         >
//           📋 All Transactions
//         </div>
//       </div>

//       {/* ===== TAB 1: BILL ENTRY ===== */}
//       {activeTab === "bill" && (
//         <div style={styles.formCard}>
//           <div style={styles.formTitle}>Add Daily Social Media Bill</div>
//           <form onSubmit={handleBillSubmit}>
//             <div style={styles.formGrid}>
//               <div>
//                 <label style={styles.label}>
//                   Date <span style={{ color: "red" }}>*</span>
//                 </label>
//                 <input
//                   style={styles.input}
//                   type="date"
//                   value={billForm.date}
//                   onChange={(e) =>
//                     setBillForm({ ...billForm, date: e.target.value })
//                   }
//                   required
//                 />
//               </div>
//               <div>
//                 <label style={styles.label}>
//                   Invoice No. <span style={{ color: "red" }}>*</span>
//                 </label>
//                 <input
//                   style={styles.input}
//                   type="text"
//                   placeholder="e.g. INV-2025-001"
//                   value={billForm.invoiceNo}
//                   onChange={(e) =>
//                     setBillForm({ ...billForm, invoiceNo: e.target.value })
//                   }
//                   required
//                 />
//               </div>
//               <div>
//                 <label style={styles.label}>
//                   Amount Deducted (₹) <span style={{ color: "red" }}>*</span>
//                 </label>
//                 <input
//                   style={styles.input}
//                   type="number"
//                   placeholder="e.g. 500"
//                   value={billForm.amount}
//                   onChange={(e) =>
//                     setBillForm({ ...billForm, amount: e.target.value })
//                   }
//                   required
//                 />
//               </div>
//               <div>
//                 <label style={styles.label}>Description</label>
//                 <input
//                   style={styles.input}
//                   type="text"
//                   placeholder="e.g. Facebook Ad Campaign"
//                   value={billForm.description}
//                   onChange={(e) =>
//                     setBillForm({ ...billForm, description: e.target.value })
//                   }
//                 />
//               </div>
//               <div style={{ gridColumn: "1 / -1" }}>
//                 <label style={styles.label}>
//                   Invoice File Upload (PDF or Image) <span style={{ color: "red" }}>*</span>
//                 </label>
//                 <input
//                   ref={fileInputRef}
//                   style={styles.fileInput}
//                   type="file"
//                   accept="application/pdf, image/*"
//                   onChange={(e) =>
//                     setBillForm({
//                       ...billForm,
//                       invoicePdf: e.target.files[0] || null,
//                     })
//                   }
//                 />
//                 {billForm.invoicePdf && (
//                   <small
//                     style={{
//                       color: "#2ecc71",
//                       marginTop: "4px",
//                       display: "block",
//                     }}
//                   >
//                     ✅ Selected: {billForm.invoicePdf.name}
//                   </small>
//                 )}
//               </div>
//             </div>

//             {/* 🎯 Submit Button - Disabled if form is invalid or file missing */}
//             <button
//               type="submit"
//               style={styles.btn("#e74c3c", isFormInvalid)}
//               disabled={isFormInvalid}
//             >
//               {loading ? "Submitting..." : "🧾 Add Bill & Deduct"}
//             </button>
//           </form>

//           {/* Recent Bills list */}
//           <div style={{ marginTop: "32px" }}>
//             <div style={styles.formTitle}>Recent Bills</div>
//             <div style={{ overflowX: "auto" }}>
//               <table style={styles.table}>
//                 <thead>
//                   <tr>
//                     <th style={styles.th}>#</th>
//                     <th style={styles.th}>UID</th>
//                     <th style={styles.th}>Date</th>
//                     <th style={styles.th}>Invoice No.</th>
//                     <th style={styles.th}>Amount (₹)</th>
//                     <th style={styles.th}>Description</th>
//                     <th style={styles.th}>File</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {bills.length === 0 ? (
//                     <tr>
//                       <td
//                         colSpan="7"
//                         style={{
//                           ...styles.td,
//                           textAlign: "center",
//                           color: "#999",
//                           padding: "24px",
//                         }}
//                       >
//                         No bills yet.
//                       </td>
//                     </tr>
//                   ) : (
//                     [...bills].reverse().map((b, idx) => (
//                       <tr
//                         key={b.uid || idx}
//                         style={{
//                           background: idx % 2 === 0 ? "#fafafa" : "#fff",
//                         }}
//                       >
//                         <td style={styles.td}>{bills.length - idx}</td>
//                         <td
//                           style={{
//                             ...styles.td,
//                             fontFamily: "monospace",
//                             fontSize: "12px",
//                           }}
//                         >
//                           {b.uid}
//                         </td>
//                         <td style={{ ...styles.td, fontWeight: "600" }}>
//                           {b.date}
//                         </td>
//                         <td style={styles.td}>{b.invoiceNo || "—"}</td>
//                         <td
//                           style={{
//                             ...styles.td,
//                             fontWeight: "700",
//                             color: "#e74c3c",
//                           }}
//                         >
//                           -₹{Number(b.amount || 0).toLocaleString()}
//                         </td>
//                         <td style={styles.td}>{b.description || "—"}</td>
//                         <td style={styles.td}>
//                           {b.pdfLink ? (
//                             <a
//                               href={b.pdfLink}
//                               target="_blank"
//                               rel="noreferrer"
//                               style={{
//                                 color: "#4361ee",
//                                 textDecoration: "underline",
//                               }}
//                             >
//                               📄 View File
//                             </a>
//                           ) : (
//                             "—"
//                           )}
//                         </td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* ===== TAB 2: ADVANCE HISTORY ===== */}
//       {activeTab === "advanceHistory" && (
//         <div style={styles.formCard}>
//           <div style={styles.formTitle}>
//             💰 Advance History — Paid Advances
//           </div>

//           <div style={styles.statBox}>
//             <div style={styles.statItem("#e8f5e9")}>
//               <div style={styles.statNumber}>{filteredAdvances.length}</div>
//               <div style={styles.statLabel}>Total Entries</div>
//             </div>
//             <div style={styles.statItem("#e3f2fd")}>
//               <div style={styles.statNumber}>
//                 ₹{advanceGivenTotal.toLocaleString()}
//               </div>
//               <div style={styles.statLabel}>Total Given</div>
//             </div>
//           </div>

//           <div style={styles.filterRow}>
//             <label style={{ fontWeight: "600", color: "#555" }}>
//               Filter by Month:
//             </label>
//             <select
//               style={{ ...styles.select, width: "180px" }}
//               value={advanceFilterMonth}
//               onChange={(e) => setAdvanceFilterMonth(e.target.value)}
//             >
//               <option value="">All Months</option>
//               {months.map((m) => (
//                 <option key={m} value={m}>
//                   {m}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div style={{ overflowX: "auto" }}>
//             <table style={styles.table}>
//               <thead>
//                 <tr>
//                   <th style={styles.th}>#</th>
//                   <th style={styles.th}>Timestamp</th>
//                   <th style={styles.th}>Vendor Name</th>
//                   <th style={styles.th}>Project Name</th>
//                   <th style={styles.th}>Amount Paid (₹)</th>
//                   <th style={styles.th}>Bank / Mode</th>
//                   <th style={styles.th}>Payment Details</th>
//                   <th style={styles.th}>Payment Date</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredAdvances.length === 0 ? (
//                   <tr>
//                     <td
//                       colSpan="8"
//                       style={{
//                         ...styles.td,
//                         textAlign: "center",
//                         color: "#999",
//                         padding: "30px",
//                       }}
//                     >
//                       No advance records found.
//                     </td>
//                   </tr>
//                 ) : (
//                   filteredAdvances.map((adv, idx) => (
//                     <tr
//                       key={idx}
//                       style={{
//                         background: idx % 2 === 0 ? "#fafafa" : "#fff",
//                       }}
//                     >
//                       <td style={styles.td}>{idx + 1}</td>
//                       <td style={{ ...styles.td, fontSize: "12px", color: "#666" }}>
//                         {adv.timestamp || "—"}
//                       </td>
//                       <td style={{ ...styles.td, fontWeight: "600" }}>
//                         {adv.vendorName || "—"}
//                       </td>
//                       <td style={styles.td}>{adv.projectName || "—"}</td>
//                       <td
//                         style={{
//                           ...styles.td,
//                           fontWeight: "700",
//                           color: "#2ecc71",
//                         }}
//                       >
//                         +₹{Number(adv.amount || 0).toLocaleString()}
//                       </td>
//                       <td style={styles.td}>
//                         {adv.bankDetails ? `${adv.bankDetails} (${adv.paymentMode})` : adv.paymentMode || "—"}
//                       </td>
//                       <td style={{ ...styles.td, fontSize: "12px", color: "#666" }}>
//                         {adv.paymentDetails || "—"}
//                       </td>
//                       <td style={{ ...styles.td, fontWeight: "600" }}>
//                         {adv.date || "—"}
//                       </td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       )}

//       {/* ===== TAB 3: ALL TRANSACTIONS (Ledger) ===== */}
//       {activeTab === "history" && (
//         <div style={styles.formCard}>
//           <div style={styles.formTitle}>
//             📋 All Transactions — Advance + Bills Ledger
//           </div>

//           <div style={styles.filterRow}>
//             <label style={{ fontWeight: "600", color: "#555" }}>
//               Filter by Month:
//             </label>
//             <select
//               style={{ ...styles.select, width: "180px" }}
//               value={filterMonth}
//               onChange={(e) => setFilterMonth(e.target.value)}
//             >
//               <option value="">All Months</option>
//               {months.map((m) => (
//                 <option key={m} value={m}>
//                   {m}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div style={{ overflowX: "auto" }}>
//             <table style={styles.table}>
//               <thead>
//                 <tr>
//                   <th style={styles.th}>#</th>
//                   <th style={styles.th}>Date</th>
//                   <th style={styles.th}>Type</th>
//                   <th style={styles.th}>Vendor / Description</th>
//                   <th style={styles.th}>Invoice No.</th>
//                   <th style={styles.th}>Amount (₹)</th>
//                   <th style={styles.th}>Running Balance (₹)</th>
//                   <th style={styles.th}>File</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {(() => {
//                   const allTx = [
//                     ...filteredAdvForLedger.map((a) => ({
//                       ...a,
//                       type: "advance",
//                       txDate: a.date || a.timestamp || "",
//                       label: a.vendorName ? `${a.vendorName} (${a.projectName || 'Advance'})` : "Advance",
//                       invoiceNo: "—",
//                       pdfLink: "",
//                     })),
//                     ...filteredBills.map((b) => ({
//                       ...b,
//                       type: "bill",
//                       txDate: b.date || "",
//                       label: b.description || "Bill",
//                       invoiceNo: b.invoiceNo || "—",
//                       pdfLink: b.pdfLink || "",
//                     })),
//                   ].sort(
//                     (a, b) => new Date(a.txDate) - new Date(b.txDate)
//                   );

//                   let running = 0;

//                   if (allTx.length === 0) {
//                     return (
//                       <tr>
//                         <td
//                           colSpan="8"
//                           style={{
//                             ...styles.td,
//                             textAlign: "center",
//                             color: "#999",
//                             padding: "30px",
//                           }}
//                         >
//                           No transactions found.
//                         </td>
//                       </tr>
//                     );
//                   }

//                   return allTx.map((tx, idx) => {
//                     if (tx.type === "advance") {
//                       running += Number(tx.amount) || 0;
//                     } else {
//                       running -= Number(tx.amount) || 0;
//                     }

//                     return (
//                       <tr
//                         key={`${tx.type}-${idx}`}
//                         style={{
//                           background: idx % 2 === 0 ? "#fafafa" : "#fff",
//                         }}
//                       >
//                         <td style={styles.td}>{idx + 1}</td>
//                         <td style={{ ...styles.td, fontWeight: "600" }}>
//                           {tx.txDate}
//                         </td>
//                         <td style={styles.td}>
//                           <span style={styles.badge(tx.type)}>
//                             {tx.type === "advance" ? "💰 Advance" : "🧾 Bill"}
//                           </span>
//                         </td>
//                         <td style={styles.td}>{tx.label}</td>
//                         <td style={styles.td}>{tx.invoiceNo}</td>
//                         <td
//                           style={{
//                             ...styles.td,
//                             fontWeight: "700",
//                             color:
//                               tx.type === "advance" ? "#2ecc71" : "#e74c3c",
//                           }}
//                         >
//                           {tx.type === "advance" ? "+" : "-"}₹
//                           {Number(tx.amount || 0).toLocaleString()}
//                         </td>
//                         <td
//                           style={{
//                             ...styles.td,
//                             fontWeight: "700",
//                             color: running >= 0 ? "#4361ee" : "#e74c3c",
//                           }}
//                         >
//                           ₹{running.toLocaleString()}
//                         </td>
//                         <td style={styles.td}>
//                           {tx.pdfLink ? (
//                             <a
//                               href={tx.pdfLink}
//                               target="_blank"
//                               rel="noreferrer"
//                               style={{
//                                 color: "#4361ee",
//                                 textDecoration: "underline",
//                               }}
//                             >
//                               📄 View File
//                             </a>
//                           ) : (
//                             "—"
//                           )}
//                         </td>
//                       </tr>
//                     );
//                   });
//                 })()}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default SocialMedia;







import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PDFDocument } from "pdf-lib"; // ✅ PDF Compression ke liye
import {
  addSocialBill,
  fetchSocialAdvances,
  fetchSocialBills,
  fetchSocialSummary,
  clearSocialMessage,
} from "../../features/OfficeExpense/SocialMediaSlice";

// ============================================
// 🛠️ Automatic File Compression Helper Functions
// ============================================
// 1. Image Compressor
const compressImage = async (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;
        const maxDimension = 1200;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(
                new File([blob], file.name.replace(/\.[^/.]+$/, ".jpg"), {
                  type: "image/jpeg",
                })
              );
            } else {
              resolve(file);
            }
          },
          "image/jpeg",
          0.7
        );
      };
      img.onerror = () => resolve(file);
    };
    reader.onerror = () => resolve(file);
  });
};

// 2. PDF Compressor
const compressPdf = async (file) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    const compressedBytes = await pdfDoc.save({ useObjectStreams: true });
    return new File([compressedBytes], file.name, {
      type: "application/pdf",
    });
  } catch (err) {
    console.warn("⚠️ PDF compression skipped:", err);
    return file;
  }
};

// 3. Main File Compressor (Handles both PDF & Image)
const compressFile = async (file) => {
  if (!file) return null;
  if (file.type.startsWith("image/")) {
    return await compressImage(file);
  }
  if (file.type === "application/pdf") {
    return await compressPdf(file);
  }
  return file;
};

const SocialMedia = () => {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);

  const { advances, bills, summary, loading, error, successMessage } =
    useSelector((state) => state.socialMedia);

  const [activeTab, setActiveTab] = useState("bill");
  const [filterMonth, setFilterMonth] = useState("");
  const [advanceFilterMonth, setAdvanceFilterMonth] = useState("");
  const [isCompressing, setIsCompressing] = useState(false); // 🎯 Compression state

  const [billForm, setBillForm] = useState({
    date: "",
    invoiceNo: "",
    amount: "",
    description: "",
    invoicePdf: null,
  });

  useEffect(() => {
    dispatch(fetchSocialAdvances());
    dispatch(fetchSocialBills());
    dispatch(fetchSocialSummary());
  }, [dispatch]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => dispatch(clearSocialMessage()), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, dispatch]);

  useEffect(() => {
    if (successMessage) {
      dispatch(fetchSocialAdvances());
      dispatch(fetchSocialBills());
      dispatch(fetchSocialSummary());
    }
  }, [successMessage, dispatch]);

  // ✅ Async Handle Submit with Automatic Compression
  const handleBillSubmit = async (e) => {
    e.preventDefault();

    try {
      setIsCompressing(true);

      // File ko compress karein
      let finalFile = billForm.invoicePdf;
      if (finalFile) {
        finalFile = await compressFile(finalFile);
      }

      const formData = new FormData();
      formData.append("date", billForm.date);
      formData.append("invoiceNo", billForm.invoiceNo);
      formData.append("amount", billForm.amount);
      formData.append("description", billForm.description);
      formData.append("invoicePdf", finalFile);

      await dispatch(addSocialBill(formData)).unwrap();

      setBillForm({
        date: "",
        invoiceNo: "",
        amount: "",
        description: "",
        invoicePdf: null,
      });

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      console.error("Submission failed:", err);
    } finally {
      setIsCompressing(false);
    }
  };

  // 🎯 Check if form is valid (All mandatory fields + File present)
  const isFormInvalid =
    !billForm.date ||
    !billForm.invoiceNo ||
    !billForm.amount ||
    !billForm.invoicePdf ||
    loading ||
    isCompressing;

  // ---- Helpers ----
  const getMonthKey = (val) => {
    if (!val) return "";
    if (/^\d{4}-\d{2}/.test(val)) return val.slice(0, 7);
    if (val.includes("/")) {
      const parts = val.split("/");
      if (parts.length >= 3) {
        const year = parts[2].split(" ")[0];
        const month = parts[1].padStart(2, "0");
        return `${year}-${month}`;
      }
    }

    const d = new Date(val);
    if (!isNaN(d)) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      return `${y}-${m}`;
    }
    return val;
  };

  const filteredAdvances = advanceFilterMonth
    ? advances.filter(
        (a) =>
          getMonthKey(a.date) === advanceFilterMonth ||
          getMonthKey(a.timestamp) === advanceFilterMonth
      )
    : advances;

  const filteredBills = filterMonth
    ? bills.filter((b) => getMonthKey(b.date) === filterMonth)
    : bills;

  const filteredAdvForLedger = filterMonth
    ? advances.filter(
        (a) =>
          getMonthKey(a.date) === filterMonth ||
          getMonthKey(a.timestamp) === filterMonth
      )
    : advances;

  const displayAdvanceTotal = filterMonth
    ? filteredAdvForLedger.reduce((s, a) => s + (Number(a.amount) || 0), 0)
    : Number(summary?.totalAdvance) ||
      advances.reduce((s, a) => s + (Number(a.amount) || 0), 0);

  const displayBillTotal = filterMonth
    ? filteredBills.reduce((s, b) => s + (Number(b.amount) || 0), 0)
    : Number(summary?.totalBills) ||
      bills.reduce((s, b) => s + (Number(b.amount) || 0), 0);

  const displayRemaining = displayAdvanceTotal - displayBillTotal;

  const advanceGivenTotal = filteredAdvances.reduce(
    (s, a) => s + (Number(a.amount) || 0),
    0
  );

  const months = [
    "2025-01", "2025-02", "2025-03", "2025-04",
    "2025-05", "2025-06", "2025-07", "2025-08",
    "2025-09", "2025-10", "2025-11", "2025-12",
    "2026-01", "2026-02", "2026-03", "2026-04",
  ];

  const styles = {
    container: {
      padding: "24px",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      backgroundColor: "#f0f2f5",
      minHeight: "100vh",
    },
    header: {
      fontSize: "26px",
      fontWeight: "700",
      color: "#1a1a2e",
      marginBottom: "24px",
    },
    summaryRow: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "16px",
      marginBottom: "28px",
    },
    card: (color) => ({
      background: `linear-gradient(135deg, ${color}, ${color}dd)`,
      borderRadius: "12px",
      padding: "20px 24px",
      color: "#fff",
      boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
    }),
    cardLabel: {
      fontSize: "12px",
      opacity: 0.9,
      marginBottom: "6px",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },
    cardValue: { fontSize: "26px", fontWeight: "700" },
    tabBar: {
      display: "flex",
      gap: "0",
      marginBottom: "24px",
      borderBottom: "2px solid #e0e0e0",
      overflowX: "auto",
    },
    tab: (isActive) => ({
      padding: "12px 24px",
      cursor: "pointer",
      fontWeight: isActive ? "700" : "500",
      color: isActive ? "#4361ee" : "#666",
      borderBottom: isActive ? "3px solid #4361ee" : "3px solid transparent",
      transition: "all 0.2s",
      fontSize: "14px",
      whiteSpace: "nowrap",
    }),
    formCard: {
      background: "#fff",
      borderRadius: "12px",
      padding: "28px",
      boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
      marginBottom: "24px",
    },
    formTitle: {
      fontSize: "18px",
      fontWeight: "600",
      color: "#333",
      marginBottom: "20px",
    },
    formGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: "16px",
    },
    label: {
      display: "block",
      fontSize: "13px",
      fontWeight: "600",
      color: "#555",
      marginBottom: "6px",
    },
    input: {
      width: "100%",
      padding: "10px 14px",
      border: "1.5px solid #ddd",
      borderRadius: "8px",
      fontSize: "14px",
      outline: "none",
      boxSizing: "border-box",
    },
    select: {
      padding: "10px 14px",
      border: "1.5px solid #ddd",
      borderRadius: "8px",
      fontSize: "14px",
      outline: "none",
      boxSizing: "border-box",
      background: "#fff",
    },
    btn: (bg, isDisabled) => ({
      padding: "12px 32px",
      background: isDisabled ? "#a0a0a0" : bg || "#4361ee",
      color: "#fff",
      border: "none",
      borderRadius: "8px",
      fontSize: "15px",
      fontWeight: "600",
      cursor: isDisabled ? "not-allowed" : "pointer",
      marginTop: "16px",
      opacity: isDisabled ? 0.6 : 1,
      transition: "all 0.2s ease-in-out",
    }),
    table: {
      width: "100%",
      borderCollapse: "collapse",
      fontSize: "13px",
    },
    th: {
      background: "#4361ee",
      color: "#fff",
      padding: "12px 10px",
      textAlign: "left",
      fontWeight: "600",
      fontSize: "12px",
    },
    td: {
      padding: "10px",
      borderBottom: "1px solid #eee",
      color: "#333",
    },
    badge: (type) => ({
      display: "inline-block",
      padding: "4px 12px",
      borderRadius: "20px",
      fontSize: "11px",
      fontWeight: "700",
      background: type === "advance" ? "#d1ecf1" : "#fff3cd",
      color: type === "advance" ? "#0c5460" : "#856404",
    }),
    alert: (type) => ({
      padding: "12px 20px",
      borderRadius: "8px",
      marginBottom: "16px",
      fontWeight: "500",
      fontSize: "14px",
      background: type === "success" ? "#d4edda" : "#f8d7da",
      color: type === "success" ? "#155724" : "#721c24",
      border: `1px solid ${type === "success" ? "#c3e6cb" : "#f5c6cb"}`,
    }),
    filterRow: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      marginBottom: "16px",
      flexWrap: "wrap",
    },
    fileInput: {
      padding: "8px",
      border: "1.5px dashed #ccc",
      borderRadius: "8px",
      width: "100%",
      boxSizing: "border-box",
      cursor: "pointer",
    },
    statBox: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
      gap: "12px",
      marginBottom: "20px",
    },
    statItem: (bg) => ({
      background: bg,
      borderRadius: "10px",
      padding: "16px",
      textAlign: "center",
    }),
    statNumber: {
      fontSize: "22px",
      fontWeight: "700",
      color: "#1a1a2e",
    },
    statLabel: {
      fontSize: "11px",
      color: "#666",
      marginTop: "4px",
      textTransform: "uppercase",
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>📱 Social Media Expense Tracker</div>

      {successMessage && (
        <div style={styles.alert("success")}>✅ {successMessage}</div>
      )}
      {error && (
        <div style={styles.alert("error")}>
          ❌ {typeof error === "string" ? error : error?.message || "Error"}
        </div>
      )}

      {/* ===== TOP SUMMARY ===== */}
      <div style={styles.summaryRow}>
        <div style={styles.card("#2ecc71")}>
          <div style={styles.cardLabel}>Total Advance</div>
          <div style={styles.cardValue}>
            ₹{displayAdvanceTotal.toLocaleString()}
          </div>
        </div>
        <div style={styles.card("#e74c3c")}>
          <div style={styles.cardLabel}>Total Bills Deducted</div>
          <div style={styles.cardValue}>
            ₹{displayBillTotal.toLocaleString()}
          </div>
        </div>
        <div
          style={styles.card(displayRemaining >= 0 ? "#4361ee" : "#e67e22")}
        >
          <div style={styles.cardLabel}>Remaining Balance</div>
          <div style={styles.cardValue}>
            ₹{displayRemaining.toLocaleString()}
          </div>
        </div>
      </div>

      {/* ===== TABS ===== */}
      <div style={styles.tabBar}>
        <div
          style={styles.tab(activeTab === "bill")}
          onClick={() => setActiveTab("bill")}
        >
          🧾 Bill Entry
        </div>
        <div
          style={styles.tab(activeTab === "advanceHistory")}
          onClick={() => setActiveTab("advanceHistory")}
        >
          💰 Advance History
        </div>
        <div
          style={styles.tab(activeTab === "history")}
          onClick={() => setActiveTab("history")}
        >
          📋 All Transactions
        </div>
      </div>

      {/* ===== TAB 1: BILL ENTRY ===== */}
      {activeTab === "bill" && (
        <div style={styles.formCard}>
          <div style={styles.formTitle}>Add Daily Social Media Bill</div>
          <form onSubmit={handleBillSubmit}>
            <div style={styles.formGrid}>
              <div>
                <label style={styles.label}>
                  Date <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  style={styles.input}
                  type="date"
                  value={billForm.date}
                  onChange={(e) =>
                    setBillForm({ ...billForm, date: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label style={styles.label}>
                  Invoice No. <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  style={styles.input}
                  type="text"
                  placeholder="e.g. INV-2025-001"
                  value={billForm.invoiceNo}
                  onChange={(e) =>
                    setBillForm({ ...billForm, invoiceNo: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label style={styles.label}>
                  Amount Deducted (₹) <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  style={styles.input}
                  type="number"
                  placeholder="e.g. 500"
                  value={billForm.amount}
                  onChange={(e) =>
                    setBillForm({ ...billForm, amount: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label style={styles.label}>Description</label>
                <input
                  style={styles.input}
                  type="text"
                  placeholder="e.g. Facebook Ad Campaign"
                  value={billForm.description}
                  onChange={(e) =>
                    setBillForm({ ...billForm, description: e.target.value })
                  }
                />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={styles.label}>
                  Invoice File Upload (PDF or Image){" "}
                  <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  ref={fileInputRef}
                  style={styles.fileInput}
                  type="file"
                  accept="application/pdf, image/*"
                  onChange={(e) =>
                    setBillForm({
                      ...billForm,
                      invoicePdf: e.target.files[0] || null,
                    })
                  }
                />
                {billForm.invoicePdf && (
                  <small
                    style={{
                      color: "#2ecc71",
                      marginTop: "4px",
                      display: "block",
                    }}
                  >
                    ✅ Selected: {billForm.invoicePdf.name} (
                    {(billForm.invoicePdf.size / 1024).toFixed(1)} KB)
                  </small>
                )}
              </div>
            </div>

            {/* 🎯 Submit Button */}
            <button
              type="submit"
              style={styles.btn("#e74c3c", isFormInvalid)}
              disabled={isFormInvalid}
            >
              {isCompressing
                ? "⚡ Compressing & Uploading..."
                : loading
                ? "Submitting..."
                : "🧾 Add Bill & Deduct"}
            </button>
          </form>

          {/* Recent Bills list */}
          <div style={{ marginTop: "32px" }}>
            <div style={styles.formTitle}>Recent Bills</div>
            <div style={{ overflowX: "auto" }}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>#</th>
                    <th style={styles.th}>UID</th>
                    <th style={styles.th}>Date</th>
                    <th style={styles.th}>Invoice No.</th>
                    <th style={styles.th}>Amount (₹)</th>
                    <th style={styles.th}>Description</th>
                    <th style={styles.th}>File</th>
                  </tr>
                </thead>
                <tbody>
                  {bills.length === 0 ? (
                    <tr>
                      <td
                        colSpan="7"
                        style={{
                          ...styles.td,
                          textAlign: "center",
                          color: "#999",
                          padding: "24px",
                        }}
                      >
                        No bills yet.
                      </td>
                    </tr>
                  ) : (
                    [...bills].reverse().map((b, idx) => (
                      <tr
                        key={b.uid || idx}
                        style={{
                          background: idx % 2 === 0 ? "#fafafa" : "#fff",
                        }}
                      >
                        <td style={styles.td}>{bills.length - idx}</td>
                        <td
                          style={{
                            ...styles.td,
                            fontFamily: "monospace",
                            fontSize: "12px",
                          }}
                        >
                          {b.uid}
                        </td>
                        <td style={{ ...styles.td, fontWeight: "600" }}>
                          {b.date}
                        </td>
                        <td style={styles.td}>{b.invoiceNo || "—"}</td>
                        <td
                          style={{
                            ...styles.td,
                            fontWeight: "700",
                            color: "#e74c3c",
                          }}
                        >
                          -₹{Number(b.amount || 0).toLocaleString()}
                        </td>
                        <td style={styles.td}>{b.description || "—"}</td>
                        <td style={styles.td}>
                          {b.pdfLink ? (
                            <a
                              href={b.pdfLink}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                color: "#4361ee",
                                textDecoration: "underline",
                              }}
                            >
                              📄 View File
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===== TAB 2: ADVANCE HISTORY ===== */}
      {activeTab === "advanceHistory" && (
        <div style={styles.formCard}>
          <div style={styles.formTitle}>
            💰 Advance History — Paid Advances
          </div>

          <div style={styles.statBox}>
            <div style={styles.statItem("#e8f5e9")}>
              <div style={styles.statNumber}>{filteredAdvances.length}</div>
              <div style={styles.statLabel}>Total Entries</div>
            </div>
            <div style={styles.statItem("#e3f2fd")}>
              <div style={styles.statNumber}>
                ₹{advanceGivenTotal.toLocaleString()}
              </div>
              <div style={styles.statLabel}>Total Given</div>
            </div>
          </div>

          <div style={styles.filterRow}>
            <label style={{ fontWeight: "600", color: "#555" }}>
              Filter by Month:
            </label>
            <select
              style={{ ...styles.select, width: "180px" }}
              value={advanceFilterMonth}
              onChange={(e) => setAdvanceFilterMonth(e.target.value)}
            >
              <option value="">All Months</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>#</th>
                  <th style={styles.th}>Timestamp</th>
                  <th style={styles.th}>Vendor Name</th>
                  <th style={styles.th}>Project Name</th>
                  <th style={styles.th}>Amount Paid (₹)</th>
                  <th style={styles.th}>Bank / Mode</th>
                  <th style={styles.th}>Payment Details</th>
                  <th style={styles.th}>Payment Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredAdvances.length === 0 ? (
                  <tr>
                    <td
                      colSpan="8"
                      style={{
                        ...styles.td,
                        textAlign: "center",
                        color: "#999",
                        padding: "30px",
                      }}
                    >
                      No advance records found.
                    </td>
                  </tr>
                ) : (
                  filteredAdvances.map((adv, idx) => (
                    <tr
                      key={idx}
                      style={{
                        background: idx % 2 === 0 ? "#fafafa" : "#fff",
                      }}
                    >
                      <td style={styles.td}>{idx + 1}</td>
                      <td
                        style={{
                          ...styles.td,
                          fontSize: "12px",
                          color: "#666",
                        }}
                      >
                        {adv.timestamp || "—"}
                      </td>
                      <td style={{ ...styles.td, fontWeight: "600" }}>
                        {adv.vendorName || "—"}
                      </td>
                      <td style={styles.td}>{adv.projectName || "—"}</td>
                      <td
                        style={{
                          ...styles.td,
                          fontWeight: "700",
                          color: "#2ecc71",
                        }}
                      >
                        +₹{Number(adv.amount || 0).toLocaleString()}
                      </td>
                      <td style={styles.td}>
                        {adv.bankDetails
                          ? `${adv.bankDetails} (${adv.paymentMode})`
                          : adv.paymentMode || "—"}
                      </td>
                      <td
                        style={{
                          ...styles.td,
                          fontSize: "12px",
                          color: "#666",
                        }}
                      >
                        {adv.paymentDetails || "—"}
                      </td>
                      <td style={{ ...styles.td, fontWeight: "600" }}>
                        {adv.date || "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===== TAB 3: ALL TRANSACTIONS (Ledger) ===== */}
      {activeTab === "history" && (
        <div style={styles.formCard}>
          <div style={styles.formTitle}>
            📋 All Transactions — Advance + Bills Ledger
          </div>

          <div style={styles.filterRow}>
            <label style={{ fontWeight: "600", color: "#555" }}>
              Filter by Month:
            </label>
            <select
              style={{ ...styles.select, width: "180px" }}
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
            >
              <option value="">All Months</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>#</th>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Vendor / Description</th>
                  <th style={styles.th}>Invoice No.</th>
                  <th style={styles.th}>Amount (₹)</th>
                  <th style={styles.th}>Running Balance (₹)</th>
                  <th style={styles.th}>File</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const allTx = [
                    ...filteredAdvForLedger.map((a) => ({
                      ...a,
                      type: "advance",
                      txDate: a.date || a.timestamp || "",
                      label: a.vendorName
                        ? `${a.vendorName} (${a.projectName || "Advance"})`
                        : "Advance",
                      invoiceNo: "—",
                      pdfLink: "",
                    })),
                    ...filteredBills.map((b) => ({
                      ...b,
                      type: "bill",
                      txDate: b.date || "",
                      label: b.description || "Bill",
                      invoiceNo: b.invoiceNo || "—",
                      pdfLink: b.pdfLink || "",
                    })),
                  ].sort(
                    (a, b) => new Date(a.txDate) - new Date(b.txDate)
                  );

                  let running = 0;

                  if (allTx.length === 0) {
                    return (
                      <tr>
                        <td
                          colSpan="8"
                          style={{
                            ...styles.td,
                            textAlign: "center",
                            color: "#999",
                            padding: "30px",
                          }}
                        >
                          No transactions found.
                        </td>
                      </tr>
                    );
                  }

                  return allTx.map((tx, idx) => {
                    if (tx.type === "advance") {
                      running += Number(tx.amount) || 0;
                    } else {
                      running -= Number(tx.amount) || 0;
                    }

                    return (
                      <tr
                        key={`${tx.type}-${idx}`}
                        style={{
                          background: idx % 2 === 0 ? "#fafafa" : "#fff",
                        }}
                      >
                        <td style={styles.td}>{idx + 1}</td>
                        <td style={{ ...styles.td, fontWeight: "600" }}>
                          {tx.txDate}
                        </td>
                        <td style={styles.td}>
                          <span style={styles.badge(tx.type)}>
                            {tx.type === "advance" ? "💰 Advance" : "🧾 Bill"}
                          </span>
                        </td>
                        <td style={styles.td}>{tx.label}</td>
                        <td style={styles.td}>{tx.invoiceNo}</td>
                        <td
                          style={{
                            ...styles.td,
                            fontWeight: "700",
                            color:
                              tx.type === "advance" ? "#2ecc71" : "#e74c3c",
                          }}
                        >
                          {tx.type === "advance" ? "+" : "-"}₹
                          {Number(tx.amount || 0).toLocaleString()}
                        </td>
                        <td
                          style={{
                            ...styles.td,
                            fontWeight: "700",
                            color: running >= 0 ? "#4361ee" : "#e74c3c",
                          }}
                        >
                          ₹{running.toLocaleString()}
                        </td>
                        <td style={styles.td}>
                          {tx.pdfLink ? (
                            <a
                              href={tx.pdfLink}
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                color: "#4361ee",
                                textDecoration: "underline",
                              }}
                            >
                              📄 View File
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default SocialMedia;