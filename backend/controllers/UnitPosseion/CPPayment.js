




// const express = require('express');
// const multer = require('multer');
// const stream = require('stream');
// const { sheets, drive, spreadsheetId } = require('../../config/googleSheet');
// const router = express.Router();

// const upload = multer({
//   storage: multer.memoryStorage(),
//   limits: { fileSize: 50 * 1024 * 1024 },
// });

// // ─── Drive Upload Helper ─────────────────────────────────────
// async function uploadMultipleToDrive(files) {
//   const urls = [];
//   for (const file of files) {
//     const bufferStream = new stream.PassThrough();
//     bufferStream.end(file.buffer);

//     const response = await drive.files.create({
//       requestBody: {
//         name: `${Date.now()}_${file.originalname}`,
//         mimeType: file.mimetype,
//         parents: [process.env.GOOGLE_DRIVE_FOLDER_ID],
//       },
//       media: { mimeType: file.mimetype, body: bufferStream },
//       fields: 'id, webViewLink, webContentLink',
//       supportsAllDrives: true,
//       supportsTeamDrives: true,
//     });

//     await drive.permissions.create({
//       fileId: response.data.id,
//       requestBody: { role: 'reader', type: 'anyone' },
//       supportsAllDrives: true,
//     });

//     urls.push({
//       fileName: file.originalname,
//       fileType: file.mimetype,
//       fileSize: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
//       url: `https://drive.google.com/file/d/${response.data.id}/view`,
//     });
//   }
//   return urls;
// }

// async function findRowByID(searchId) {
//   const response = await sheets.spreadsheets.values.get({
//     spreadsheetId,
//     range: 'Posseion_FMS!A7:AM',
//   });

//   const rows = response.data.values || [];
//   if (rows.length === 0) return null;

//   for (let i = 1; i < rows.length; i++) {
//     const row = rows[i];
//     const id = (row[1] || '').toString().trim();
//     if (id === searchId.toString().trim()) {
//       return { rowIndex: i + 7, rowData: row };
//     }
//   }
//   return null;
// }

// // ─── Channel Partner Map (Fixed Commission % G column se) ────
// async function getChannelPartnerMap() {
//   const response = await sheets.spreadsheets.values.get({
//     spreadsheetId,
//     range: 'Channel Partner!A2:H',
//   });

//   const rows = response.data.values || [];
//   const map = {};

//   for (const row of rows) {
//     const bookingId  = (row[1] || '').toString().trim().toLowerCase();
//     const unitCode   = (row[2] || '').toString().trim().toLowerCase();
//     const customer   = (row[3] || '').toString().trim().toLowerCase();
//     const cpName     = (row[4] || '').toString().trim().toLowerCase();
//     const cpContact  = (row[5] || '').toString().trim();
//     const percent    = (row[6] || '').toString().trim(); // G column (e.g. 2)
//     const commAmount = (row[7] || '').toString().trim();

//     if (!bookingId) continue;

//     const data = {
//       commissionPercent: percent,
//       commissionAmount: commAmount,
//       cpName: row[4] || '',
//       cpContact,
//     };

//     map[`${bookingId}|${unitCode}|${customer}|${cpName}`] = data;
//     if (!map[`${bookingId}|${unitCode}`]) map[`${bookingId}|${unitCode}`] = data;
//     if (!map[bookingId]) map[bookingId] = data;
//   }

//   return map;
// }

// function findCPData(map, id, unitCode, customerName, cpName) {
//   const a = (id || '').toString().trim().toLowerCase();
//   const b = (unitCode || '').toString().trim().toLowerCase();
//   const c = (customerName || '').toString().trim().toLowerCase();
//   const d = (cpName || '').toString().trim().toLowerCase();

//   if (map[`${a}|${b}|${c}|${d}`]) return map[`${a}|${b}|${c}|${d}`];
//   if (map[`${a}|${b}`]) return map[`${a}|${b}`];
//   if (map[a]) return map[a];
//   return null;
// }

// // ═══════════════════════════════════════════════════════════
// // GET - List (AB column = filled AND AD column = Partial)
// // ═══════════════════════════════════════════════════════════
// router.get('/CPPayment', async (req, res) => {
//   try {
//     const [fmsRes, cpMap] = await Promise.all([
//       sheets.spreadsheets.values.get({
//         spreadsheetId,
//         range: 'Posseion_FMS!A7:AM',
//       }),
//       getChannelPartnerMap(),
//     ]);

//     const rows = fmsRes.data.values || [];
//     if (rows.length === 0) {
//       return res.status(404).json({ success: false, message: 'No data found' });
//     }

