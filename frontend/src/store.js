// // src/app/store.js

// import { configureStore } from '@reduxjs/toolkit';
// import authReducer from './features/Auth/LoginSlice';
// import { schedulePaymentApi } from '../src/features/SchedulePayment/SchedulePaymentSlice';   
// import { PaymentSlice } from './features/SchedulePayment/PaymentSlice';
// import { FormSlice } from './features/SchedulePayment/FormSlice';
// import { ActualBankInSlice } from './features/SchedulePayment/Actual_Bank_In_Slice';
// import { bankTransferApiSlice } from './features/SchedulePayment/bank_to_bank_transfer_slice';
// import { officeFormApi } from './features/OfficeExpense/officeFormSlice';
// import { advanceFormApi } from './features/OfficeExpense/AdvanceFormSlice';
// import {socialMediaReducer} from "./features/OfficeExpense/SocialMediaSlice";


// // import {summaryApi} from '../src/features/LeadsSummary/SummarySlice'
// import {approve1Api} from './features/OfficeExpense/approve1Slice'
// import {billEntryApi} from './features/OfficeExpense/BillEntry'
// import {dimPaymentApi} from './features/OfficeExpense/paymentSlice'



// ///////


// import {aggrementApi} from './features/UnitPosseion/aggrementSlice'
// import {posesseionApi} from './features/UnitPosseion/PosesseionSlice'
// import {registryApi} from './features/UnitPosseion/RegistrySlice'
// import {cpPaymentApi} from './features/UnitPosseion/CPPaymentSlice'




// ////////  summary 

// import { mainSummaryApi } from './features/Summary/mainSummarySlice';

// import { ledgerApi } from './features/SchedulePayment/LedgerSlice';





// export const store = configureStore({
//   reducer: {
//     auth: authReducer,

//     // RTK Query reducers
//     [schedulePaymentApi.reducerPath]: schedulePaymentApi.reducer,
//     [FormSlice.reducerPath]: FormSlice.reducer,
//     [PaymentSlice.reducerPath]: PaymentSlice.reducer,
//     [ActualBankInSlice.reducerPath]: ActualBankInSlice.reducer,
//     [bankTransferApiSlice.reducerPath]: bankTransferApiSlice.reducer,
//     [officeFormApi.reducerPath]: officeFormApi.reducer,
//     [advanceFormApi.reducerPath]: advanceFormApi.reducer,

    
//     [approve1Api.reducerPath]: approve1Api.reducer,
//     [billEntryApi.reducerPath]: billEntryApi.reducer,
//     [dimPaymentApi.reducerPath]: dimPaymentApi.reducer,
//     // [summaryApi.reducerPath]: summaryApi.reducer,
// [socialMediaReducer.reducerPath]:socialMediaReducer.reducer,
//     //////

//     [aggrementApi.reducerPath]: aggrementApi.reducer,
//     [posesseionApi.reducerPath]: posesseionApi.reducer,
//     [registryApi.reducerPath]: registryApi.reducer,
//     [cpPaymentApi.reducerPath]: cpPaymentApi.reducer,


//     /////// 

//     [mainSummaryApi.reducerPath]: mainSummaryApi.reducer,  // ← added mainSummaryApi reducer
//     [ledgerApi.reducerPath]: ledgerApi.reducer,
//   },

//   middleware: (getDefaultMiddleware) =>
//     getDefaultMiddleware({
//       serializableCheck: false,
//     })
//       .concat(schedulePaymentApi.middleware)
//       .concat(PaymentSlice.middleware)
//       .concat(FormSlice.middleware)
//       .concat(ActualBankInSlice.middleware)
//       .concat(bankTransferApiSlice.middleware)
//       .concat(officeFormApi.middleware)
//       .concat(advanceFormApi.middleware)

//       .concat(approve1Api.middleware)
//       .concat(billEntryApi.middleware)
//       .concat(dimPaymentApi.middleware)
//       // .concat(summaryApi.middleware)

//       ////

