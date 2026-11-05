// import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

// export const cpPaymentApi = createApi({
//   reducerPath: "cpPaymentApi",
//   baseQuery: fetchBaseQuery({
//     baseUrl: BASE_URL,
//   }),
//   tagTypes: ["CPPayment"],
//   endpoints: (builder) => ({

//     // GET - Sabhi Pending records (AD column = pending)
//     getAllCPPayments: builder.query({
//       query: () => "/api/UnitPosseionFMS/CPPayment",
//       providesTags: ["CPPayment"],
//     }),

//     // GET - Single record by ID
//     getCPPaymentById: builder.query({
//       query: (id) => `/api/UnitPosseionFMS/CPPayment/${id}`,
//       providesTags: ["CPPayment"],
//     }),

//     // POST - Update record
//     // Sheet cols: AD=Status, AE=TimeDelay(preserved),
//     // AF=CPName, AG=Contact, AH=Amount, AI=Percent,
//     // AJ=UploadDoc, AK=Photo, AL=Remarks
//     updateCPPayment: builder.mutation({
//       query: ({
//         id,
//         status,
//         channelPartnerName,
//         contact,
//         amountToBePaid,
//         percentOfBasicPrice,
//         remarks,
//         documentUrl,
//         photoUrl,
//         documents,
//       }) => {
//         const formData = new FormData();

//         formData.append("id", id);

//         if (status)              formData.append("Status", status);
//         if (channelPartnerName)  formData.append("Channel_Partner_Name", channelPartnerName);
//         if (contact)             formData.append("Contact", contact);
//         if (amountToBePaid)      formData.append("Amount_to_be_Paid", amountToBePaid);
//         if (percentOfBasicPrice) formData.append("Percent_of_Basic_Price", percentOfBasicPrice);
//         if (remarks)             formData.append("Remarks", remarks);
//         if (documentUrl)         formData.append("Upload_Douc", documentUrl);
//         if (photoUrl)            formData.append("Photo", photoUrl);

//         // Multiple files - max 10
//         // PDF/Word -> AJ (Upload_Douc), Images -> AK (Photo)
//         if (documents && documents.length > 0) {
//           documents.forEach((file) => formData.append("documents", file));
//         }

//         return {
//           url: "/api/UnitPosseionFMS/CPPayment",
//           method: "POST",
//           body: formData,
//         };
//       },
//       invalidatesTags: ["CPPayment"],
//     }),

//   }),
// });

// export const {
//   useGetAllCPPaymentsQuery,
//   useGetCPPaymentByIdQuery,
//   useUpdateCPPaymentMutation,
// } = cpPaymentApi;






import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

export const cpPaymentApi = createApi({
  reducerPath: "cpPaymentApi",
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
  }),
  tagTypes: ["CPPayment"],
  endpoints: (builder) => ({

    // GET - Sabhi Partial records
    getAllCPPayments: builder.query({
      query: () => "/api/UnitPosseionFMS/CPPayment",
      providesTags: ["CPPayment"],
    }),

    // GET - Single record by ID
    getCPPaymentById: builder.query({
      query: (id) => `/api/UnitPosseionFMS/CPPayment/${id}`,
      providesTags: ["CPPayment"],
    }),

    // POST - Update payment
    // Posseion_FMS:
    //   AD = Status
    //   AH = Total Amount (editable)
    //   AI = Paid Amount
    //   AJ = Percent of Basic Price (auto-calculated)
    //   AK = Upload Doc
    //   AL = Photo
    //   AM = Remarks
    // Channel partner Payment (Ledger):
    //   M = Total Amount
    //   N = Percent of Basic Price
    updateCPPayment: builder.mutation({
      query: ({
        id,
        status,
        channelPartnerName,
        contact,
        amountToBePaid,
        totalAmount,           // ✅ NAYA: editable total amount
        percentOfBasicPrice,   // ✅ auto-calculated %
        remarks,
        documentUrl,
        photoUrl,
        documents,
      }) => {
        const formData = new FormData();

        formData.append("id", id || "");

        if (status)             formData.append("Status", status);
        if (channelPartnerName) formData.append("Channel_Partner_Name", channelPartnerName);
        if (contact)            formData.append("Contact", contact);

        // Paying now (actual amount is baar pay kiya)
        formData.append(
          "amountToBePaid",
          amountToBePaid !== undefined && amountToBePaid !== null
            ? String(amountToBePaid)
            : "0"
        );
        // backend dono names accept karta hai
        formData.append(
          "Amount_to_be_Paid",
          amountToBePaid !== undefined && amountToBePaid !== null
            ? String(amountToBePaid)
            : "0"
        );

        // ✅✅ TOTAL AMOUNT (editable) — Posseion_FMS AH + Ledger M
        if (totalAmount !== undefined && totalAmount !== null && totalAmount !== "") {
          formData.append("totalAmount", String(totalAmount));
        }

        // ✅✅ PERCENT (auto from Total/Basic*100) — Posseion_FMS AJ + Ledger N
        // 0 bhi valid ho sakta hai, isliye if (percent) mat use karo
        if (percentOfBasicPrice !== undefined && percentOfBasicPrice !== null && percentOfBasicPrice !== "") {
          formData.append("percentOfBasicPrice", String(percentOfBasicPrice));
          formData.append("Percent_of_Basic_Price", String(percentOfBasicPrice));
        }

        if (remarks !== undefined && remarks !== null) {
          formData.append("Remarks", remarks);
          formData.append("remarks", remarks);
        }

        if (documentUrl) formData.append("Upload_Douc", documentUrl);
        if (photoUrl)    formData.append("Photo", photoUrl);

        // Multiple files (max 10)
        // PDF/Word -> Doc, Images -> Photo
        if (documents && documents.length > 0) {
          documents.forEach((file) => formData.append("documents", file));
        }

        return {
          url: "/api/UnitPosseionFMS/CPPayment",
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["CPPayment"],
    }),

  }),
});

export const {
  useGetAllCPPaymentsQuery,
  useGetCPPaymentByIdQuery,
  useUpdateCPPaymentMutation,
} = cpPaymentApi;