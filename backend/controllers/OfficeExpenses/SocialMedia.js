


// const express = require('express');
// const multer = require('multer');
// const stream = require('stream');
// const { sheets, drive, SocialMediaID } = require('../../config/googleSheet');
// const router = express.Router();

// // Multer setup - PDF only
// const upload = multer({
//   storage: multer.memoryStorage(),
//   limits: { fileSize: 50 * 1024 * 1024 },
//   fileFilter: (req, file, cb) => {
//     if (file.mimetype === 'application/pdf') {
//       cb(null, true);
//     } else {
//       cb(new Error('Only PDF files are allowed'), false);
//     }
//   },
// });

// // ==================== HELPER: Smart Amount Parser ====================
// const parseAmount = (val) => {
//   if (!val) return 0;
//   // Comma, Rupee symbol, space sab clean karke pure number nikalna
//   const clean = val.toString().replace(/[^0-9.-]/g, '');
//   const num = parseFloat(clean);
//   return isNaN(num) ? 0 : num;
// };

// // ==================== HELPER: Upload PDF to Drive ====================
// async function uploadToDrive(file) {
//   const bufferStream = new stream.PassThrough();
//   bufferStream.end(file.buffer);

//   const response = await drive.files.create({
//     requestBody: {
//       name: `${Date.now()}_${file.originalname}`,
//       mimeType: file.mimetype,
//       parents: [process.env.GOOGLE_DRIVE_FOLDER_ID],
//     },
//     media: {
//       mimeType: file.mimetype,
//       body: bufferStream,
//     },
//     fields: 'id',
//     supportsAllDrives: true,
//   });

//   await drive.permissions.create({
//     fileId: response.data.id,
//     requestBody: { role: 'reader', type: 'anyone' },
//     supportsAllDrives: true,
//   });

//   return `https://drive.google.com/file/d/${response.data.id}/view`;
// }

// // ==================== HELPER: Generate Sequential Bill UID ====================
// async function getNextBillUID() {
//   const response = await sheets.spreadsheets.values.get({
//     spreadsheetId: SocialMediaID,
//     range: 'EveryDayEntry!A:A',
//   });

//   const rows = response.data.values || [];

//   if (rows.length <= 1) return 'BILL-0001';

//   const lastUID = rows[rows.length - 1][0] || '';
//   const match = lastUID.match(/BILL-(\d+)/);

//   if (match) {
//     const nextNum = parseInt(match[1]) + 1;
//     return `BILL-${String(nextNum).padStart(4, '0')}`;
//   }

//   return 'BILL-0001';
// }

// // ==================== GET - Fetch All Advances ====================
// router.get('/advance', async (req, res) => {
//   try {
//     const response = await sheets.spreadsheets.values.get({
//       spreadsheetId: SocialMediaID,
//       range: 'Advance!A:T',
//     });

//     const rows = response.data.values || [];

//     if (rows.length <= 1) {
//       return res.status(200).json({
//         success: true,
//         message: 'No advance records found',
//         totalRecords: 0,
//         data: [],
//       });
//     }

//     const data = rows.slice(1).map((row, index) => {
//       // 🎯 Multi-Column Amount Detection:
//       // Index 7 = Col H (PAID_AMOUNT_5)
//       // Index 9 = Col J (BALANCE_AMOUNT_5)
//       // Index 6 = Col G (Payble_Amount_5)
//       // Index 3 = Col D (Old Schema Amount)
//       const amtH = parseAmount(row[7]);
//       const amtJ = parseAmount(row[9]);
//       const amtG = parseAmount(row[6]);
//       const amtD = parseAmount(row[3]);

//       // Jo sabse pehle valid positive number mile usko lenge
//       const finalAmount = amtH || amtJ || amtG || amtD || 0;

//       return {
//         originalRowIndex: index + 2,
//         timestamp: row[0] || '',                        // A: Timestamp
//         vendorName: row[3] || '',                       // D: Vendor_Name
//         amount: finalAmount,                            // Clean Numeric Amount
//         bankDetails: row[10] || '',                     // K: BANK_DETAILS_5
//         paymentMode: row[11] || '',                     // L: PAYMENT_MODE_5
//         paymentDetails: row[12] || '',                  // M: PAYMENT_DETAILS_5
//         date: row[13] || (row[0] ? row[0].split(' ')[0] : ''), // N: PAYMENT DATE_5
//         expHead: row[15] || 'Advance',                  // P: Exp._Head
//         projectName: row[19] || '',                     // T: Project Name
//       };
//     });

