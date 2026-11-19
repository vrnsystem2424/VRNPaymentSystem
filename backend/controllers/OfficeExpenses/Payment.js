



// const express = require('express');
// const router = express.Router();
// const { sheets, OfficeExpenseID } = require('../../config/googleSheet');

// // ═══════════════════════════════════════════════════════════
// // Helper: Fetch Advance from Payment_Sheet (P = "Advance")
// // Match: D = Vendor  +  T = Project Name (fallback if T empty)
// // ═══════════════════════════════════════════════════════════
// const fetchAdvancePayments = async () => {
//   try {
//     const response = await sheets.spreadsheets.values.get({
//       spreadsheetId: OfficeExpenseID,
//       range: 'Payment_Sheet!A2:T', // ✅ P तक की जगह T तक (Project Name के लिए)
//     });
//     const rows = response.data.values || [];
//     const advanceMap = {};

//     rows.forEach((row) => {
//       const colP = (row[15] || '').toString().trim();
//       if (colP !== 'Advance') return;

//       const vendorName = (row[3] || '').toString().trim();
//       const paidAmount = Number((row[7] || '0').toString().replace(/,/g, '')) || 0;
//       const projectName = (row[19] || '').toString().trim(); // ✅ T column

//       // J = remaining balance
//       const balanceStr = (row[9] || '').toString().replace(/,/g, '').trim();
//       let advanceRemaining = 0;
//       if (balanceStr !== '' && !isNaN(parseFloat(balanceStr))) {
//         advanceRemaining = parseFloat(balanceStr);
//       } else {
//         advanceRemaining = paidAmount;
//       }

//       if (vendorName && advanceRemaining > 0) {
//         const key = vendorName.toLowerCase();
//         if (!advanceMap[key]) advanceMap[key] = { total: 0, entries: [] };
//         advanceMap[key].total += advanceRemaining;
//         advanceMap[key].entries.push({
//           timestamp: row[0],
//           vendor: vendorName,
//           amount: advanceRemaining,
//           bank: row[10],
//           mode: row[11],
//           details: row[12],
//           date: row[13],
//           project: projectName, // ✅
//         });
//       }
//     });

//     console.log(`[Advance Map] Entries: ${Object.keys(advanceMap).length}`);
//     return advanceMap;
//   } catch (err) {
//     console.error('Fetch advance error:', err);
//     return {};
//   }
// };

// // ═══════════════════════════════════════════════════════════
// // Helper: Fetch Previous Payments (P ≠ "Advance")
// // Match: C column (Office Bill No)  — SAME AS BEFORE
// // ═══════════════════════════════════════════════════════════
// const fetchPaymentSheetData = async () => {
//   try {
//     const response = await sheets.spreadsheets.values.get({
//       spreadsheetId: OfficeExpenseID,
//       range: 'Payment_Sheet!A2:P',
//     });
//     const rows = response.data.values || [];
//     const paymentMap = {};

//     rows.forEach((row) => {
//       const colP = (row[15] || '').toString().trim();
//       if (colP === 'Advance') return;

//       const officeBillNo = (row[2] || '').toString().trim();
//       const paidAmount = Number((row[7] || '0').toString().replace(/,/g, '')) || 0;
//       const tdsAmount = Number((row[8] || '0').toString().replace(/,/g, '')) || 0;
//       const grandTotal = Number((row[14] || '0').toString().replace(/,/g, '')) || 0;

//       if (officeBillNo) {
//         if (!paymentMap[officeBillNo]) paymentMap[officeBillNo] = { total: 0, entries: [] };

//         const billCredit = paidAmount + tdsAmount;
//         paymentMap[officeBillNo].total += billCredit;

//         paymentMap[officeBillNo].entries.push({
//           timestamp: row[0], planned: row[1], officeBill: officeBillNo,
//           vendor: row[3], billNo: row[4], billDate: row[5],
//           netAmount: row[6], paidAmount, tds: tdsAmount,
//           balance: row[9], bank: row[10], mode: row[11],
//           details: row[12], date: row[13], grandTotal, billCredit,
//         });
//       }
//     });

//     return paymentMap;
//   } catch (err) {
//     console.error('Fetch Payment_Sheet error:', err);
//     return {};
//   }
// };

// // ═══════════════════════════════════════════════════════════
// // Helper: Write Normal Payment → Payment_Sheet (A to T)
// // SAME data as before, सिर्फ T में Project Name add
// // ═══════════════════════════════════════════════════════════
// const appendToPaymentSheet = async (paymentData) => {
//   try {
//     const now = new Date();
//     const pad = (n) => String(n).padStart(2, '0');
//     const timestamp = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

//     // ✅ Original columns A–P SAME, फिर Q,R,S empty, T = Project
//     const rowData = [
//       timestamp,                            // A
//       paymentData.PLANNED_5 || '',          // B
//       paymentData.OFFBILLUID || '',         // C
//       paymentData.Vendor_Name_4 || '',      // D
//       paymentData.BILL_NO_4 || '',          // E
//       paymentData.BILL_DATE_4 || '',        // F
//       '',                                   // G
//       paymentData.NET_PAYABLE || '',        // H  ← Paid / Net Payable (SAME AS BEFORE)
//       paymentData.TDS_5 || '',              // I
//       paymentData.BALANCE_AMOUNT_5 || '',   // J
//       paymentData.BANK_DETAILS_5 || '',     // K
//       paymentData.PAYMENT_MODE_5 || '',     // L
//       paymentData.PAYMENT_DETAILS_5 || '',  // M
//       paymentData.PAYMENT_DATE_5 || '',     // N
//       paymentData.GRAND_TOTAL || '',        // O
//       '',                                   // P
//       '',                                   // Q
//       '',                                   // R
//       '',                                   // S
//       paymentData.OFFICE_NAME_1 || '',      // T ← Project Name ONLY NEW
//     ];

