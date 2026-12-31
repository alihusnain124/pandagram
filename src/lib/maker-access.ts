import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Only someone who has typed MAKER_KEY can make wishes. Opening a wish never needs it.
const COOKIE = "maker";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

const makerKey = () => process.env.MAKER_KEY?.trim() || null;

/** Without a key nobody gets in, so forgetting it on a server can't leave the maker open. */
export const isKeySet = () => makerKey() !== null;

// The cookie holds a signature, not the key itself. Changing the key signs everyone out.
const sign = (key: string, text: string) => createHmac("sha256", key).update(text).digest();

export async function isMaker(): Promise<boolean> {
  const given = (await cookies()).get(COOKIE)?.value;
  const key = makerKey();
  if (!key || !given) return false;
  const pass = Buffer.from(given, "hex");
  const expected = sign(key, "maker-pass");
  return pass.length === expected.length && timingSafeEqual(pass, expected);
}

/** Lets this browser in for 30 days if the key is right. */
export async function signInMaker(typed: string, https: boolean): Promise<boolean> {
  const key = makerKey();
  // Comparing signatures takes the same time however much of the key was right.
  if (!key || !timingSafeEqual(sign(key, typed.trim()), sign(key, key))) return false;
  (await cookies()).set(COOKIE, sign(key, "maker-pass").toString("hex"), {
    httpOnly: true,
    sameSite: "lax",
    secure: https,
    maxAge: THIRTY_DAYS,
    path: "/",
  });
  return true;
}
