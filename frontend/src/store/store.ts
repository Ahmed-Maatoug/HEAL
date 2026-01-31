import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "@/api/baseApi";
import { paymentApi } from "@/api/paymentApi";
import authSlice from "./slices/authSlice";
import uiSlice from "./slices/uiSlice";
import navigationSlice from "./slices/navigationSlice";
import contentSlice from "./slices/contentSlice";
import bookmarkSlice from "./slices/bookmarkSlice";
import progressSlice from "./slices/progressSlice";
import highlightSlice from "./slices/highlightSlice";
import settingsSlice from "./slices/settingsSlice";
import medicalLibrarySlice from "./slices/medicalLibrarySlice";
import healerSlice from "./slices/healerSlice";

export const makeStore = () => {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      [paymentApi.reducerPath]: paymentApi.reducer,
      auth: authSlice,
      ui: uiSlice,
      navigation: navigationSlice,
      content: contentSlice,
      bookmarks: bookmarkSlice,
      progress: progressSlice,
      highlights: highlightSlice,
      settings: settingsSlice,
      medicalLibrary: medicalLibrarySlice,
      healer: healerSlice,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: ["persist/PERSIST"],
        },
      }).concat(baseApi.middleware, paymentApi.middleware),
    devTools: process.env.NODE_ENV !== "production",
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
