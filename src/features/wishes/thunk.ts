import { createAsyncThunk } from "@reduxjs/toolkit";
import { uploadPhoto } from "./services";

/** Uploads photos for one screen. Photos that work are kept even when another one fails. */
export const uploadPhotos = createAsyncThunk(
  "wishes/uploadPhotos",
  async ({ files }: { screenId: string; files: File[] }) => {
    const results = await Promise.allSettled(files.map(uploadPhoto));
    const failed = results.find((r) => r.status === "rejected");
    return {
      ids: results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : [])),
      error: failed ? String(failed.reason?.message ?? "The upload failed. Try again.") : null,
    };
  },
);