//     // Empty row ढूँढो, insert मत करो
//     const sheetData = await sheets.spreadsheets.values.get({
//       spreadsheetId: OfficeExpenseID,
//       range: 'Payment_Sheet!A:A',
//     });
//     const rows = sheetData.data.values || [];
//     let targetRow = rows.length + 1;
//     for (let i = 1; i < rows.length; i++) {
//       if (!rows[i] || !rows[i][0] || String(rows[i][0]).trim() === '') {
//         targetRow = i + 1;
//         break;
//       }
//     }

//     const response = await sheets.spreadsheets.values.update({
//       spreadsheetId: OfficeExpenseID,
//       range: `Payment_Sheet!A${targetRow}:T${targetRow}`,
//       valueInputOption: 'USER_ENTERED',
//       resource: { values: [rowData] },
//     });

//     return { success: true, range: response.data.updates?.updatedRange || response.data.updatedRange };
//   } catch (err) {
//     console.error('Payment_Sheet write error:', err.message);
//     return { success: false, error: err.message };
//   }
// };

// // ═══════════════════════════════════════════════════════════
// // GET Route — SAME AS BEFORE + Project match on advance
// // ═══════════════════════════════════════════════════════════
// router.get('/Get-Payment', async (req, res) => {
//   try {
//     if (!OfficeExpenseID) {
//       return res.status(500).json({ success: false, error: 'spreadsheetId not configured' });
//     }

//     const [mainResponse, advanceMap, paymentMap] = await Promise.all([
//       sheets.spreadsheets.values.get({
//         spreadsheetId: OfficeExpenseID,
//         range: 'VRN_Office_Expenses!A8:BP',
//       }),
//       fetchAdvancePayments(),
//       fetchPaymentSheetData(),
//     ]);

//     const rows = mainResponse.data.values || [];

//     if (rows.length === 0) {
//       return res.json({ success: true, message: 'No data found', data: [] });
//     }

//     const filteredData = rows
//       .filter((row) => {
//         const planned = row[56];
//         const status = (row[58] || '').toString().trim();
//         return planned && (status === '' || status.toLowerCase() === 'partial');
//       })
//       .map((row) => {
//         const projectName = (row[3] || '').toString().trim();
//         const vendorName = (row[38] || '').toString().trim();
//         const officeBillNo = (row[1] || '').toString().trim();
//         const netAmount = Number((row[52] || '0').toString().replace(/,/g, '')) || 0;

//         // ✅ Advance: Vendor match + Project match (T). पुराना data (T खाली) भी चलेगा
//         const advanceKey = vendorName.toLowerCase();
//         const vendorAdvances = advanceMap[advanceKey];
//         const advanceInfo = { total: 0, entries: [] };

//         if (vendorAdvances && vendorAdvances.entries) {
//           vendorAdvances.entries.forEach((entry) => {
//             const entryProject = (entry.project || '').toString().trim().toLowerCase();
//             const billProject = projectName.toLowerCase();
//             // T खाली = पुराना advance → vendor से ही match
//             // T भरा = vendor + project दोनों match
//             if (!entryProject || entryProject === billProject) {
//               advanceInfo.total += entry.amount;
//               advanceInfo.entries.push(entry);
//             }
//           });
//         }

//         const paymentInfo = paymentMap[officeBillNo] || { total: 0, entries: [] };
//         const alreadyPaid = advanceInfo.total + paymentInfo.total;
//         const balance = Math.max(0, netAmount - alreadyPaid);
//         const isPartial = alreadyPaid > 0 && alreadyPaid < netAmount;

//         return {
//           OFFBILLUID: officeBillNo,
//           uid: (row[2] || '').toString().trim(),
//           OFFICE_NAME_1: projectName,
//           PAYEE_NAME_1: (row[4] || '').toString().trim(),
//           EXPENSES_HEAD_1: (row[5] || '').toString().trim(),
//           EXPENSES_SUBHEAD_1: (row[6] || '').toString().trim(),
//           ITEM_NAME_1: (row[7] || '').toString().trim(),
//           UNIT_1: (row[8] || '').toString().trim(),
//           SKU_CODE_1: (row[9] || '').toString().trim(),
//           Qty_1: (row[10] || '').toString().trim(),
//           Amount: (row[24] || '').toString().trim(),
//           DEPARTMENT_1: (row[12] || '').toString().trim(),
//           APPROVAL_DOER: (row[13] || '').toString().trim(),
//           RAISED_BY_1: (row[14] || '').toString().trim(),
//           Bill_Photo: (row[15] || '').toString().trim(),
//           PAYMENT_MODE_3: (row[31] || '').toString().trim(),
//           Vendor_Name_4: vendorName,
//           BILL_NO_4: (row[39] || '').toString().trim(),
//           BILL_DATE_4: (row[40] || '').toString().trim(),
//           BASIC_AMOUNT: (row[41] || '').toString().trim(),
//           CGST_4: (row[42] || '').toString().trim(),
//           SGST_4: (row[43] || '').toString().trim(),
//           IGST_4: (row[44] || '').toString().trim(),
//           TOTAL_AMOUNT_4: (row[45] || '').toString().trim(),
//           TRASNPORT_CHARGES_4: (row[50] || '').toString().trim(),
//           Transport_Gst_4: (row[51] || '').toString().trim(),
//           NET_AMOUNT_4: (row[52] || '').toString().trim(),
//           REMARK_4: (row[53] || '').toString().trim(),
//           PLANNED_5: (row[56] || '').toString().trim(),
//           ACTUAL_5: (row[57] || '').toString().trim(),
//           STATUS_5: (row[58] || '').toString().trim(),

//           ALREADY_PAID: alreadyPaid,
//           BALANCE_AMOUNT: balance,
//           IS_PARTIAL: isPartial,

