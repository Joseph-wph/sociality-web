import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PostItem, UserProfile } from '../types/api';

interface SocialityState {
  token: string | null;
  currentUser: UserProfile | null;
  postsById: Record<number, PostItem>;
  usersByUsername: Record<string, UserProfile>;
}

const initialState: SocialityState = {
  token: null,
  currentUser: null,
  postsById: {},
  usersByUsername: {},
};

const socialitySlice = createSlice({
  name: 'sociality',
  initialState,
  reducers: {
    setSession(
      state,
      action: PayloadAction<{ token: string | null; user: UserProfile | null }>
    ) {
      state.token = action.payload.token;
      state.currentUser = action.payload.user;
    },
    clearSession(state) {
      state.token = null;
      state.currentUser = null;
      state.postsById = {};
      state.usersByUsername = {};
    },
  },
});

export const { setSession, clearSession } = socialitySlice.actions;
export default socialitySlice.reducer;
