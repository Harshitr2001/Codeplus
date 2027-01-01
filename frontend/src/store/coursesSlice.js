import { createSlice } from '@reduxjs/toolkit';
import { getCourses, getLectures, getManagedCourses } from '../api/courses.js';
import { createRequest, idle, trackRequest } from './request.js';
import { sessionEnded } from './sessionSlice.js';

export const loadCourses = createRequest('courses/load', getCourses);
export const loadManagedCourses = createRequest(
  'courses/loadManaged',
  getManagedCourses
);
export const loadLectures = createRequest('courses/loadLectures', getLectures);

const initialState = { catalogue: idle, managed: idle, lectures: idle };

const coursesSlice = createSlice({
  name: 'courses',
  initialState,
  reducers: {
    lecturesCleared: state => {
      state.lectures = idle;
    },
  },
  extraReducers: builder => {
    trackRequest(builder, loadCourses, 'catalogue', body => body.courses);
    trackRequest(builder, loadManagedCourses, 'managed', body => body.courses);
    trackRequest(builder, loadLectures, 'lectures', ({ title, lectures }) => ({
      title,
      lectures,
    }));
    builder.addCase(sessionEnded, state => ({
      ...initialState,
      catalogue: state.catalogue,
    }));
  },
});

export const { lecturesCleared } = coursesSlice.actions;
export const coursesReducer = coursesSlice.reducer;
