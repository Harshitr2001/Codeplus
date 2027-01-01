import { configureStore } from '@reduxjs/toolkit';
import { adminReducer } from './adminSlice.js';
import { coursesReducer } from './coursesSlice.js';
import { sessionReducer } from './sessionSlice.js';

export const store = configureStore({
  reducer: {
    session: sessionReducer,
    courses: coursesReducer,
    admin: adminReducer,
  },
});