//     const data = rows
//       .slice(1)
//       .map((row, index) => ({ originalRowIndex: index + 8, row }))
//       .filter(({ row }) => {
//         // 1️⃣ AB column (index 27) filled hona chahiye
//         const abValue = (row[27] || '').toString().trim();
//         if (!abValue) return false;

//         // 2️⃣ AD column (index 29) = Partial
//         const status = (row[29] || '').toString().trim().toLowerCase();
//         return status === 'partial'|| ' ' ;
//       })
//       .map(({ row, originalRowIndex }) => {
//         const id            = row[1]  || '';
//         const applicantName = row[2]  || '';
//         const unitCode      = row[11] || '';
//         const basicPrice    = row[12] || ''; // M column (Basic Price after Discount)
//         const cpNameFromFMS = row[31] || ''; // AF

//         const cpData = findCPData(cpMap, id, unitCode, applicantName, cpNameFromFMS);

//         // Fixed Commission % from Channel Partner sheet (G) or fallback AJ
//         const fixedCommissionPercent = cpData?.commissionPercent || row[35] || '';
//         const basicPriceNum = parseFloat((basicPrice || '0').toString().replace(/,/g, '')) || 0;
//         const percentNum    = parseFloat((fixedCommissionPercent || '0').toString().replace(/,/g, '')) || 0;

//         const calculatedTotal = percentNum > 0
//           ? Math.round((basicPriceNum * percentNum / 100) * 100) / 100
//           : parseFloat((row[33] || '0').toString().replace(/,/g, '')) || 0;

//         return {
//           rowIndex:                originalRowIndex,
//           applicationDate:         row[0]  || '',
//           id,
//           applicantName,
//           contact:                 row[3]  || '',
//           currentAddress:          row[4]  || '',
//           project:                 row[5]  || '',
//           product:                 row[6]  || '',
//           block:                   row[7]  || '',
//           unitNo:                  row[8]  || '',
//           unitType:                row[9]  || '',
//           size:                    row[10] || '',
//           unitCode,
//           basicPriceAfterDiscount: basicPrice,       // M
//           agreementValue:          row[13] || '',    // N
//           unitSoldThrough:         row[14] || '',
//           abColumn:                row[27] || '',    // AB
//           date:                    row[19] || '',
//           Status:                  row[29] || '',    // AD
//           Channel_Partner_Name:    cpData?.cpName || cpNameFromFMS || '',
//           CP_Contact:              cpData?.cpContact || row[32] || '',
//           Commission_Percent:      fixedCommissionPercent, // G Column % (Fixed)
//           Total_Amount_to_be_Paid: calculatedTotal,  // Total Commission Amount
//           Paid_Amount:             row[34] || '',    // AI
//           Percent_of_Basic_Price:  fixedCommissionPercent, // AJ Column
//           Upload_Douc:             row[36] || '',    // AK
//           Photo:                   row[37] || '',    // AL
//           Remarks:                 row[38] || '',    // AM
//         };
//       });

//     return res.status(200).json({
//       success: true,
//       message: 'Records fetched successfully',
//       totalRecords: data.length,
//       data,
//     });
//   } catch (error) {
//     console.error('Error fetching data:', error.message);
//     return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
//   }
// });

// // ═══════════════════════════════════════════════════════════
// // POST - Payment Update
// // ═══════════════════════════════════════════════════════════
// router.post('/CPPayment', upload.array('documents', 10), async (req, res) => {
//   try {
//     const searchId = req.body.id || req.body.Id || req.body.ID || null;
//     if (!searchId) {
//       return res.status(400).json({ success: false, message: 'id is required' });
//     }

//     const result = await findRowByID(searchId);
//     if (!result) {
//       return res.status(404).json({ success: false, message: `No record found with ID: ${searchId}` });
//     }

//     const matchedRowIndex = result.rowIndex;
//     const row = result.rowData;

//     // Fixed % fetch karo Channel Partner map se
//     const cpMap  = await getChannelPartnerMap();
//     const cpData = findCPData(cpMap, row[1], row[11], row[2], row[31]);
    
//     // ✅ FIX %: Request se jo bhi aaye, baseline FIXED % (Channel Partner sheet G) hi rahega
//     const fixedPercent = cpData?.commissionPercent || req.body.percentOfBasicPrice || row[35] || '';

//     // Inputs
//     const rawStatus  = req.body.Status || req.body.status || '';
//     const payingNow  = parseFloat((req.body.amountToBePaid || req.body.Amount_to_be_Paid || '0').toString().replace(/,/g, '')) || 0;
//     const rawRemarks = req.body.Remarks || req.body.remarks || '';
//     const rawDocUrl  = req.body.Upload_Douc || req.body.uploadDouc || '';
//     const rawPhotoUrl= req.body.Photo || req.body.photo || '';

