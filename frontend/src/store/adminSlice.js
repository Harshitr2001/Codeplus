import { createSlice } from '@reduxjs/toolkit';
import { getFaculties, getStats } from '../api/admin.js';
import { createRequest, idle, trackRequest } from './request.js';
import { sessionEnded } from './sessionSlice.js';

export const loadStats = createRequest('admin/loadStats', getStats);
export const loadFaculties = createRequest('admin/loadFaculties', getFaculties);

const initialState = { stats: idle, faculties: idle };

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {},
  extraReducers: builder => {
    trackRequest(builder, loadStats, 'stats', body => body);
    trackRequest(builder, loadFaculties, 'faculties', body => body.users);
    builder.addCase(sessionEnded, () => initialState);
  },
});

export const adminReducer = adminSlice.reducer;
