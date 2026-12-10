import { configureStore } from '@reduxjs/toolkit';
import localeReducer from './slices/localeSlice';
import themeReducer from './slices/themeSlice';
import uiReducer from './slices/uiSlice';

const reducer = {
  locale: localeReducer,
  theme: themeReducer,
  ui: uiReducer,
};

/** A store; the pre-render (entry-server.tsx) makes one per language with that language preloaded. */
export const createAppStore = (preloadedState?: Partial<RootState>) =>
  configureStore({ reducer, preloadedState: preloadedState as RootState | undefined });

export const store = configureStore({ reducer });

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
