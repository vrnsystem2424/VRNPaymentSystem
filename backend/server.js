

// // server.js
// const express = require('express');
// const { google } = require('googleapis');
// const { validateEnv } = require('./config/env');
// const cors = require("cors");

// const Login = require('./Router/auth');

// ///// Payment ///////
// const SchedulePayment = require('./controllers/Payment/SchedulePayment');
// const PaymentReconcilition = require('./controllers/Payment/Reconcilition');
// const Form = require('./controllers/Payment/Form');
// const Actual_Bank_In = require('./controllers/Payment/Actual_Bank_In');
// const Bank_to_bank_transfer = require('./controllers/Payment/bank_to_bank_Transfer');
// const officeForm = require('./controllers/OfficeExpenses/OfficeForm');
// const interestCharges = require('./controllers/Payment/Interest _Charges_Form');
// const socialMediaRoutes = require('./controllers/OfficeExpenses/SocialMedia');

// /////// Unit Possession ///////
// const Aggrement = require('./controllers/UnitPosseion/Aggrement');
// const Registry = require('./controllers/UnitPosseion/Registry');
// const Posesseion = require('./controllers/UnitPosseion/Posesseion');
// const CPPayment = require('./controllers/UnitPosseion/CPPayment');

// /////// Leads & Expenses ///////
// const leadsSummary = require('./controllers/Leads/LeadsSummary');
// const officeExpenses = require('./controllers/OfficeExpenses/Approvel1');
// const BillEntry = require('./controllers/OfficeExpenses/BillEntry');
// const paymentOfficeExpenses = require('./controllers/OfficeExpenses/Payment');
// const AdvanceForm = require('./controllers/OfficeExpenses/AdvanceForm');

// /////// Summary ///////
// const SummaryMain = require('./controllers/Summary/SummaryMain');

// const app = express();

// // ============================================
// // 1. CORS Configuration (Fixed & Safe) ✅
// // ============================================
// const allowedOrigins = [
//   'https://vrn-payment-system-hxrj.vercel.app',
//   'https://vrn-payment-system-six.vercel.app',
//   'http://localhost:3000',
//   'http://localhost:5173',
//   'http://localhost:5174'
// ];

// app.use(cors({
//   origin: function (origin, callback) {
//     if (!origin) return callback(null, true);
//     if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
//       return callback(null, true);
//     }
//     return callback(null, true);
//   },
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
//   allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
//   credentials: true
// }));

// // ============================================
// // 2. Body Parsing (15MB Limit)
// // ============================================
// app.use(express.json({ limit: '15mb' }));
// app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// // ============================================
// // 3. Validate Environment
// // ============================================
// validateEnv();

// // ============================================
// // 4. Routes
// // ============================================
// app.use('/api', Login);

// app.use('/api/office', officeExpenses);
// app.use('/api/office', BillEntry);
// app.use('/api/office', paymentOfficeExpenses);
// app.use('/api/office', officeForm);
// app.use('/api/office', AdvanceForm);
// app.use('/api/social-media', socialMediaRoutes);

// app.use('/api/payment', SchedulePayment);
// app.use('/api/payment', PaymentReconcilition);
// app.use('/api/payment', Form);
// app.use('/api/payment', Actual_Bank_In);
// app.use('/api/payment', Bank_to_bank_transfer);
// app.use('/api/payment', interestCharges);

// app.use('/api', leadsSummary);

// app.use('/api/UnitPosseionFMS', Aggrement);
// app.use('/api/UnitPosseionFMS', Registry);
// app.use('/api/UnitPosseionFMS', Posesseion);
// app.use('/api/UnitPosseionFMS', CPPayment);

// app.use('/apiSummary', SummaryMain);

// // ============================================
// // 5. Health Check
// // ============================================
// app.get('/', (req, res) => {
//   res.json({ 
//     message: 'FMS Backend Running!', 
//     time: new Date().toISOString() 
//   });
// });

