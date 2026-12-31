import { configureStore } from "@reduxjs/toolkit";
import postsReducer from "@/features/posts/slice";
import wishesReducer from "@/features/wishes/slice";

export const store = configureStore({
  reducer: {
    posts: postsReducer,
    wishes: wishesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