//           PAYMENT_SHEET_TOTAL: paymentInfo.total,
//           PAYMENT_SHEET_ENTRIES: paymentInfo.entries,
//           HAS_PAYMENT_HISTORY: paymentInfo.total > 0,

//           ADVANCE_TOTAL: advanceInfo.total,
//           ADVANCE_ENTRIES: advanceInfo.entries,
//           HAS_ADVANCE: advanceInfo.total > 0,
//         };
//       });

//     return res.json({ success: true, totalRecords: filteredData.length, data: filteredData });
//   } catch (error) {
//     console.error('Payment GET Error:', error.message);
//     return res.status(500).json({ success: false, error: 'Failed to fetch', details: error.message });
//   }
// });

// // ═══════════════════════════════════════════════════════════
// // POST Route — Submit Payment + Advance Deduction
// // SAME AS BEFORE, सिर्फ T column + project match add
// // ═══════════════════════════════════════════════════════════
// router.post('/Post-Payment', async (req, res) => {
//   try {
//     const {
//       uid, OFFBILLUID, Vendor_Name_4, BILL_NO_4, BILL_DATE_4,
//       PLANNED_5, NET_AMOUNT_5, TDS_5, PAID_AMOUNT_5,
//       CUMULATIVE_PAID_5, BALANCE_AMOUNT_5, BANK_DETAILS_5,
//       PAYMENT_MODE_5, PAYMENT_DETAILS_5, PAYMENT_DATE_5,
//       Remark_5, IS_PARTIAL, GRAND_TOTAL, NET_PAYABLE,
//       OFFICE_NAME_1, // ✅ NEW - Project Name for column T
//     } = req.body;

//     console.log('=== Post-Payment ===', { uid, NET_PAYABLE, PAID_AMOUNT_5, OFFICE_NAME_1 });

//     if (!uid) {
//       return res.status(400).json({ success: false, message: 'UID is required' });
//     }

//     const trimmedUid = String(uid).trim();

//     const getResponse = await sheets.spreadsheets.values.get({
//       spreadsheetId: OfficeExpenseID,
//       range: 'VRN_Office_Expenses!C7:C',
//     });

//     const values = getResponse.data.values || [];
//     const rowIndex = values.findIndex((row) => {
//       const cell = row && row[0] ? String(row[0]).trim() : '';
//       return cell === trimmedUid;
//     });

//     if (rowIndex === -1) {
//       return res.status(404).json({ success: false, message: 'Row not found' });
//     }

//     const sheetRowNumber = 7 + rowIndex;
//     const status = IS_PARTIAL ? 'Partial' : 'Done';

//     // ✅ Main sheet update — EXACTLY SAME AS BEFORE
//     const updates = [
//       { range: `VRN_Office_Expenses!BG${sheetRowNumber}`, values: [[status]] },
//       { range: `VRN_Office_Expenses!BJ${sheetRowNumber}`, values: [[TDS_5 || '']] },
//       { range: `VRN_Office_Expenses!BK${sheetRowNumber}`, values: [[CUMULATIVE_PAID_5 || '']] },
//       { range: `VRN_Office_Expenses!BL${sheetRowNumber}`, values: [[BANK_DETAILS_5 || '']] },
//       { range: `VRN_Office_Expenses!BM${sheetRowNumber}`, values: [[PAYMENT_MODE_5 || '']] },
//       { range: `VRN_Office_Expenses!BN${sheetRowNumber}`, values: [[PAYMENT_DETAILS_5 || '']] },
//       { range: `VRN_Office_Expenses!BO${sheetRowNumber}`, values: [[PAYMENT_DATE_5 || '']] },
//       { range: `VRN_Office_Expenses!BP${sheetRowNumber}`, values: [[Remark_5 || '']] },
//     ];

//     const validUpdates = updates.filter((u) => u.values[0][0] !== '');

//     if (validUpdates.length > 0) {
//       await sheets.spreadsheets.values.batchUpdate({
//         spreadsheetId: OfficeExpenseID,
//         resource: { valueInputOption: 'USER_ENTERED', data: validUpdates },
//       });
//     }

//     // Step 2: Payment_Sheet में लिखो (H = NET_PAYABLE — SAME AS BEFORE)
//     const paymentSheetResult = await appendToPaymentSheet({
//       PLANNED_5,
//       OFFBILLUID,
//       Vendor_Name_4,
//       BILL_NO_4,
//       BILL_DATE_4,
//       NET_PAYABLE,        // ✅ H column — पहले जैसा
//       TDS_5,
//       BALANCE_AMOUNT_5,
//       BANK_DETAILS_5,
//       PAYMENT_MODE_5,
//       PAYMENT_DETAILS_5,
//       PAYMENT_DATE_5,
//       GRAND_TOTAL,
//       OFFICE_NAME_1,      // ✅ T column only
//     });

//     // Step 3: Advance J column deduction — Vendor + Project match
//     try {
//       const advResponse = await sheets.spreadsheets.values.get({
//         spreadsheetId: OfficeExpenseID,
//         range: 'Payment_Sheet!A2:T',
//       });

//       const advRows = advResponse.data.values || [];
//       const advUpdates = [];
//       const billVendor = (Vendor_Name_4 || '').toString().trim().toLowerCase();
//       const billProject = (OFFICE_NAME_1 || '').toString().trim().toLowerCase();

//       if (billVendor) {
//         // ✅ पहले जैसा — NET_PAYABLE से deduct
//         let remainingToDeduct = Number(NET_PAYABLE || 0);

//         for (let i = 0; i < advRows.length; i++) {
//           if (remainingToDeduct <= 0) break;
//           const aRow = advRows[i];
//           if (!aRow) continue;

//           const colP = (aRow[15] || '').toString().trim();
//           if (colP !== 'Advance') continue;