//     // Existing
//     const existingStatus  = row[29] || '';
//     const existingPaidAmt = parseFloat((row[34] || '0').toString().replace(/,/g, '')) || 0; // AI
//     const existingDocUrl  = row[36] || '';
//     const existingPhotoUrl= row[37] || '';
//     const basicPrice      = row[12] || ''; // M
//     const totalToBePaid   = row[33] || ''; // AH

//     const status          = rawStatus || existingStatus;
//     const newTotalPaidAmt = existingPaidAmt + payingNow; // Plus (+)
//     const remarks         = rawRemarks;

//     let uploadDocUrl = rawDocUrl   || existingDocUrl;
//     let photoUrl     = rawPhotoUrl || existingPhotoUrl;
//     let uploadedFiles = [];

//     // File Uploads
//     if (req.files && req.files.length > 0) {
//       try {
//         uploadedFiles = await uploadMultipleToDrive(req.files);

//         const docFiles = uploadedFiles.filter((f) => !f.fileType.includes('image'));
//         const photoFiles = uploadedFiles.filter((f) => f.fileType.includes('image'));

//         if (docFiles.length > 0) {
//           const docUrls = docFiles.map((f) => f.url).join(' , ');
//           uploadDocUrl = uploadDocUrl ? `${uploadDocUrl} , ${docUrls}` : docUrls;
//         }
//         if (photoFiles.length > 0) {
//           const photoUrls = photoFiles.map((f) => f.url).join(' , ');
//           photoUrl = photoUrl ? `${photoUrl} , ${photoUrls}` : photoUrls;
//         }
//       } catch (driveError) {
//         return res.status(500).json({
//           success: false,
//           message: 'File upload to Google Drive failed',
//           error: driveError.message,
//         });
//       }
//     }

//     // 1️⃣ LEDGER ENTRY ("Channel partner Payment" Sheet)
//     // N Column (index 13) me FIXED % (e.g. 2) hi jayega!
//     const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
//     const ledgerRow = [
//       timestamp,                                // Timestamp
//       row[1]  || '',                            // ID
//       row[2]  || '',                            // Applicant Name
//       row[3]  || '',                            // Contact
//       row[5]  || '',                            // Project
//       row[6]  || '',                            // Product
//       row[8]  || '',                            // Unit No
//       row[11] || '',                            // Unit Code
//       basicPrice,                               // Basic Price after Discount (M)
//       row[13] || '',                            // Agreement Value (N)
//       cpData?.cpName || row[31] || '',          // CP Name
//       cpData?.cpContact || row[32] || '',       // CP Contact
//       totalToBePaid,                            // Total Amount to be Paid (AH)
//       fixedPercent,                             // ✅ Percent of Basic Price (N Col) -> FIXED (e.g., 2)
//       payingNow,                                // Actual Amount (Abhi jo pay kiya)
//       status,                                   // Status
//       remarks,                                  // Remark
//       photoUrl || uploadDocUrl || '',           // Photo/Doc
//     ];

//     await sheets.spreadsheets.values.append({
//       spreadsheetId,
//       range: 'Channel partner Payment!A:R',
//       valueInputOption: 'USER_ENTERED',
//       requestBody: { values: [ledgerRow] },
//     });

//     // 2️⃣ POSSEION_FMS UPDATE
//     // AD = Status
//     await sheets.spreadsheets.values.update({
//       spreadsheetId,
//       range: `Posseion_FMS!AD${matchedRowIndex}`,
//       valueInputOption: 'USER_ENTERED',
//       requestBody: { values: [[status]] },
//     });

//     // AI:AM = Paid Amount (+), AJ = Fixed %, AK = Doc, AL = Photo, AM = Remarks
//     await sheets.spreadsheets.values.update({
//       spreadsheetId,
//       range: `Posseion_FMS!AI${matchedRowIndex}:AM${matchedRowIndex}`,
//       valueInputOption: 'USER_ENTERED',
//       requestBody: {
//         values: [[
//           newTotalPaidAmt, // AI - Paid Amount
//           fixedPercent,    // ✅ AJ - Percent of Basic Price -> FIXED (e.g., 2)
//           uploadDocUrl,    // AK - Doc
//           photoUrl,        // AL - Photo
//           remarks,         // AM - Remarks
//         ]],
//       },
//     });

//     return res.status(200).json({
//       success: true,
//       message: 'Payment recorded successfully!',
//       data: {
//         id: searchId,
//         payingNow,
//         totalPaidTillNow: newTotalPaidAmt,
//         fixedPercent,
//         status,
//       },
//     });
//   } catch (error) {
//     console.error('Error updating data:', error.message);
//     return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
//   }
// });

// module.exports = router;




const express = require('express');
const multer = require('multer');
const stream = require('stream');
const { sheets, drive, spreadsheetId } = require('../../config/googleSheet');
const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

