"use client";

import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { unlockMaker } from "@/app/actions";
import { sceneColors, THEME } from "@/features/wishes/themes";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { FIELD } from "./field";
import { Panda } from "./Panda";
import { Ambience, Backdrop } from "./scenes/shared";

/** Stands in front of the wish maker until the key from MAKER_KEY is typed. */
export function MakerLock({ keySet }: { keySet: boolean }) {
  const [error, unlock, checking] = useActionState(unlockMaker, null);
  const colors = sceneColors("garnet", "card");
  return (
    <main
      className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-12"
      style={{ background: THEME.garnet.sky, color: colors.ink }}
    >
      <Backdrop colors={colors} />
      <Ambience kind="hearts" colors={[colors.spark, colors.accent]} />
      <div className="relative w-full max-w-sm">
        <div
          key={`${checking}-${error}`}
          style={{ animation: error && !checking ? "shake 450ms ease-in-out" : undefined }}
        >
          <Panda
            mood={checking ? "wow" : error ? "sad" : "hiding"}
            className="relative z-10 mx-auto -mb-2 w-32"
          />
        </div>
        <div className="rounded-[1.75rem] bg-white p-6 text-center text-[#2b0b16] shadow-[0_14px_40px_rgb(43_11_22/0.3)]">
          <h1 className="font-display text-3xl">{BRAND} is private</h1>
          {keySet ? (
            <form action={unlock} className="mt-2">
              <label htmlFor="key" className="text-muted-foreground">
                Enter your key to make a wish
              </label>
              <input
                id="key"
                name="key"
                type="password"
                autoComplete="current-password"
                required
                autoFocus
                aria-describedby="key-error"
                className={cn(FIELD, "mt-4 h-13 text-center")}
              />
              <Button
                type="submit"
                disabled={checking}
                className="mt-3 h-13 w-full rounded-2xl text-base font-semibold"
              >
                <KeyRound /> {checking ? "Checking…" : "Let me in"}
              </Button>
              <p
                id="key-error"
                role="alert"
                className="text-destructive mt-3 font-semibold empty:hidden"
              >
                {!checking && error}
              </p>
            </form>
          ) : (
            <p className="text-muted-foreground mt-2">
              No key has been set yet. Add MAKER_KEY to the site&apos;s environment settings, then
              restart it.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