//           const rowVendor = (aRow[3] || '').toString().trim().toLowerCase();
//           if (rowVendor !== billVendor) continue;

//           // ✅ NEW: Project match (T खाली हो तो skip मत करो — पुराना data)
//           const rowProject = (aRow[19] || '').toString().trim().toLowerCase();
//           if (rowProject && billProject && rowProject !== billProject) continue;

//           const hValue = parseFloat((aRow[7] || '0').toString().replace(/,/g, '')) || 0;
//           const jValue = (aRow[9] || '').toString().replace(/,/g, '').trim();
//           const currentBalance = (jValue !== '' && !isNaN(parseFloat(jValue))) ? parseFloat(jValue) : hValue;

//           if (currentBalance <= 0) continue;

//           const deductAmount = Math.min(remainingToDeduct, currentBalance);
//           const newBalance = currentBalance - deductAmount;
//           remainingToDeduct -= deductAmount;

//           advUpdates.push({
//             range: `Payment_Sheet!J${i + 2}`,
//             values: [[newBalance]],
//           });
//         }

//         if (advUpdates.length > 0) {
//           await sheets.spreadsheets.values.batchUpdate({
//             spreadsheetId: OfficeExpenseID,
//             resource: { valueInputOption: 'USER_ENTERED', data: advUpdates },
//           });
//         }
//       }
//     } catch (advErr) {
//       console.error('Advance update error:', advErr.message);
//     }

//     return res.json({
//       success: true,
//       message: `Payment ${IS_PARTIAL ? 'partial' : 'fully'} updated`,
//       updatedRow: sheetRowNumber,
//       status,
//       isPartial: IS_PARTIAL,
//       paymentSheetEntry: paymentSheetResult,
//     });

//   } catch (error) {
//     console.error('Payment POST Error:', error);
//     return res.status(500).json({ success: false, message: 'Server error', error: error.message });
//   }
// });

// // ═══════════════════════════════════════════════════════════
// // POST Route — Advance Payment (A to T, empty row update)
// // ═══════════════════════════════════════════════════════════
// // ═══════════════════════════════════════════════════════════
// // POST Route — Submit Normal / Advance Covered Payment
// // ═══════════════════════════════════════════════════════════
// router.post('/Post-Payment', async (req, res) => {
//   try {
//     const {
//       uid, OFFBILLUID, Vendor_Name_4, BILL_NO_4, BILL_DATE_4,
//       PLANNED_5, NET_AMOUNT_5, TDS_5, PAID_AMOUNT_5,
//       CUMULATIVE_PAID_5, BALANCE_AMOUNT_5, BANK_DETAILS_5,
//       PAYMENT_MODE_5, PAYMENT_DETAILS_5, PAYMENT_DATE_5,
//       Remark_5, IS_PARTIAL, GRAND_TOTAL, NET_PAYABLE,
//       OFFICE_NAME_1, // Project Name for Column T
//     } = req.body;

//     console.log('=== Post-Payment Request ===', { uid, PAID_AMOUNT_5, NET_PAYABLE, OFFICE_NAME_1 });

//     if (!uid) {
//       return res.status(400).json({ success: false, message: 'UID is required' });
//     }

//     const trimmedUid = String(uid).trim();

//     // 1. Find Row in VRN_Office_Expenses
//     const getResponse = await sheets.spreadsheets.values.get({
//       spreadsheetId: OfficeExpenseID,
//       range: 'VRN_Office_Expenses!C7:C',
//     });

//     const values = getResponse.data.values || [];
//     const rowIndex = values.findIndex((row) => {
//       const cell = row && row[0] ? String(row[0]).trim() : '';
//       return cell === trimmedUid;
//     });

//     if (rowIndex === -1) {
//       return res.status(404).json({ success: false, message: 'Row not found in Main Sheet' });
//     }

//     const sheetRowNumber = 7 + rowIndex;
//     const status = IS_PARTIAL ? 'Partial' : 'Done';

//     // 2. Update Main Sheet Status
//     const updates = [
//       { range: `VRN_Office_Expenses!BG${sheetRowNumber}`, values: [[status]] },
//       { range: `VRN_Office_Expenses!BJ${sheetRowNumber}`, values: [[TDS_5 || '']] },
//       { range: `VRN_Office_Expenses!BK${sheetRowNumber}`, values: [[CUMULATIVE_PAID_5 || '']] },
//       { range: `VRN_Office_Expenses!BL${sheetRowNumber}`, values: [[BANK_DETAILS_5 || '']] },
//       { range: `VRN_Office_Expenses!BM${sheetRowNumber}`, values: [[PAYMENT_MODE_5 || '']] },
//       { range: `VRN_Office_Expenses!BN${sheetRowNumber}`, values: [[PAYMENT_DETAILS_5 || '']] },
//       { range: `VRN_Office_Expenses!BO${sheetRowNumber}`, values: [[PAYMENT_DATE_5 || '']] },
//       { range: `VRN_Office_Expenses!BP${sheetRowNumber}`, values: [[Remark_5 || '']] },
//     ];

//     const validUpdates = updates.filter((u) => u.values[0][0] !== '');
//     if (validUpdates.length > 0) {
//       await sheets.spreadsheets.values.batchUpdate({
//         spreadsheetId: OfficeExpenseID,
//         resource: { valueInputOption: 'USER_ENTERED', data: validUpdates },
//       });
//     }

//     // 3. Write Payment Row to Payment_Sheet (Column H me Paid Amount jayega)
//     // Agar Advance se paid hai to PAID_AMOUNT_5 jayega H col me
//     const actualPaidAmount = Number(PAID_AMOUNT_5) > 0 ? PAID_AMOUNT_5 : NET_PAYABLE;