//       .concat(aggrementApi.middleware)
//       .concat(posesseionApi.middleware)
//       .concat(registryApi.middleware)
//       .concat(cpPaymentApi.middleware)


//       //////



//       .concat(mainSummaryApi.middleware)  
//       .concat(ledgerApi.middleware)
// });

// export default store;





import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/Auth/LoginSlice';
import { schedulePaymentApi } from '../src/features/SchedulePayment/SchedulePaymentSlice';
import { PaymentSlice } from './features/SchedulePayment/PaymentSlice';
import { FormSlice } from './features/SchedulePayment/FormSlice';
import { ActualBankInSlice } from './features/SchedulePayment/Actual_Bank_In_Slice';
import { bankTransferApiSlice } from './features/SchedulePayment/bank_to_bank_transfer_slice';
import { officeFormApi } from './features/OfficeExpense/officeFormSlice';
import { advanceFormApi } from './features/OfficeExpense/AdvanceFormSlice';

// ✅ FIX 1: Default import (curly braces hatao)
import socialMediaReducer from "./features/OfficeExpense/SocialMediaSlice";

import { approve1Api } from './features/OfficeExpense/approve1Slice';
import { billEntryApi } from './features/OfficeExpense/BillEntry';
import { dimPaymentApi } from './features/OfficeExpense/paymentSlice';

import { aggrementApi } from './features/UnitPosseion/aggrementSlice';
import { posesseionApi } from './features/UnitPosseion/PosesseionSlice';
import { registryApi } from './features/UnitPosseion/RegistrySlice';
import { cpPaymentApi } from './features/UnitPosseion/CPPaymentSlice';

import { mainSummaryApi } from './features/Summary/mainSummarySlice';
import { ledgerApi } from './features/SchedulePayment/LedgerSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,

    // ✅ FIX 2: Normal reducer ki tarah add karo (jaise auth)
    socialMedia: socialMediaReducer,

    // RTK Query reducers
    [schedulePaymentApi.reducerPath]: schedulePaymentApi.reducer,
    [FormSlice.reducerPath]: FormSlice.reducer,
    [PaymentSlice.reducerPath]: PaymentSlice.reducer,
    [ActualBankInSlice.reducerPath]: ActualBankInSlice.reducer,
    [bankTransferApiSlice.reducerPath]: bankTransferApiSlice.reducer,
    [officeFormApi.reducerPath]: officeFormApi.reducer,
    [advanceFormApi.reducerPath]: advanceFormApi.reducer,
    [approve1Api.reducerPath]: approve1Api.reducer,
    [billEntryApi.reducerPath]: billEntryApi.reducer,
    [dimPaymentApi.reducerPath]: dimPaymentApi.reducer,
    [aggrementApi.reducerPath]: aggrementApi.reducer,
    [posesseionApi.reducerPath]: posesseionApi.reducer,
    [registryApi.reducerPath]: registryApi.reducer,
    [cpPaymentApi.reducerPath]: cpPaymentApi.reducer,
    [mainSummaryApi.reducerPath]: mainSummaryApi.reducer,
    [ledgerApi.reducerPath]: ledgerApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    })
      .concat(schedulePaymentApi.middleware)
      .concat(PaymentSlice.middleware)
      .concat(FormSlice.middleware)
      .concat(ActualBankInSlice.middleware)
      .concat(bankTransferApiSlice.middleware)
      .concat(officeFormApi.middleware)
      .concat(advanceFormApi.middleware)
      .concat(approve1Api.middleware)
      .concat(billEntryApi.middleware)
      .concat(dimPaymentApi.middleware)
      .concat(aggrementApi.middleware)
      .concat(posesseionApi.middleware)
      .concat(registryApi.middleware)
      .concat(cpPaymentApi.middleware)
      .concat(mainSummaryApi.middleware)
      .concat(ledgerApi.middleware),
      // ✅ FIX 3: socialMedia ka middleware NAHI lagega
      // kyunki yeh RTK Query nahi hai, normal slice hai
});

export default store;