//     return res.status(200).json({
//       success: true,
//       message: 'Advance records fetched successfully',
//       totalRecords: data.length,
//       data,
//     });
//   } catch (error) {
//     console.error('Error fetching advances:', error.message);
//     return res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message,
//     });
//   }
// });

// // ==================== POST - Add New Advance ====================
// router.post('/advance', async (req, res) => {
//   try {
//     const { projectName, vendorName, amount, bankDetails, paymentMode, paymentDetails, paymentDate } = req.body;

//     if (!vendorName || !amount) {
//       return res.status(400).json({
//         success: false,
//         message: 'vendorName and amount are required',
//       });
//     }

//     const now = new Date();
//     const pad = (n) => String(n).padStart(2, '0');
//     const timestamp = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
//     const numAmount = String(amount).trim();

//     const newRow = [
//       timestamp,                               // A - Timestamp
//       '',                                      // B
//       '',                                      // C
//       String(vendorName).trim(),               // D - Vendor_Name
//       '',                                      // E
//       '',                                      // F
//       '',                                      // G
//       numAmount,                               // H - PAID_AMOUNT_5
//       '',                                      // I
//       numAmount,                               // J - BALANCE_AMOUNT_5
//       String(bankDetails || '').trim(),        // K - BANK_DETAILS_5
//       String(paymentMode || '').trim(),        // L - PAYMENT_MODE_5
//       String(paymentDetails || '').trim(),     // M - PAYMENT_DETAILS_5
//       String(paymentDate || '').trim(),        // N - PAYMENT DATE_5
//       '',                                      // O
//       'Advance',                               // P - Exp._Head
//       '',                                      // Q
//       '',                                      // R
//       '',                                      // S
//       String(projectName || '').trim(),        // T - Project Name
//     ];

//     await sheets.spreadsheets.values.append({
//       spreadsheetId: SocialMediaID,
//       range: 'Advance!A:T',
//       valueInputOption: 'USER_ENTERED',
//       insertDataOption: 'INSERT_ROWS',
//       requestBody: { values: [newRow] },
//     });

//     return res.status(200).json({
//       success: true,
//       message: `Advance of ₹${numAmount} added for ${vendorName}`,
//       data: { timestamp, vendorName, amount: parseAmount(numAmount), date: paymentDate, projectName },
//     });
//   } catch (error) {
//     console.error('Error adding advance:', error.message);
//     return res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message,
//     });
//   }
// });

// // ==================== GET - Fetch All Bills ====================
// router.get('/bill', async (req, res) => {
//   try {
//     const response = await sheets.spreadsheets.values.get({
//       spreadsheetId: SocialMediaID,
//       range: 'EveryDayEntry!A2:F',
//     });

//     const rows = response.data.values || [];

//     if (rows.length <= 1) {
//       return res.status(200).json({
//         success: true,
//         message: 'No bill records found',
//         totalRecords: 0,
//         data: [],
//       });
//     }

//     const data = rows.slice(1).map((row, index) => ({
//       originalRowIndex: index + 2,
//       uid: row[0] || '',         // A: UID
//       date: row[1] || '',        // B: Date
//       invoiceNo: row[2] || '',   // C: Invoice No
//       amount: parseAmount(row[3]), // D: Amount
//       description: row[4] || '', // E: Description
//       pdfLink: row[5] || '',     // F: PDF Link
//     }));

//     return res.status(200).json({
//       success: true,
//       message: 'Bill records fetched successfully',
//       totalRecords: data.length,
//       data,
//     });
//   } catch (error) {
//     console.error('Error fetching bills:', error.message);
//     return res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message,
//     });
//   }
// });

// // ==================== POST - Add New Bill ====================
// router.post('/bill', upload.single('invoicePdf'), async (req, res) => {
//   try {
//     const { date, invoiceNo, amount, description } = req.body;
//     const file = req.file;