//     const paymentSheetResult = await appendToPaymentSheet({
//       PLANNED_5,
//       OFFBILLUID,
//       Vendor_Name_4,
//       BILL_NO_4,
//       BILL_DATE_4,
//       NET_PAYABLE: actualPaidAmount, // ✅ Column H me 73000 jayega
//       TDS_5,
//       BALANCE_AMOUNT_5,
//       BANK_DETAILS_5,
//       PAYMENT_MODE_5,
//       PAYMENT_DETAILS_5,
//       PAYMENT_DATE_5,
//       GRAND_TOTAL,
//       OFFICE_NAME_1, // ✅ Column T me Project Name
//     });

//     // 4. Advance J Column Deduction (Vendor + Project Match)
//     try {
//       const advResponse = await sheets.spreadsheets.values.get({
//         spreadsheetId: OfficeExpenseID,
//         range: 'Payment_Sheet!A2:T',
//       });

//       const advRows = advResponse.data.values || [];
//       const advUpdates = [];
//       const billVendor = (Vendor_Name_4 || '').toString().trim().toLowerCase();
//       const billProject = (OFFICE_NAME_1 || '').toString().trim().toLowerCase();

//       // ✅ FIX: Deduction Amount ab PAID_AMOUNT_5 (₹73,000) se hoga, 0 se nahi!
//       let remainingToDeduct = Number(actualPaidAmount || 0);

//       if (billVendor && remainingToDeduct > 0) {
//         for (let i = 0; i < advRows.length; i++) {
//           if (remainingToDeduct <= 0) break;
//           const aRow = advRows[i];
//           if (!aRow) continue;

//           const colP = (aRow[15] || '').toString().trim();
//           if (colP !== 'Advance') continue; // Sirf Advance row me ghatana hai

//           const rowVendor = (aRow[3] || '').toString().trim().toLowerCase();
//           const rowProject = (aRow[19] || '').toString().trim().toLowerCase(); // Column T

//           // Vendor match check
//           if (rowVendor !== billVendor) continue;

//           // Project match check (agar col T me project hai to same hona chahiye, khali hai to legacy fallback)
//           if (rowProject && billProject && rowProject !== billProject) continue;

//           const hValue = parseFloat((aRow[7] || '0').toString().replace(/,/g, '')) || 0; // Col H (Total Advance)
//           const jValue = (aRow[9] || '').toString().replace(/,/g, '').trim(); // Col J (Remaining)
//           const currentBalance = (jValue !== '' && !isNaN(parseFloat(jValue))) ? parseFloat(jValue) : hValue;

//           if (currentBalance <= 0) continue;

//           const deductAmount = Math.min(remainingToDeduct, currentBalance);
//           const newBalance = currentBalance - deductAmount; // 1,00,000 - 73,000 = 27,000
//           remainingToDeduct -= deductAmount;

//           advUpdates.push({
//             range: `Payment_Sheet!J${i + 2}`, // ✅ Column J (Index 9) me update hoga
//             values: [[newBalance]],
//           });
//         }

//         if (advUpdates.length > 0) {
//           await sheets.spreadsheets.values.batchUpdate({
//             spreadsheetId: OfficeExpenseID,
//             resource: { valueInputOption: 'USER_ENTERED', data: advUpdates },
//           });
//           console.log(`✓ Advance J column deducted successfully!`);
//         }
//       }
//     } catch (advErr) {
//       console.error('Advance update error:', advErr.message);
//     }

//     return res.json({
//       success: true,
//       message: `Payment ${IS_PARTIAL ? 'partial' : 'fully'} updated`,
//       updatedRow: sheetRowNumber,
//       status,
//       isPartial: IS_PARTIAL,
//       paymentSheetEntry: paymentSheetResult,
//     });

//   } catch (error) {
//     console.error('Payment POST Error:', error);
//     return res.status(500).json({ success: false, message: 'Server error', error: error.message });
//   }
// });

// module.exports = router;




const express = require('express');
const router = express.Router();
const { sheets, OfficeExpenseID } = require('../../config/googleSheet');

// ─── Helpers ─────────────────────────────────────────────
const normalize = (str) =>
  (str || "").toString().trim().toLowerCase().replace(/\s+/g, " ");

const toNum = (v) => {
  const n = parseFloat((v ?? "").toString().replace(/,/g, "").trim());
  return isNaN(n) ? 0 : n;
};

const round2 = (n) => Math.round(n * 100) / 100;

// Column index to Letter (0 -> A, 20 -> U, 21 -> V, 35 -> AJ)
const colLetter = (idx) => {
  let s = "";
  let n = idx + 1;
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
};

// ============================================================
// ✅ ADVANCE ADJUSTMENT SLOTS SETTINGS
// U तक डेटा सुरक्षित रहेगा, V से स्लॉट शुरू होंगे:
// Slot 1: V, W, X | Slot 2: Y, Z, AA | Slot 3: AB, AC, AD ...
// ============================================================
const ADJ_START_COL = 21;   // ✅ Col V (0-based index: A=0... U=20, V=21)
const ADJ_MAX_SLOTS = 5;    // V..AJ tak (5 slots)

