import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getProfile } from '../api/account.js';
import { clearToken, getToken, saveToken } from '../api/client.js';

/** Reads the profile behind the stored token, at start and after every change to the account. */
export const loadSession = createAsyncThunk('session/load', async () =>
  getToken() ? (await getProfile()).user : null
);

const sessionSlice = createSlice({
  name: 'session',
  // "checking" until the stored token has been tried, so a page refresh does not log anyone out.
  initialState: { status: 'checking', user: null },
  reducers: {
    sessionStarted: (state, { payload }) => {
      state.status = 'user';
      state.user = payload;
    },
    sessionEnded: state => {
      state.status = 'guest';
      state.user = null;
    },
  },
  extraReducers: builder =>
    builder
      .addCase(loadSession.fulfilled, (state, { payload }) => {
        state.status = payload ? 'user' : 'guest';
        state.user = payload;
      })
      .addCase(loadSession.rejected, state => {
        if (state.status === 'checking') state.status = 'guest';
      }),
});

export const { sessionEnded, sessionStarted } = sessionSlice.actions;
export const sessionReducer = sessionSlice.reducer;

export const startSession =
  ({ token, user }) =>
  dispatch => {
    saveToken(token);
    dispatch(sessionStarted(user));
  };

export const logout = () => dispatch => {
  clearToken();
  dispatch(sessionEnded());
};

export const selectUser = state => state.session.user;