// ─── Drive Upload Helper ─────────────────────────────────────
async function uploadMultipleToDrive(files) {
  const urls = [];
  for (const file of files) {
    const bufferStream = new stream.PassThrough();
    bufferStream.end(file.buffer);

    const response = await drive.files.create({
      requestBody: {
        name: `${Date.now()}_${file.originalname}`,
        mimeType: file.mimetype,
        parents: [process.env.GOOGLE_DRIVE_FOLDER_ID],
      },
      media: { mimeType: file.mimetype, body: bufferStream },
      fields: 'id, webViewLink, webContentLink',
      supportsAllDrives: true,
      supportsTeamDrives: true,
    });

    await drive.permissions.create({
      fileId: response.data.id,
      requestBody: { role: 'reader', type: 'anyone' },
      supportsAllDrives: true,
    });

    urls.push({
      fileName: file.originalname,
      fileType: file.mimetype,
      fileSize: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
      url: `https://drive.google.com/file/d/${response.data.id}/view`,
    });
  }
  return urls;
}


async function findRowByID(searchId) {
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Posseion_FMS!A7:AM',
  });

  const rows = response.data.values || [];
  if (rows.length === 0) return null;

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const id = (row[1] || '').toString().trim();
    if (id === searchId.toString().trim()) {
      return { rowIndex: i + 7, rowData: row };
    }
  }
  return null;
}



// ─── Channel Partner Map ────
async function getChannelPartnerMap() {
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Channel Partner!A2:H',
  });

  const rows = response.data.values || [];
  const map = {};

  for (const row of rows) {
    const bookingId  = (row[1] || '').toString().trim().toLowerCase();
    const unitCode   = (row[2] || '').toString().trim().toLowerCase();
    const customer   = (row[3] || '').toString().trim().toLowerCase();
    const cpName     = (row[4] || '').toString().trim().toLowerCase();
    const cpContact  = (row[5] || '').toString().trim();
    const percent    = (row[6] || '').toString().trim(); // G column
    const commAmount = (row[7] || '').toString().trim();

    if (!bookingId) continue;

    const data = {
      commissionPercent: percent,
      commissionAmount: commAmount,
      cpName: row[4] || '',
      cpContact,
    };

    map[`${bookingId}|${unitCode}|${customer}|${cpName}`] = data;
    if (!map[`${bookingId}|${unitCode}`]) map[`${bookingId}|${unitCode}`] = data;
    if (!map[bookingId]) map[bookingId] = data;
  }

  return map;
}

function findCPData(map, id, unitCode, customerName, cpName) {
  const a = (id || '').toString().trim().toLowerCase();
  const b = (unitCode || '').toString().trim().toLowerCase();
  const c = (customerName || '').toString().trim().toLowerCase();
  const d = (cpName || '').toString().trim().toLowerCase();

  if (map[`${a}|${b}|${c}|${d}`]) return map[`${a}|${b}|${c}|${d}`];
  if (map[`${a}|${b}`]) return map[`${a}|${b}`];
  if (map[a]) return map[a];
  return null;
}