// ═══════════════════════════════════════════════════════════
// GET Route — Fetch Pending Bills + Balance & Advance Mapping
// ═══════════════════════════════════════════════════════════
router.get('/Get-Payment', async (req, res) => {
  try {
    if (!OfficeExpenseID) {
      return res.status(500).json({ success: false, error: 'spreadsheetId not configured' });
    }

    const maxSlotColLetter = colLetter(ADJ_START_COL + ADJ_MAX_SLOTS * 3 - 1); // AJ tak

    const [mainResponse, paymentSheetResponse] = await Promise.all([
      sheets.spreadsheets.values.get({
        spreadsheetId: OfficeExpenseID,
        range: 'VRN_Office_Expenses!A8:BP',
      }),
      sheets.spreadsheets.values.get({
        spreadsheetId: OfficeExpenseID,
        range: `Payment_Sheet!A2:${maxSlotColLetter}`,
      }),
    ]);

    const mainRows = mainResponse.data.values || [];
    const paymentRows = paymentSheetResponse.data.values || [];

    // 1. Advance Map: Available Advance per Vendor + Project
    const advanceMap = new Map();
    for (let i = 0; i < paymentRows.length; i++) {
      const pRow = paymentRows[i];
      if (!pRow || pRow.length < 16) continue;

      const colP = (pRow[15] || '').toString().trim(); // Col P = "Advance"
      if (colP !== 'Advance') continue;

      const vendor = normalize(pRow[3]);       // Col D
      const project = normalize(pRow[19]);     // Col T
      const paidH = toNum(pRow[7]);            // Col H
      const balJRaw = (pRow[9] ?? '').toString().replace(/,/g, '').trim(); // Col J

      let remaining = 0;
      if (balJRaw !== '' && !isNaN(parseFloat(balJRaw))) {
        remaining = parseFloat(balJRaw);
      } else {
        remaining = paidH;
      }

      if (!vendor || remaining <= 0.005) continue;

      const keyWithProj = `${vendor}|||${project}`;
      const keyVendorOnly = `${vendor}|||`;

      advanceMap.set(keyWithProj, (advanceMap.get(keyWithProj) || 0) + remaining);
      if (project) {
        advanceMap.set(keyVendorOnly, (advanceMap.get(keyVendorOnly) || 0) + remaining);
      }
    }

    // 2. Adjust Map: advance rows ke V, W, X / Y, Z, AA ... se details
    const adjustMap = new Map();
    for (let i = 0; i < paymentRows.length; i++) {
      const pRow = paymentRows[i];
      if (!pRow || (pRow[15] || '').toString().trim() !== 'Advance') continue;

      const vendor = normalize(pRow[3]);
      const project = normalize(pRow[19]);
      if (!vendor) continue;

      for (let slot = 0; slot < ADJ_MAX_SLOTS; slot++) {
        const c = ADJ_START_COL + slot * 3;
        const adjBillNo = normalize(pRow[c]);
        if (!adjBillNo) continue;

        const adjKey = `${vendor}|||${project}|||${adjBillNo}`;
        if (!adjustMap.has(adjKey)) adjustMap.set(adjKey, []);
        adjustMap.get(adjKey).push({
          amount: toNum(pRow[c + 2]),
          date: (pRow[c + 1] || '').toString().trim(),
          advanceRow: i + 2,
        });
      }
    }

    // 3. Latest Payment Balance Map
    const paymentMap = new Map();
    for (let i = 0; i < paymentRows.length; i++) {
      const pRow = paymentRows[i];
      if (!pRow) continue;
      if ((pRow[15] || '').toString().trim() === 'Advance') continue;

      const officeBillNo = (pRow[2] || '').toString().trim(); // Col C
      if (!officeBillNo) continue;

      const paidAmount = toNum(pRow[7]);       // Col H
      const tdsAmount = toNum(pRow[8]);        // Col I
      const rawJ = (pRow[9] ?? '').toString().trim(); // Col J (Balance)

      paymentMap.set(officeBillNo, {
        latestPaidAmount: paidAmount,
        latestTdsAmount: tdsAmount,
        latestBalanceAmount: rawJ !== '' ? toNum(rawJ) : null,
        hasPaymentBalance: rawJ !== '',
      });
    }

    // 4. Process Main Sheet Rows
    const filteredData = mainRows
      .filter((row) => {
        const planned = row[56];
        const status = (row[58] || '').toString().trim();
        return planned && (status === '' || status.toLowerCase() === 'partial');
      })
      .map((row) => {
        const officeBillNo = (row[1] || '').toString().trim();
        const projectName = (row[3] || '').toString().trim();
        const vendorName = (row[38] || '').toString().trim();
        const netAmount = toNum(row[52]);

        const normVendor = normalize(vendorName);
        const normProj = normalize(projectName);
        const normBill = normalize(officeBillNo);

        const pInfo = paymentMap.get(officeBillNo) || null;
        let latestPaidAmount = pInfo ? pInfo.latestPaidAmount : 0;
        let latestBalanceAmount = (pInfo && pInfo.hasPaymentBalance)
          ? pInfo.latestBalanceAmount
          : netAmount;

        const keyWithProj = `${normVendor}|||${normProj}`;
        const keyVendorOnly = `${normVendor}|||`;
        const advanceAmount = advanceMap.get(keyWithProj) || advanceMap.get(keyVendorOnly) || 0;

        const adjList = adjustMap.get(`${normVendor}|||${normProj}|||${normBill}`)
          || adjustMap.get(`${normVendor}||||||${normBill}`)
          || [];
        const advanceAdjustedAmount = round2(adjList.reduce((sum, a) => sum + a.amount, 0));

        return {
          OFFBILLUID: officeBillNo,
          uid: (row[2] || '').toString().trim(),
          OFFICE_NAME_1: projectName,
          PAYEE_NAME_1: (row[4] || '').toString().trim(),
          EXPENSES_HEAD_1: (row[5] || '').toString().trim(),
          EXPENSES_SUBHEAD_1: (row[6] || '').toString().trim(),
          ITEM_NAME_1: (row[7] || '').toString().trim(),
          UNIT_1: (row[8] || '').toString().trim(),
          SKU_CODE_1: (row[9] || '').toString().trim(),
          Qty_1: (row[10] || '').toString().trim(),
          Amount: (row[24] || '').toString().trim(),
          DEPARTMENT_1: (row[12] || '').toString().trim(),
          APPROVAL_DOER: (row[13] || '').toString().trim(),
          RAISED_BY_1: (row[14] || '').toString().trim(),
          Bill_Photo: (row[15] || '').toString().trim(),
          PAYMENT_MODE_3: (row[31] || '').toString().trim(),
          Vendor_Name_4: vendorName,
          BILL_NO_4: (row[39] || '').toString().trim(),
          BILL_DATE_4: (row[40] || '').toString().trim(),
          BASIC_AMOUNT: (row[41] || '').toString().trim(),
          CGST_4: (row[42] || '').toString().trim(),
          SGST_4: (row[43] || '').toString().trim(),
          IGST_4: (row[44] || '').toString().trim(),
          TOTAL_AMOUNT_4: (row[45] || '').toString().trim(),
          TRASNPORT_CHARGES_4: (row[50] || '').toString().trim(),
          Transport_Gst_4: (row[51] || '').toString().trim(),
          NET_AMOUNT_4: netAmount,
          REMARK_4: (row[53] || '').toString().trim(),
          PLANNED_5: (row[56] || '').toString().trim(),
          ACTUAL_5: (row[57] || '').toString().trim(),
          STATUS_5: (row[58] || '').toString().trim(),

          latestPaidAmount,
          latestBalanceAmount,
          hasPaymentBalance: pInfo ? pInfo.hasPaymentBalance : false,
          advanceAmount,
          advanceAdjustedAmount,
          advanceAdjustments: adjList,
        };
      });

    return res.json({ success: true, totalRecords: filteredData.length, data: filteredData });
  } catch (error) {
    console.error('Payment GET Error:', error.message);
    return res.status(500).json({ success: false, error: 'Failed to fetch', details: error.message });
  }
});