//     if (!date || !invoiceNo || !amount) {
//       return res.status(400).json({
//         success: false,
//         message: 'date, invoiceNo, and amount are required',
//       });
//     }

//     const billAmount = parseAmount(amount);
//     const uid = await getNextBillUID();

//     let pdfLink = '';
//     if (file) {
//       try {
//         pdfLink = await uploadToDrive(file);
//       } catch (driveError) {
//         console.error('Drive upload error:', driveError.message);
//         return res.status(500).json({
//           success: false,
//           message: 'PDF upload to Google Drive failed',
//           error: driveError.message,
//         });
//       }
//     }

//     const newRow = [
//       uid,           // A
//       date,          // B
//       invoiceNo,     // C
//       billAmount,    // D
//       description || '', // E
//       pdfLink,       // F
//     ];

//     await sheets.spreadsheets.values.append({
//       spreadsheetId: SocialMediaID,
//       range: 'EveryDayEntry!A:F',
//       valueInputOption: 'USER_ENTERED',
//       insertDataOption: 'INSERT_ROWS',
//       requestBody: { values: [newRow] },
//     });

//     return res.status(200).json({
//       success: true,
//       message: `Bill ₹${billAmount} added successfully`,
//       data: {
//         uid,
//         date,
//         invoiceNo,
//         amount: billAmount,
//         description: description || '',
//         pdfLink,
//       },
//     });
//   } catch (error) {
//     console.error('Error adding bill:', error.message);
//     return res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message,
//     });
//   }
// });

// // ==================== GET - Summary ====================
// router.get('/summary', async (req, res) => {
//   try {
//     const advResponse = await sheets.spreadsheets.values.get({
//       spreadsheetId: SocialMediaID,
//       range: 'Advance!A:T',
//     });
//     const advRows = advResponse.data.values || [];
//     let totalAdvance = 0;

//     if (advRows.length > 1) {
//       for (let i = 1; i < advRows.length; i++) {
//         const row = advRows[i];
//         const amtH = parseAmount(row[7]);
//         const amtJ = parseAmount(row[9]);
//         const amtG = parseAmount(row[6]);
//         const amtD = parseAmount(row[3]);
//         totalAdvance += (amtH || amtJ || amtG || amtD || 0);
//       }
//     }

//     const billResponse = await sheets.spreadsheets.values.get({
//       spreadsheetId: SocialMediaID,
//       range: 'EveryDayEntry!A:F',
//     });
//     const billRows = billResponse.data.values || [];
//     let totalBills = 0;

//     if (billRows.length > 1) {
//       for (let i = 1; i < billRows.length; i++) {
//         totalBills += parseAmount(billRows[i][3]);
//       }
//     }

//     return res.status(200).json({
//       success: true,
//       message: 'Summary fetched successfully',
//       data: {
//         totalAdvance,
//         totalBills,
//         remainingBalance: totalAdvance - totalBills,
//         totalAdvanceCount: advRows.length > 1 ? advRows.length - 1 : 0,
//         totalBillCount: billRows.length > 1 ? billRows.length - 1 : 0,
//       },
//     });
//   } catch (error) {
//     console.error('Error fetching summary:', error.message);
//     return res.status(500).json({
//       success: false,
//       message: 'Internal server error',
//       error: error.message,
//     });
//   }
// });

// module.exports = router;










const express = require('express');
const multer = require('multer');
const stream = require('stream');
const { sheets, drive, SocialMediaID } = require('../../config/googleSheet');
const router = express.Router();

// 🎯 Multer setup - PDF and Images Allowed (JPG, PNG, WEBP, etc.)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    // Check for PDF or Image mimetypes
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and Image files (JPG, PNG, WEBP) are allowed'), false);
    }
  },
});

// ==================== HELPER: Smart Amount Parser ====================
const parseAmount = (val) => {
  if (!val) return 0;
  const clean = val.toString().replace(/[^0-9.-]/g, '');
  const num = parseFloat(clean);
  return isNaN(num) ? 0 : num;
};