// ═══════════════════════════════════════════════════════════
// GET - List
// ═══════════════════════════════════════════════════════════
router.get('/CPPayment', async (req, res) => {
  try {
    const [fmsRes, cpMap] = await Promise.all([
      sheets.spreadsheets.values.get({
        spreadsheetId,
        range: 'Posseion_FMS!A7:AM',
      }),
      getChannelPartnerMap(),
    ]);

    const rows = fmsRes.data.values || [];
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'No data found' });
    }

    const data = rows
      .slice(1)
      .map((row, index) => ({ originalRowIndex: index + 8, row }))
    .filter(({ row }) => {
  const abValue = (row[27] || '').toString().trim();
  if (!abValue) return false;

  const status = (row[29] || '').toString().trim().toLowerCase();
  
  // Agar status 'done' hai toh reject ho jayega (false return karega)
  // Baaki saara data (partial, blank, ya koi aur status) fetch ho jayega
  return status !== 'done';
})
      .map(({ row, originalRowIndex }) => {
        const id            = row[1]  || '';
        const applicantName = row[2]  || '';
        const unitCode      = row[11] || '';
        const basicPrice    = row[12] || ''; 
        const cpNameFromFMS = row[31] || ''; 

        const cpData = findCPData(cpMap, id, unitCode, applicantName, cpNameFromFMS);

        // Prefer values already saved in FMS over CP sheet if they exist
        const savedTotalAmount = row[33] || ''; // AH
        const savedPercent = row[35] || ''; // AJ

        const fixedCommissionPercent = savedPercent || cpData?.commissionPercent || '';
        const basicPriceNum = parseFloat((basicPrice || '0').toString().replace(/,/g, '')) || 0;
        const percentNum    = parseFloat((fixedCommissionPercent || '0').toString().replace(/,/g, '')) || 0;

        const calculatedTotal = savedTotalAmount 
          ? parseFloat((savedTotalAmount || '0').toString().replace(/,/g, ''))
          : (percentNum > 0 ? Math.round((basicPriceNum * percentNum / 100) * 100) / 100 : 0);

        return {
          rowIndex:                originalRowIndex,
          applicationDate:         row[0]  || '',
          id,
          applicantName,
          contact:                 row[3]  || '',
          currentAddress:          row[4]  || '',
          project:                 row[5]  || '',
          product:                 row[6]  || '',
          block:                   row[7]  || '',
          unitNo:                  row[8]  || '',
          unitType:                row[9]  || '',
          size:                    row[10] || '',
          unitCode,
          basicPriceAfterDiscount: basicPrice,       
          agreementValue:          row[13] || '',    
          unitSoldThrough:         row[14] || '',
          abColumn:                row[27] || '',    
          date:                    row[19] || '',
          Status:                  row[29] || '',    
          Channel_Partner_Name:    cpData?.cpName || cpNameFromFMS || '',
          CP_Contact:              cpData?.cpContact || row[32] || '',
          Commission_Percent:      fixedCommissionPercent, 
          Total_Amount_to_be_Paid: calculatedTotal,  
          Paid_Amount:             row[34] || '',    
          Percent_of_Basic_Price:  fixedCommissionPercent, 
          Upload_Douc:             row[36] || '',    
          Photo:                   row[37] || '',    
          Remarks:                 row[38] || '',    
        };
      });

    return res.status(200).json({
      success: true,
      message: 'Records fetched successfully',
      totalRecords: data.length,
      data,
    });
  } catch (error) {
    console.error('Error fetching data:', error.message);
    return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
  }
});

// ═══════════════════════════════════════════════════════════
// POST - Payment Update
// ═══════════════════════════════════════════════════════════
// router.post('/CPPayment', upload.array('documents', 10), async (req, res) => {
//   try {
//     const searchId = req.body.id || req.body.Id || req.body.ID || null;
//     if (!searchId) {
//       return res.status(400).json({ success: false, message: 'id is required' });
//     }

//     const result = await findRowByID(searchId);
//     if (!result) {
//       return res.status(404).json({ success: false, message: `No record found with ID: ${searchId}` });
//     }

//     const matchedRowIndex = result.rowIndex;
//     const row = result.rowData;

//     const cpMap  = await getChannelPartnerMap();
//     const cpData = findCPData(cpMap, row[1], row[11], row[2], row[31]);
    
//     // ✅ Use values sent from frontend (new Total and new Percent)
//     const newPercent = req.body.percentOfBasicPrice || cpData?.commissionPercent || row[35] || '';
//     const newTotalAmount = req.body.totalAmount || row[33] || '';

//     // Inputs
//     const rawStatus  = req.body.Status || req.body.status || '';
//     const payingNow  = parseFloat((req.body.amountToBePaid || req.body.Amount_to_be_Paid || '0').toString().replace(/,/g, '')) || 0;
//     const rawRemarks = req.body.Remarks || req.body.remarks || '';
//     const rawDocUrl  = req.body.Upload_Douc || req.body.uploadDouc || '';
//     const rawPhotoUrl= req.body.Photo || req.body.photo || '';

//     // Existing
//     const existingStatus  = row[29] || '';
//     const existingPaidAmt = parseFloat((row[34] || '0').toString().replace(/,/g, '')) || 0; 
//     const existingDocUrl  = row[36] || '';
//     const existingPhotoUrl= row[37] || '';
//     const basicPrice      = row[12] || ''; 

//     const status          = rawStatus || existingStatus;
//     const newTotalPaidAmt = existingPaidAmt + payingNow; 
//     const remarks         = rawRemarks;

//     let uploadDocUrl = rawDocUrl   || existingDocUrl;
//     let photoUrl     = rawPhotoUrl || existingPhotoUrl;
//     let uploadedFiles = [];

//     // File Uploads
//     if (req.files && req.files.length > 0) {
//       try {
//         uploadedFiles = await uploadMultipleToDrive(req.files);

//         const docFiles = uploadedFiles.filter((f) => !f.fileType.includes('image'));
//         const photoFiles = uploadedFiles.filter((f) => f.fileType.includes('image'));

