import { createSlice } from '@reduxjs/toolkit';
import { addEmployee, fetchEmployees } from './employeeThunks';

const initialState = {
  records: [],
  addedRecords: [],
  fetchStatus: 'idle',
  fetchError: null,
  fetchRequestId: null,
  lastRefreshed: null,
  addStatus: 'idle',
  addError: null,
};

const employeeSlice = createSlice({
  name: 'employees',
  initialState,
  reducers: {
    clearAddStatus(state) {
      if (state.addStatus === 'loading') return;
      state.addStatus = 'idle';
      state.addError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state, action) => {
        state.fetchStatus = 'loading';
        state.fetchError = null;
        state.fetchRequestId = action.meta.requestId;
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        if (state.fetchRequestId !== action.meta.requestId) return;
        state.records = action.payload.users;
        state.lastRefreshed = action.payload.refreshedAt;
        state.fetchStatus = 'succeeded';
        state.fetchRequestId = null;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        if (state.fetchRequestId !== action.meta.requestId) return;
        state.fetchStatus = action.meta.aborted ? 'idle' : 'failed';
        state.fetchError = action.meta.aborted ? null : action.error.message;
        state.fetchRequestId = null;
      })
      .addCase(addEmployee.pending, (state) => {
        state.addStatus = 'loading';
        state.addError = null;
      })
      .addCase(addEmployee.fulfilled, (state, action) => {
        state.addStatus = 'succeeded';
        state.addedRecords.unshift({ ...action.payload, localKey: action.meta.requestId });
      })
      .addCase(addEmployee.rejected, (state, action) => {
        state.addStatus = 'failed';
        state.addError = action.error.message;
      });
  },
});

export const { clearAddStatus } = employeeSlice.actions;
export default employeeSlice.reducer;