// ==================== HELPER: Upload File (PDF/Image) to Drive ====================
async function uploadToDrive(file) {
  const bufferStream = new stream.PassThrough();
  bufferStream.end(file.buffer);

  const response = await drive.files.create({
    requestBody: {
      name: `${Date.now()}_${file.originalname}`,
      mimeType: file.mimetype,
      parents: [process.env.GOOGLE_DRIVE_FOLDER_ID],
    },
    media: {
      mimeType: file.mimetype,
      body: bufferStream,
    },
    fields: 'id',
    supportsAllDrives: true,
  });

  await drive.permissions.create({
    fileId: response.data.id,
    requestBody: { role: 'reader', type: 'anyone' },
    supportsAllDrives: true,
  });

  return `https://drive.google.com/file/d/${response.data.id}/view`;
}

// ==================== HELPER: Generate Sequential Bill UID ====================
async function getNextBillUID() {
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: SocialMediaID,
    range: 'EveryDayEntry!A:A',
  });

  const rows = response.data.values || [];

  if (rows.length <= 1) return 'BILL-0001';

  const lastUID = rows[rows.length - 1][0] || '';
  const match = lastUID.match(/BILL-(\d+)/);

  if (match) {
    const nextNum = parseInt(match[1]) + 1;
    return `BILL-${String(nextNum).padStart(4, '0')}`;
  }

  return 'BILL-0001';
}

// ==================== GET - Fetch All Advances ====================
router.get('/advance', async (req, res) => {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SocialMediaID,
      range: 'Advance!A:T',
    });

    const rows = response.data.values || [];

    if (rows.length <= 1) {
      return res.status(200).json({
        success: true,
        message: 'No advance records found',
        totalRecords: 0,
        data: [],
      });
    }

    const data = rows.slice(1).map((row, index) => {
      const amtH = parseAmount(row[7]);
      const amtJ = parseAmount(row[9]);
      const amtG = parseAmount(row[6]);
      const amtD = parseAmount(row[3]);

      const finalAmount = amtH || amtJ || amtG || amtD || 0;

      return {
        originalRowIndex: index + 2,
        timestamp: row[0] || '',                        // A: Timestamp
        vendorName: row[3] || '',                       // D: Vendor_Name
        amount: finalAmount,                            // Clean Amount
        bankDetails: row[10] || '',                     // K: BANK_DETAILS_5
        paymentMode: row[11] || '',                     // L: PAYMENT_MODE_5
        paymentDetails: row[12] || '',                  // M: PAYMENT_DETAILS_5
        date: row[13] || (row[0] ? row[0].split(' ')[0] : ''), // N: PAYMENT DATE_5
        expHead: row[15] || 'Advance',                  // P: Exp._Head
        projectName: row[19] || '',                     // T: Project Name
      };
    });

    return res.status(200).json({
      success: true,
      message: 'Advance records fetched successfully',
      totalRecords: data.length,
      data,
    });
  } catch (error) {
    console.error('Error fetching advances:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
});

// ==================== POST - Add New Advance ====================
router.post('/advance', async (req, res) => {
  try {
    const { projectName, vendorName, amount, bankDetails, paymentMode, paymentDetails, paymentDate } = req.body;

    if (!vendorName || !amount) {
      return res.status(400).json({
        success: false,
        message: 'vendorName and amount are required',
      });
    }

    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const timestamp = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const numAmount = String(amount).trim();

    const newRow = [
      timestamp,                               // A - Timestamp
      '',                                      // B
      '',                                      // C
      String(vendorName).trim(),               // D - Vendor_Name
      '',                                      // E
      '',                                      // F
      '',                                      // G
      numAmount,                               // H - PAID_AMOUNT_5
      '',                                      // I
      numAmount,                               // J - BALANCE_AMOUNT_5
      String(bankDetails || '').trim(),        // K - BANK_DETAILS_5
      String(paymentMode || '').trim(),        // L - PAYMENT_MODE_5
      String(paymentDetails || '').trim(),     // M - PAYMENT_DETAILS_5
      String(paymentDate || '').trim(),        // N - PAYMENT DATE_5
      '',                                      // O
      'Advance',                               // P - Exp._Head
      '',                                      // Q
      '',                                      // R
      '',                                      // S
      String(projectName || '').trim(),        // T - Project Name
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId: SocialMediaID,
      range: 'Advance!A:T',
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values: [newRow] },
    });

    return res.status(200).json({
      success: true,
      message: `Advance of ₹${numAmount} added for ${vendorName}`,
      data: { timestamp, vendorName, amount: parseAmount(numAmount), date: paymentDate, projectName },
    });
  } catch (error) {
    console.error('Error adding advance:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
});

