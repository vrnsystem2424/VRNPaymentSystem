const express = require('express');
const multer = require('multer');
const stream = require('stream');
const { sheets, drive, SocialMediaID } = require('../../config/googleSheet');
const router = express.Router();

// Multer setup - PDF only
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
});

// ==================== HELPER: Upload PDF to Drive ====================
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

// ==================== HELPER: Generate Advance UID ====================
function generateAdvanceUID() {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ADV-${timestamp}-${random}`;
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
      range: 'Advance!A:G',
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

    const data = rows.slice(1).map((row, index) => ({
      originalRowIndex: index + 2,
      uid: row[0] || '',
      date: row[1] || '',
      vendorName: row[2] || '',
      amount: row[3] || '0',
      month: row[4] || '',
      paymentMode: row[5] || '',
      remark: row[6] || '',
    }));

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
    const { vendorName, amount, month, paymentMode, remark } = req.body;

    if (!vendorName || !amount || !month) {
      return res.status(400).json({
        success: false,
        message: 'vendorName, amount, and month are required',
      });
    }

    const uid = generateAdvanceUID();
    const date = new Date().toISOString().split('T')[0];
    const numAmount = Number(amount);

    const newRow = [
      uid,
      date,
      vendorName,
      numAmount,
      month,
      paymentMode || 'UPI',
      remark || '',
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId: SocialMediaID,
      range: 'Advance!A:G',
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values: [newRow] },
    });

    return res.status(200).json({
      success: true,
      message: `Advance of ₹${numAmount} added for ${vendorName}`,
      data: { uid, date, vendorName, amount: numAmount, month, paymentMode: paymentMode || 'UPI', remark: remark || '' },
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
      range: 'EveryDayEntry!A:F',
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
      uid: row[0] || '',
      date: row[1] || '',
      invoiceNo: row[2] || '',
      amount: row[3] || '0',
      description: row[4] || '',
      pdfLink: row[5] || '',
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

// ==================== POST - Add New Bill (No FIFO, Direct Advance Pool) ====================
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

    const billAmount = Number(amount);

    // ---- Step 1: Generate Sequential UID ----
    const uid = await getNextBillUID();

    // ---- Step 2: Upload PDF (if provided) ----
    let pdfLink = '';
    if (file) {
      try {
        pdfLink = await uploadToDrive(file);
      } catch (driveError) {
        console.error('Drive upload error:', driveError.message);
        return res.status(500).json({
          success: false,
          message: 'PDF upload to Google Drive failed',
          error: driveError.message,
        });
      }
    }

    // ---- Step 3: Save Bill (No advance deduction, just record) ----
    const newRow = [
      uid,
      date,
      invoiceNo,
      billAmount,
      description || '',
      pdfLink,
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId: SocialMediaID,
      range: 'EveryDayEntry!A:F',
      valueInputOption: 'RAW',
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
      message: 'Internal server error',
      error: error.message,
    });
  }
});

// ==================== GET - Summary ====================
router.get('/summary', async (req, res) => {
  try {
    // Total Advance
    const advResponse = await sheets.spreadsheets.values.get({
      spreadsheetId: SocialMediaID,
      range: 'Advance!A:G',
    });
    const advRows = advResponse.data.values || [];
    let totalAdvance = 0;

    if (advRows.length > 1) {
      for (let i = 1; i < advRows.length; i++) {
        totalAdvance += Number(advRows[i][3]) || 0;
      }
    }

    // Total Bills
    const billResponse = await sheets.spreadsheets.values.get({
      spreadsheetId: SocialMediaID,
      range: 'EveryDayEntry!A:F',
    });
    const billRows = billResponse.data.values || [];
    let totalBills = 0;

    if (billRows.length > 1) {
      for (let i = 1; i < billRows.length; i++) {
        totalBills += Number(billRows[i][3]) || 0;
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