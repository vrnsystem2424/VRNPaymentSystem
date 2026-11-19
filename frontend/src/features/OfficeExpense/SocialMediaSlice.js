// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import axios from "axios";

// const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5001";

// // ===================== ADVANCE =====================
// export const addSocialAdvance = createAsyncThunk(
//   "socialMedia/addAdvance",
//   async (advanceData, { rejectWithValue }) => {
//     try {
//       const res = await axios.post(
//         `${BASE_URL}/api/social-media/advance`,
//         advanceData
//       );
//       return res.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data || err.message);
//     }
//   }
// );

// export const fetchSocialAdvances = createAsyncThunk(
//   "socialMedia/fetchAdvances",
//   async (_, { rejectWithValue }) => {
//     try {
//       const res = await axios.get(`${BASE_URL}/api/social-media/advance`);
//       return res.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data || err.message);
//     }
//   }
// );

// // ===================== BILLS =====================
// export const addSocialBill = createAsyncThunk(
//   "socialMedia/addBill",
//   async (formData, { rejectWithValue }) => {
//     try {
//       const res = await axios.post(
//         `${BASE_URL}/api/social-media/bill`,
//         formData,
//         { headers: { "Content-Type": "multipart/form-data" } }
//       );
//       return res.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data || err.message);
//     }
//   }
// );

// export const fetchSocialBills = createAsyncThunk(
//   "socialMedia/fetchBills",
//   async (_, { rejectWithValue }) => {
//     try {
//       const res = await axios.get(`${BASE_URL}/api/social-media/bill`);
//       return res.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data || err.message);
//     }
//   }
// );

// // ===================== SUMMARY =====================
// export const fetchSocialSummary = createAsyncThunk(
//   "socialMedia/fetchSummary",
//   async (_, { rejectWithValue }) => {
//     try {
//       const res = await axios.get(`${BASE_URL}/api/social-media/summary`);
//       return res.data;
//     } catch (err) {
//       return rejectWithValue(err.response?.data || err.message);
//     }
//   }
// );

// // ===================== SLICE =====================
// const socialMediaSlice = createSlice({
//   name: "socialMedia",
//   initialState: {
//     advances: [],
//     bills: [],
//     summary: {
//       totalAdvance: 0,
//       totalBills: 0,
//       remainingBalance: 0,
//     },
//     loading: false,
//     error: null,
//     successMessage: "",
//   },
//   reducers: {
//     clearSocialMessage: (state) => {
//       state.successMessage = "";
//       state.error = null;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       // --- Advance ---
//       .addCase(addSocialAdvance.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(addSocialAdvance.fulfilled, (state, action) => {
//         state.loading = false;
//         state.advances.push(action.payload.data);
//         state.successMessage = "Advance added successfully!";
//       })
//       .addCase(addSocialAdvance.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })
//       .addCase(fetchSocialAdvances.fulfilled, (state, action) => {
//         state.advances = action.payload.data || [];
//       })

//       // --- Bills ---
//       .addCase(addSocialBill.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(addSocialBill.fulfilled, (state, action) => {
//         state.loading = false;
//         state.bills.push(action.payload.data);
//         state.successMessage = "Bill added successfully!";
//       })
//       .addCase(addSocialBill.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//       })
//       .addCase(fetchSocialBills.fulfilled, (state, action) => {
//         state.bills = action.payload.data || [];
//       })

//       // --- Summary ---
//       .addCase(fetchSocialSummary.fulfilled, (state, action) => {
//         state.summary = action.payload.data || state.summary;
//       });
//   },
// });

// export const { clearSocialMessage } = socialMediaSlice.actions;
// export default socialMediaSlice.reducer;






import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5001";

// ===================== ADVANCE =====================
export const addSocialAdvance = createAsyncThunk(
  "socialMedia/addAdvance",
  async (advanceData, { rejectWithValue }) => {
    try {
      const res = await axios.post(
        `${BASE_URL}/api/social-media/advance`,
        advanceData
      );
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Failed to add advance"
      );
    }
  }
);

export const fetchSocialAdvances = createAsyncThunk(
  "socialMedia/fetchAdvances",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${BASE_URL}/api/social-media/advance`);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Failed to fetch advances"
      );
    }
  }
);

// ===================== BILLS =====================
export const addSocialBill = createAsyncThunk(
  "socialMedia/addBill",
  async (formData, { rejectWithValue }) => {
    try {
      const res = await axios.post(
        `${BASE_URL}/api/social-media/bill`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Failed to add bill"
      );
    }
  }
);

export const fetchSocialBills = createAsyncThunk(
  "socialMedia/fetchBills",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${BASE_URL}/api/social-media/bill`);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Failed to fetch bills"
      );
    }
  }
);

// ===================== SUMMARY =====================
export const fetchSocialSummary = createAsyncThunk(
  "socialMedia/fetchSummary",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${BASE_URL}/api/social-media/summary`);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || err.message || "Failed to fetch summary"
      );
    }
  }
);

// ===================== SLICE =====================
const socialMediaSlice = createSlice({
  name: "socialMedia",
  initialState: {
    advances: [],
    bills: [],
    summary: {
      totalAdvance: 0,
      totalBills: 0,
      remainingBalance: 0,
    },
    loading: false,
    error: null,
    successMessage: "",
  },
  reducers: {
    clearSocialMessage: (state) => {
      state.successMessage = "";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // --- Add Advance ---
      .addCase(addSocialAdvance.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addSocialAdvance.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload?.message || "Advance added successfully!";
      })
      .addCase(addSocialAdvance.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // --- Fetch Advances ---
      .addCase(fetchSocialAdvances.fulfilled, (state, action) => {
        state.advances = action.payload.data || [];
      })
      .addCase(fetchSocialAdvances.rejected, (state, action) => {
        state.error = action.payload;
      })

      // --- Add Bill ---
      .addCase(addSocialBill.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addSocialBill.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload?.message || "Bill added successfully!";
      })
      .addCase(addSocialBill.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // --- Fetch Bills ---
      .addCase(fetchSocialBills.fulfilled, (state, action) => {
        state.bills = action.payload.data || [];
      })
      .addCase(fetchSocialBills.rejected, (state, action) => {
        state.error = action.payload;
      })

      // --- Fetch Summary ---
      .addCase(fetchSocialSummary.fulfilled, (state, action) => {
        state.summary = action.payload.data || state.summary;
      });
  },
});

export const { clearSocialMessage } = socialMediaSlice.actions;
export default socialMediaSlice.reducer;