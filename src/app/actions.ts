"use server";

import { headers } from "next/headers";
import { signInMaker } from "@/lib/maker-access";

/** Returns what to tell the person, or null once they are in. */
export async function unlockMaker(_: string | null, form: FormData): Promise<string | null> {
  const typed = form.get("key");
  const https = (await headers()).get("x-forwarded-proto")?.split(",")[0] === "https";
  if (typeof typed === "string" && (await signInMaker(typed, https))) return null;
  // Slows down guessing. A long random key is what really stops it.
  await new Promise((resolve) => setTimeout(resolve, 800));
  return "That key isn't right. Try again.";
}
