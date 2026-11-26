import { configureStore } from '@reduxjs/toolkit';
import socialityReducer from './socialitySlice';

export const store = configureStore({
  reducer: { sociality: socialityReducer },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