// // ============================================
// // 6. Global Error Handler
// // ============================================
// app.use((err, req, res, next) => {
//   console.error('❌ Server Error:', err.message);
//   res.status(err.status || 500).json({
//     error: err.message || 'Internal Server Error',
//     success: false
//   });
// });

// // ============================================
// // 7. Start Server
// // ============================================
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`✅ Server running on http://localhost:${PORT}`);
// });

// module.exports = app;











// server.js
const express = require('express');
const { google } = require('googleapis');
const { validateEnv } = require('./config/env');
const cors = require("cors");

const Login = require('./Router/auth');

///// Payment ///////
const SchedulePayment = require('./controllers/Payment/SchedulePayment');
const PaymentReconcilition = require('./controllers/Payment/Reconcilition');
const Form = require('./controllers/Payment/Form');
const Actual_Bank_In = require('./controllers/Payment/Actual_Bank_In');
const Bank_to_bank_transfer = require('./controllers/Payment/bank_to_bank_Transfer');
const officeForm = require('./controllers/OfficeExpenses/OfficeForm');
const interestCharges = require('./controllers/Payment/Interest _Charges_Form');
const socialMediaRoutes = require('./controllers/OfficeExpenses/SocialMedia');

/////// Unit Possession ///////
const Aggrement = require('./controllers/UnitPosseion/Aggrement');
const Registry = require('./controllers/UnitPosseion/Registry');
const Posesseion = require('./controllers/UnitPosseion/Posesseion');
const CPPayment = require('./controllers/UnitPosseion/CPPayment');

/////// Leads & Expenses ///////
const leadsSummary = require('./controllers/Leads/LeadsSummary');
const officeExpenses = require('./controllers/OfficeExpenses/Approvel1');
const BillEntry = require('./controllers/OfficeExpenses/BillEntry');
const paymentOfficeExpenses = require('./controllers/OfficeExpenses/Payment');
const AdvanceForm = require('./controllers/OfficeExpenses/AdvanceForm');

/////// Summary ///////
const SummaryMain = require('./controllers/Summary/SummaryMain');

/////// Booking Form ///////
const BookingForm = require('./controllers/Payment/BookingForm'); // ✅ NEW

const app = express();

// ============================================
// 1. CORS Configuration (Fixed & Safe) ✅
// ============================================
const allowedOrigins = [
  'https://vrn-payment-system-hxrj.vercel.app',
  'https://vrn-payment-system-six.vercel.app',
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5174'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  credentials: true
}));

// ============================================
// 2. Body Parsing (15MB Limit)
// ============================================
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// ============================================
// 3. Validate Environment
// ============================================
validateEnv();

// ============================================
// 4. Routes
// ============================================
app.use('/api', Login);

app.use('/api/office', officeExpenses);
app.use('/api/office', BillEntry);
app.use('/api/office', paymentOfficeExpenses);
app.use('/api/office', officeForm);
app.use('/api/office', AdvanceForm);
app.use('/api/social-media', socialMediaRoutes);

app.use('/api/payment', SchedulePayment);
app.use('/api/payment', PaymentReconcilition);
app.use('/api/payment', Form);
app.use('/api/payment', Actual_Bank_In);
app.use('/api/payment', Bank_to_bank_transfer);
app.use('/api/payment', interestCharges);
app.use('/api/payment', BookingForm); // ✅ NEW - Booking Form

app.use('/api', leadsSummary);

app.use('/api/UnitPosseionFMS', Aggrement);
app.use('/api/UnitPosseionFMS', Registry);
app.use('/api/UnitPosseionFMS', Posesseion);
app.use('/api/UnitPosseionFMS', CPPayment);

app.use('/apiSummary', SummaryMain);

// ============================================
// 5. Health Check
// ============================================
app.get('/', (req, res) => {
  res.json({ 
    message: 'FMS Backend Running!', 
    time: new Date().toISOString() 
  });
});

// ============================================
// 6. Global Error Handler
// ============================================
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    success: false
  });
});

// ============================================
// 7. Start Server
// ============================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});

module.exports = app;