// ═══════════════════════════════════════════════════════════
// Helper: Append Entry to Payment_Sheet (A to T safe)
// ═══════════════════════════════════════════════════════════
const appendToPaymentSheet = async (paymentData) => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const timestamp = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  const rowData = [
    timestamp,                            // A
    paymentData.PLANNED_5 || '',          // B
    paymentData.OFFBILLUID || '',         // C
    paymentData.Vendor_Name_4 || '',      // D
    paymentData.BILL_NO_4 || '',          // E
    paymentData.BILL_DATE_4 || '',        // F
    paymentData.NET_AMOUNT_4 || '',       // G
    paymentData.PAID_AMOUNT || '',        // H
    paymentData.TDS_5 || '',              // I
    paymentData.BALANCE_AMOUNT_5 || '0',  // J
    paymentData.BANK_DETAILS_5 || '',     // K
    paymentData.PAYMENT_MODE_5 || '',     // L
    paymentData.PAYMENT_DETAILS_5 || '',  // M
    paymentData.PAYMENT_DATE_5 || '',     // N
    paymentData.GRAND_TOTAL || '',        // O
    paymentData.IS_ADVANCE ? 'Advance' : '', // P
    '', '', '',                           // Q, R, S
    paymentData.OFFICE_NAME_1 || '',      // T
  ];

  const sheetData = await sheets.spreadsheets.values.get({
    spreadsheetId: OfficeExpenseID,
    range: 'Payment_Sheet!A:A',
  });
  const rows = sheetData.data.values || [];
  let targetRow = rows.length + 1;
  for (let i = 1; i < rows.length; i++) {
    if (!rows[i] || !rows[i][0] || String(rows[i][0]).trim() === '') {
      targetRow = i + 1;
      break;
    }
  }

  // Sirf A se T tak likhenge (U aur V bilkul safe rahenge)
  await sheets.spreadsheets.values.update({
    spreadsheetId: OfficeExpenseID,
    range: `Payment_Sheet!A${targetRow}:T${targetRow}`,
    valueInputOption: 'USER_ENTERED',
    resource: { values: [rowData] },
  });

  return targetRow;
};

