import { createAsyncThunk } from '@reduxjs/toolkit';

export const idle = { status: 'idle', data: null, error: null };

export const createRequest = (type, request) =>
  createAsyncThunk(type, async (argument, { rejectWithValue }) => {
    try {
      return await request(argument);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  });

/**
 * Keeps state[key] as { status, data, error }. Only the latest request counts, so a slow answer
 * cannot overwrite a newer one.
 */
export const trackRequest = (builder, thunk, key, select) => {
  const isLatest = (state, action) =>
    state[key].requestId === action.meta.requestId;

  builder
    .addCase(thunk.pending, (state, { meta }) => {
      state[key].status = 'loading';
      state[key].error = null;
      state[key].requestId = meta.requestId;
    })
    .addCase(thunk.fulfilled, (state, action) => {
      if (!isLatest(state, action)) return;
      state[key].status = 'ready';
      state[key].data = select(action.payload);
    })
    .addCase(thunk.rejected, (state, action) => {
      if (!isLatest(state, action)) return;
      state[key].status = 'failed';
      state[key].error = action.payload;
    });
};