//         if (docFiles.length > 0) {
//           const docUrls = docFiles.map((f) => f.url).join(' , ');
//           uploadDocUrl = uploadDocUrl ? `${uploadDocUrl} , ${docUrls}` : docUrls;
//         }
//         if (photoFiles.length > 0) {
//           const photoUrls = photoFiles.map((f) => f.url).join(' , ');
//           photoUrl = photoUrl ? `${photoUrl} , ${photoUrls}` : photoUrls;
//         }
//       } catch (driveError) {
//         return res.status(500).json({
//           success: false,
//           message: 'File upload to Google Drive failed',
//           error: driveError.message,
//         });
//       }
//     }

//     // 1️⃣ LEDGER ENTRY ("Channel partner Payment" Sheet)
//     const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
//     const ledgerRow = [
//       timestamp,                                
//       row[1]  || '',                            
//       row[2]  || '',                            
//       row[3]  || '',                            
//       row[5]  || '',                            
//       row[6]  || '',                            
//       row[8]  || '',                            
//       row[11] || '',                            
//       basicPrice,                               
//       row[13] || '',                            
//       cpData?.cpName || row[31] || '',          
//       cpData?.cpContact || row[32] || '',       
//       newTotalAmount,                           // ✅ Updated Total Amount
//       newPercent,                               // ✅ Updated Dynamic Percent
//       payingNow,                                
//       status,                                   
//       remarks,                                  
//       photoUrl || uploadDocUrl || '',           
//     ];

//     await sheets.spreadsheets.values.append({
//       spreadsheetId,
//       range: 'Channel partner Payment!A:R',
//       valueInputOption: 'USER_ENTERED',
//       requestBody: { values: [ledgerRow] },
//     });

//     // 2️⃣ POSSEION_FMS UPDATE (Status)
//     await sheets.spreadsheets.values.update({
//       spreadsheetId,
//       range: `Posseion_FMS!AD${matchedRowIndex}`,
//       valueInputOption: 'USER_ENTERED',
//       requestBody: { values: [[status]] },
//     });

//     // ✅ POSSEION_FMS UPDATE (AH to AM) - Includes Total Amount now!
//     await sheets.spreadsheets.values.update({
//       spreadsheetId,
//       range: `Posseion_FMS!AH${matchedRowIndex}:AM${matchedRowIndex}`,
//       valueInputOption: 'USER_ENTERED',
//       requestBody: {
//         values: [[
//           newTotalAmount,  // AH - Total Amount to be Paid
//           newTotalPaidAmt, // AI - Paid Amount
//           newPercent,      // AJ - Percent of Basic Price
//           uploadDocUrl,    // AK - Doc
//           photoUrl,        // AL - Photo
//           remarks,         // AM - Remarks
//         ]],
//       },
//     });

//     return res.status(200).json({
//       success: true,
//       message: 'Payment recorded successfully!',
//       data: {
//         id: searchId,
//         payingNow,
//         totalPaidTillNow: newTotalPaidAmt,
//         newTotalAmount,
//         newPercent,
//         status,
//       },
//     });
//   } catch (error) {
//     console.error('Error updating data:', error.message);
//     return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
//   }
// });



// ═══════════════════════════════════════════════════════════
// POST - Payment Update
// ═══════════════════════════════════════════════════════════

// router.post('/CPPayment', upload.array('documents', 10), async (req, res) => {
//   try {
//     const searchId = req.body.id || req.body.Id || req.body.ID || null;
//     if (!searchId) {
//       return res.status(400).json({ success: false, message: 'id is required' });
//     }

//     const result = await findRowByID(searchId);
//     if (!result) {
//       return res.status(404).json({ success: false, message: `No record found with ID: ${searchId}` });
//     }

//     const matchedRowIndex = result.rowIndex;
//     const row = result.rowData;

//     const cpMap  = await getChannelPartnerMap();
//     const cpData = findCPData(cpMap, row[1], row[11], row[2], row[31]);
    
//     // ✅ Frontend se aayi hui nayi values yaha accept ho rahi hain
//     const newTotalAmount = req.body.totalAmount || row[33] || '';
//     const newPercent = req.body.percentOfBasicPrice || row[35] || cpData?.commissionPercent || '';

//     // Inputs
//     const rawStatus  = req.body.Status || req.body.status || '';
//     const payingNow  = parseFloat((req.body.amountToBePaid || req.body.Amount_to_be_Paid || '0').toString().replace(/,/g, '')) || 0;
//     const rawRemarks = req.body.Remarks || req.body.remarks || '';
//     const rawDocUrl  = req.body.Upload_Douc || req.body.uploadDouc || '';
//     const rawPhotoUrl= req.body.Photo || req.body.photo || '';

//     // Existing
//     const existingStatus  = row[29] || '';
//     const existingPaidAmt = parseFloat((row[34] || '0').toString().replace(/,/g, '')) || 0; 
//     const existingDocUrl  = row[36] || '';
//     const existingPhotoUrl= row[37] || '';
//     const basicPrice      = row[12] || ''; 

