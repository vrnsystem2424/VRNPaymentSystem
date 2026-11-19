
import { schedulePaymentApi } from './SchedulePaymentSlice';

// ⚠️ Must match how SchedulePaymentSlice builds its URLs:
//   if it calls  '/api/payment/Schedule-Payment'  → keep '/api/payment/booking'
//   if it calls  '/payment/Schedule-Payment'      → use  '/payment/booking'
//   if it calls  '/Schedule-Payment'              → use  '/booking'
const P = '/api/payment/booking';

export const bookingFormApi = schedulePaymentApi.injectEndpoints({
  endpoints: (builder) => ({
    getBookingProjects: builder.query({
      query: () => `${P}/projects`,
      transformResponse: (res) => res?.data || [],
    }),

    getBookingUnitData: builder.query({
      query: ({ project = '', product = '', block = '', unitNo = '' }) => ({
        url: `${P}/unit-data`,
        params: { project, product, block, unitNo },
      }),
      transformResponse: (res) => res?.data,
      keepUnusedDataFor: 30,
    }),

    getBookingChannelPartners: builder.query({
      query: () => `${P}/channel-partners`,
      transformResponse: (res) => res?.data || [],
    }),

    getBookingMilestones: builder.query({
      query: (project) => ({ url: `${P}/milestones`, params: { project } }),
      transformResponse: (res) => res?.data || [],
    }),

    getPreviousPlans: builder.query({
      query: (project) => ({ url: `${P}/previous-plans`, params: { project } }),
      transformResponse: (res) => res?.data || [],
      keepUnusedDataFor: 30,
    }),

    getCommissionPreview: builder.mutation({
      query: (body) => ({ url: `${P}/commission-preview`, method: 'POST', body }),
      transformResponse: (res) => res?.data,
    }),

    submitBooking: builder.mutation({
      query: (body) => ({ url: `${P}/submit`, method: 'POST', body }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetBookingProjectsQuery,
  useGetBookingUnitDataQuery,
  useGetBookingChannelPartnersQuery,
  useGetBookingMilestonesQuery,
  useGetPreviousPlansQuery,
  useGetCommissionPreviewMutation,
  useSubmitBookingMutation,
} = bookingFormApi;