// ==================== GET - Fetch All Bills ====================
router.get('/bill', async (req, res) => {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SocialMediaID,
      range: 'EveryDayEntry!A2:F',
    });

    const rows = response.data.values || [];

    if (rows.length <= 1) {
      return res.status(200).json({
        success: true,
        message: 'No bill records found',
        totalRecords: 0,
        data: [],
      });
    }

    const data = rows.slice(1).map((row, index) => ({
      originalRowIndex: index + 2,
      uid: row[0] || '',         // A: UID
      date: row[1] || '',        // B: Date
      invoiceNo: row[2] || '',   // C: Invoice No
      amount: parseAmount(row[3]), // D: Amount
      description: row[4] || '', // E: Description
      pdfLink: row[5] || '',     // F: File Link
    }));

    return res.status(200).json({
      success: true,
      message: 'Bill records fetched successfully',
      totalRecords: data.length,
      data,
    });
  } catch (error) {
    console.error('Error fetching bills:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
});

// ==================== POST - Add New Bill (PDF or Image) ====================
router.post('/bill', upload.single('invoicePdf'), async (req, res) => {
  try {
    const { date, invoiceNo, amount, description } = req.body;
    const file = req.file;

    if (!date || !invoiceNo || !amount) {
      return res.status(400).json({
        success: false,
        message: 'date, invoiceNo, and amount are required',
      });
    }

    const billAmount = parseAmount(amount);
    const uid = await getNextBillUID();

    let pdfLink = '';
    if (file) {
      try {
        pdfLink = await uploadToDrive(file);
      } catch (driveError) {
        console.error('Drive upload error:', driveError.message);
        return res.status(500).json({
          success: false,
          message: 'File upload to Google Drive failed',
          error: driveError.message,
        });
      }
    }

    const newRow = [
      uid,           // A
      date,          // B
      invoiceNo,     // C
      billAmount,    // D
      description || '', // E
      pdfLink,       // F
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId: SocialMediaID,
      range: 'EveryDayEntry!A:F',
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values: [newRow] },
    });

    return res.status(200).json({
      success: true,
      message: `Bill ₹${billAmount} added successfully`,
      data: {
        uid,
        date,
        invoiceNo,
        amount: billAmount,
        description: description || '',
        pdfLink,
      },
    });
  } catch (error) {
    console.error('Error adding bill:', error.message);
    return res.status(500).json({
      success: false,
      message: error.message || 'Internal server error',
      error: error.message,
    });
  }
});

// ==================== GET - Summary ====================
router.get('/summary', async (req, res) => {
  try {
    const advResponse = await sheets.spreadsheets.values.get({
      spreadsheetId: SocialMediaID,
      range: 'Advance!A:T',
    });
    const advRows = advResponse.data.values || [];
    let totalAdvance = 0;

    if (advRows.length > 1) {
      for (let i = 1; i < advRows.length; i++) {
        const row = advRows[i];
        const amtH = parseAmount(row[7]);
        const amtJ = parseAmount(row[9]);
        const amtG = parseAmount(row[6]);
        const amtD = parseAmount(row[3]);
        totalAdvance += (amtH || amtJ || amtG || amtD || 0);
      }
    }

    const billResponse = await sheets.spreadsheets.values.get({
      spreadsheetId: SocialMediaID,
      range: 'EveryDayEntry!A:F',
    });
    const billRows = billResponse.data.values || [];
    let totalBills = 0;

    if (billRows.length > 1) {
      for (let i = 1; i < billRows.length; i++) {
        totalBills += parseAmount(billRows[i][3]);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Summary fetched successfully',
      data: {
        totalAdvance,
        totalBills,
        remainingBalance: totalAdvance - totalBills,
        totalAdvanceCount: advRows.length > 1 ? advRows.length - 1 : 0,
        totalBillCount: billRows.length > 1 ? billRows.length - 1 : 0,
      },
    });
  } catch (error) {
    console.error('Error fetching summary:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
});

module.exports = router;