//     const status          = rawStatus || existingStatus;
//     const newTotalPaidAmt = existingPaidAmt + payingNow; 
//     const remarks         = rawRemarks;

//     let uploadDocUrl = rawDocUrl   || existingDocUrl;
//     let photoUrl     = rawPhotoUrl || existingPhotoUrl;
//     let uploadedFiles = [];

//     // File Uploads
//     if (req.files && req.files.length > 0) {
//       try {
//         uploadedFiles = await uploadMultipleToDrive(req.files);

//         const docFiles = uploadedFiles.filter((f) => !f.fileType.includes('image'));
//         const photoFiles = uploadedFiles.filter((f) => f.fileType.includes('image'));

//         if (docFiles.length > 0) {
//           const docUrls = docFiles.map((f) => f.url).join(' , ');
//           uploadDocUrl = uploadDocUrl ? `${uploadDocUrl} , ${docUrls}` : docUrls;
//         }
//         if (photoFiles.length > 0) {
//           const photoUrls = photoFiles.map((f) => f.url).join(' , ');
//           photoUrl = photoUrl ? `${photoUrl} , ${photoUrls}` : photoUrls;
//         }
//       } catch (driveError) {
//         return res.status(500).json({
//           success: false,
//           message: 'File upload to Google Drive failed',
//           error: driveError.message,
//         });
//       }
//     }

//     // 1️⃣ LEDGER ENTRY ("Channel partner Payment" Sheet) me update
//     const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
//     const ledgerRow = [
//       timestamp,                                
//       row[1]  || '',                            
//       row[2]  || '',                            
//       row[3]  || '',                            
//       row[5]  || '',                            
//       row[6]  || '',                            
//       row[8]  || '',                            
//       row[11] || '',                            
//       basicPrice,                               
//       row[13] || '',                            
//       cpData?.cpName || row[31] || '',          
//       cpData?.cpContact || row[32] || '',       
//       newTotalAmount,     // ✅ 13th Col: Ledger me Naya Total Amount jayega
//       newPercent,         // ✅ 14th Col: Ledger me Naya Percentage jayega
//       payingNow,                                
//       status,                                   
//       remarks,                                  
//       photoUrl || uploadDocUrl || '',           
//     ];

//     await sheets.spreadsheets.values.append({
//       spreadsheetId,
//       range: 'Channel partner Payment!A:R',
//       valueInputOption: 'USER_ENTERED',
//       requestBody: { values: [ledgerRow] },
//     });

//     // 2️⃣ POSSEION_FMS UPDATE (Status - AD)
//     await sheets.spreadsheets.values.update({
//       spreadsheetId,
//       range: `Posseion_FMS!AD${matchedRowIndex}`,
//       valueInputOption: 'USER_ENTERED',
//       requestBody: { values: [[status]] },
//     });

//     // 3️⃣ POSSEION_FMS UPDATE (AH se AM tak) - ✅ Yaha pe Main Sheet me save hoga
//     await sheets.spreadsheets.values.update({
//       spreadsheetId,
//       range: `Posseion_FMS!AH${matchedRowIndex}:AM${matchedRowIndex}`,
//       valueInputOption: 'USER_ENTERED',
//       requestBody: {
//         values: [[
//           newTotalAmount,  // ✅ AH - Total Amount to be Paid
//           newTotalPaidAmt, // AI - Paid Amount
//           newPercent,      // ✅ AJ - Percent of Basic Price
//           uploadDocUrl,    // AK - Doc
//           photoUrl,        // AL - Photo
//           remarks,         // AM - Remarks
//         ]],
//       },
//     });

//     return res.status(200).json({
//       success: true,
//       message: 'Payment & Amounts updated successfully!',
//       data: {
//         id: searchId,
//         newTotalAmount,
//         newPercent,
//       },
//     });
//   } catch (error) {
//     console.error('Error updating data:', error.message);
//     return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
//   }
// });