// ═══════════════════════════════════════════════════════════
// POST Route — Submit Payment + Slot-Based Advance Adjustment (From Col V)
// ═══════════════════════════════════════════════════════════
router.post('/Post-Payment', async (req, res) => {
  try {
    const paymentItems = Array.isArray(req.body) ? req.body : [req.body];

    if (paymentItems.length === 0) {
      return res.status(400).json({ success: false, message: 'No payment data provided' });
    }

    // 1. Find and Update Main Sheet
    const mainRowsRes = await sheets.spreadsheets.values.get({
      spreadsheetId: OfficeExpenseID,
      range: 'VRN_Office_Expenses!C7:C',
    });
    const mainUids = mainRowsRes.data.values || [];
    const mainUpdates = [];

    for (const item of paymentItems) {
      const {
        uid, IS_PARTIAL, TDS_5, CUMULATIVE_PAID_5,
        BANK_DETAILS_5, PAYMENT_MODE_5, PAYMENT_DETAILS_5,
        PAYMENT_DATE_5, Remark_5,
      } = item;

      if (!uid) continue;
      const trimmedUid = String(uid).trim();

      const rowIndex = mainUids.findIndex((row) => row && String(row[0]).trim() === trimmedUid);
      if (rowIndex === -1) continue;

      const sheetRowNumber = 7 + rowIndex;
      const status = IS_PARTIAL ? 'Partial' : 'Done';

      mainUpdates.push(
        { range: `VRN_Office_Expenses!BG${sheetRowNumber}`, values: [[status]] },
        { range: `VRN_Office_Expenses!BJ${sheetRowNumber}`, values: [[TDS_5 || '']] },
        { range: `VRN_Office_Expenses!BK${sheetRowNumber}`, values: [[CUMULATIVE_PAID_5 || '']] },
        { range: `VRN_Office_Expenses!BL${sheetRowNumber}`, values: [[BANK_DETAILS_5 || '']] },
        { range: `VRN_Office_Expenses!BM${sheetRowNumber}`, values: [[PAYMENT_MODE_5 || '']] },
        { range: `VRN_Office_Expenses!BN${sheetRowNumber}`, values: [[PAYMENT_DETAILS_5 || '']] },
        { range: `VRN_Office_Expenses!BO${sheetRowNumber}`, values: [[PAYMENT_DATE_5 || '']] },
        { range: `VRN_Office_Expenses!BP${sheetRowNumber}`, values: [[Remark_5 || '']] }
      );

      // 2. Append to Payment_Sheet (A to T)
      await appendToPaymentSheet({
        PLANNED_5: item.PLANNED_5,
        OFFBILLUID: item.OFFBILLUID,
        Vendor_Name_4: item.Vendor_Name_4,
        BILL_NO_4: item.BILL_NO_4,
        BILL_DATE_4: item.BILL_DATE_4,
        NET_AMOUNT_4: item.NET_AMOUNT_5,
        PAID_AMOUNT: item.isAdvanceBill ? (item.advanceUsedForThisBill || item.PAID_AMOUNT_5) : item.PAID_AMOUNT_5,
        TDS_5: item.TDS_5,
        BALANCE_AMOUNT_5: item.BALANCE_AMOUNT_5,
        BANK_DETAILS_5: item.BANK_DETAILS_5,
        PAYMENT_MODE_5: item.PAYMENT_MODE_5,
        PAYMENT_DETAILS_5: item.PAYMENT_DETAILS_5,
        PAYMENT_DATE_5: item.PAYMENT_DATE_5,
        GRAND_TOTAL: item.GRAND_TOTAL,
        IS_ADVANCE: false,
        OFFICE_NAME_1: item.OFFICE_NAME_1,
      });
    }

    if (mainUpdates.length > 0) {
      await sheets.spreadsheets.values.batchUpdate({
        spreadsheetId: OfficeExpenseID,
        resource: { valueInputOption: 'USER_ENTERED', data: mainUpdates },
      });
    }

    // ═══════════════════════════════════════════════════════════
    // 3. ADVANCE ADJUSTMENT — Column V से Slots भरेंगे
    // ═══════════════════════════════════════════════════════════
    const itemsUsingAdvance = paymentItems.filter((it) => toNum(it.advanceUsedForThisBill) > 0.005);
    let advanceAdjustedCount = 0;

    if (itemsUsingAdvance.length > 0) {
      const maxCol = colLetter(ADJ_START_COL + ADJ_MAX_SLOTS * 3 - 1); // AJ
      const psRes = await sheets.spreadsheets.values.get({
        spreadsheetId: OfficeExpenseID,
        range: `Payment_Sheet!A2:${maxCol}`,
      });
      const psRows = psRes.data.values || [];

      // Advance rows list
      const advRows = [];
      for (let i = 0; i < psRows.length; i++) {
        const r = psRows[i] || [];
        if ((r[15] || "").toString().trim() !== "Advance") continue;

        const jRaw = (r[9] ?? "").toString().replace(/,/g, "").trim();
        const remaining = (jRaw !== "" && !isNaN(parseFloat(jRaw)))
          ? parseFloat(jRaw)
          : toNum(r[7]);

        if (remaining <= 0.005) continue;

        // V से चेक करेंगे कि पहला खाली स्लॉट कौन सा है
        let slot = 0;
        while (slot < ADJ_MAX_SLOTS) {
          const c = ADJ_START_COL + slot * 3;
          const used = [r[c], r[c + 1], r[c + 2]].some(
            (v) => (v ?? "").toString().trim() !== ""
          );
          if (!used) break;
          slot++;
        }

        advRows.push({
          rowNum: i + 2,
          vendor: normalize(r[3]),
          project: normalize(r[19]),
          remaining,
          slot,
          touched: false,
        });
      }

      const advUpdates = [];

      for (const item of itemsUsingAdvance) {
        const vendor = normalize(item.Vendor_Name_4);
        const project = normalize(item.OFFICE_NAME_1);
        const billNo = (item.OFFBILLUID || item.BILL_NO_4 || "").toString().trim();
        const billDate = item.BILL_DATE_4 || "";
        let needed = round2(toNum(item.advanceUsedForThisBill));

        for (const adv of advRows) {
          if (needed <= 0.005) break;
          if (adv.vendor !== vendor) continue;
          if (adv.project && project && adv.project !== project) continue;
          if (adv.remaining <= 0.005) continue;

          if (adv.slot >= ADJ_MAX_SLOTS) continue;

          const take = round2(Math.min(adv.remaining, needed));
          const c = ADJ_START_COL + adv.slot * 3; // ✅ Column V से पहला स्लॉट

          advUpdates.push({
            range: `Payment_Sheet!${colLetter(c)}${adv.rowNum}:${colLetter(c + 2)}${adv.rowNum}`,
            values: [[billNo, billDate, take]],
          });

          adv.remaining = round2(adv.remaining - take);
          if (adv.remaining < 0.005) adv.remaining = 0;
          adv.slot++;
          adv.touched = true;
          needed = round2(needed - take);
          advanceAdjustedCount++;
        }
      }

      // Column J (Remaining Balance) Update
      for (const adv of advRows) {
        if (adv.touched) {
          advUpdates.push({
            range: `Payment_Sheet!J${adv.rowNum}`,
            values: [[adv.remaining]],
          });
        }
      }

      if (advUpdates.length > 0) {
        await sheets.spreadsheets.values.batchUpdate({
          spreadsheetId: OfficeExpenseID,
          resource: { valueInputOption: 'USER_ENTERED', data: advUpdates },
        });
        console.log(`✓ Advance Slots (Starting from Col V) Updated: ${advanceAdjustedCount} entries`);
      }
    }

    return res.json({
      success: true,
      message: `${paymentItems.length} payment(s) successfully processed.`,
      advanceAdjustedCount,
    });

  } catch (error) {
    console.error('Payment POST Error:', error);
    return res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

module.exports = router;