router.post('/CPPayment', upload.array('documents', 10), async (req, res) => {
  try {
    const searchId = req.body.id || req.body.Id || req.body.ID || null;
    if (!searchId) {
      return res.status(400).json({ success: false, message: 'id is required' });
    }

    const result = await findRowByID(searchId);
    if (!result) {
      return res.status(404).json({ success: false, message: `No record found with ID: ${searchId}` });
    }

    const matchedRowIndex = result.rowIndex;
    const row = result.rowData;

    const cpMap  = await getChannelPartnerMap();
    const cpData = findCPData(cpMap, row[1], row[11], row[2], row[31]);

    // ✅✅ FRONTEND se aaya naya Total + naya % (edit ke baad)
    // Agar frontend se aaya hai to WAHI use karo, CP sheet wala mat lo
    const hasNewTotal = req.body.totalAmount !== undefined && req.body.totalAmount !== '';
    const hasNewPercent = req.body.percentOfBasicPrice !== undefined && req.body.percentOfBasicPrice !== '';

    const newTotalAmount = hasNewTotal
      ? req.body.totalAmount
      : (row[33] || '');

    const newPercent = hasNewPercent
      ? req.body.percentOfBasicPrice          // ✅ edited/auto %
      : (row[35] || cpData?.commissionPercent || ''); // fallback only

    const rawStatus   = req.body.Status || req.body.status || '';
    const payingNow   = parseFloat((req.body.amountToBePaid || req.body.Amount_to_be_Paid || '0').toString().replace(/,/g, '')) || 0;
    const rawRemarks  = req.body.Remarks || req.body.remarks || '';
    const rawDocUrl   = req.body.Upload_Douc || req.body.uploadDouc || '';
    const rawPhotoUrl = req.body.Photo || req.body.photo || '';

    const existingStatus   = row[29] || '';
    const existingPaidAmt  = parseFloat((row[34] || '0').toString().replace(/,/g, '')) || 0;
    const existingDocUrl   = row[36] || '';
    const existingPhotoUrl = row[37] || '';
    const basicPrice       = row[12] || '';

    const status          = rawStatus || existingStatus;
    const newTotalPaidAmt = existingPaidAmt + payingNow;
    const remarks         = rawRemarks;

    let uploadDocUrl = rawDocUrl || existingDocUrl;
    let photoUrl     = rawPhotoUrl || existingPhotoUrl;

    // File Uploads
    if (req.files && req.files.length > 0) {
      try {
        const uploadedFiles = await uploadMultipleToDrive(req.files);
        const docFiles = uploadedFiles.filter((f) => !f.fileType.includes('image'));
        const photoFiles = uploadedFiles.filter((f) => f.fileType.includes('image'));

        if (docFiles.length > 0) {
          const docUrls = docFiles.map((f) => f.url).join(' , ');
          uploadDocUrl = uploadDocUrl ? `${uploadDocUrl} , ${docUrls}` : docUrls;
        }
        if (photoFiles.length > 0) {
          const photoUrls = photoFiles.map((f) => f.url).join(' , ');
          photoUrl = photoUrl ? `${photoUrl} , ${photoUrls}` : photoUrls;
        }
      } catch (driveError) {
        return res.status(500).json({
          success: false,
          message: 'File upload to Google Drive failed',
          error: driveError.message,
        });
      }
    }

    // 1️⃣ LEDGER — Channel partner Payment sheet
    // N column = Percent of Basic Price  → newPercent
    const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    const ledgerRow = [
      timestamp,                               // A
      row[1]  || '',                           // B ID
      row[2]  || '',                           // C Applicant
      row[3]  || '',                           // D Contact
      row[5]  || '',                           // E Project
      row[6]  || '',                           // F Product
      row[8]  || '',                           // G Unit No
      row[11] || '',                           // H Unit Code
      basicPrice,                              // I Basic Price
      row[13] || '',                           // J Agreement Value
      cpData?.cpName || row[31] || '',         // K CP Name
      cpData?.cpContact || row[32] || '',      // L CP Contact
      newTotalAmount,                          // M Total Amount  ✅
      newPercent,                              // N Percent of Basic Price ✅ EDITED %
      payingNow,                               // O Actual Amount
      status,                                  // P Status
      remarks,                                 // Q Remarks
      photoUrl || uploadDocUrl || '',          // R Photo/Doc
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Channel partner Payment!A:R',
      valueInputOption: 'USER_ENTERED',
      requestBody: { values: [ledgerRow] },
    });

    // 2️⃣ Status update (AD)
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `Posseion_FMS!AD${matchedRowIndex}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values: [[status]] },
    });

    // 3️⃣ Posseion_FMS — AH to AM
    // AH = Total Amount, AJ = Percent  → dono NEW values
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `Posseion_FMS!AH${matchedRowIndex}:AM${matchedRowIndex}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[
          newTotalAmount,  // AH Total Amount ✅
          newTotalPaidAmt, // AI Paid
          newPercent,      // AJ Percent of Basic Price ✅ EDITED %
          uploadDocUrl,    // AK Doc
          photoUrl,        // AL Photo
          remarks,         // AM Remarks
        ]],
      },
    });

    return res.status(200).json({
      success: true,
      message: 'Payment recorded successfully!',
      data: {
        id: searchId,
        payingNow,
        totalPaidTillNow: newTotalPaidAmt,
        newTotalAmount,
        newPercent,       // jo edit hua wahi
        status,
      },
    });
  } catch (error) {
    console.error('Error updating data:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
});

module.exports = router;