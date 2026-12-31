"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Heart, RotateCcw } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { sceneColors, THEME } from "@/features/wishes/themes";
import { decodeWish } from "@/features/wishes/wish";
import { Experience } from "./Experience";

const subscribeToHash = (onChange: () => void) => {
  addEventListener("hashchange", onChange);
  return () => removeEventListener("hashchange", onChange);
};

/** `canMake`: this browser may open the maker. Everyone else is offered a replay instead. */
export function WishViewer({ canMake }: { canMake: boolean }) {
  const [round, setRound] = useState(0);
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
    () => null,
  );
  const wish = useMemo(() => (hash === null ? null : decodeWish(hash)), [hash]);

  if (hash === null) return <main className="flex-1" style={{ background: THEME.garnet.sky }} />;
  if (!wish) return <BrokenLink canMake={canMake} />;

  const colors = sceneColors(wish.theme, wish.screens[wish.screens.length - 1].kind);
  const button = {
    className:
      "flex h-14 cursor-pointer items-center gap-2 rounded-full px-6 text-lg font-semibold outline-none focus-visible:ring-4",
    style: { background: colors.ink, color: colors.bg },
  };
  return (
    <main>
      <Experience
        key={`${round}${hash}`}
        wish={wish}
        ending={
          canMake ? (
            <Link {...button} href={wish.from ? `/#to=${encodeURIComponent(wish.from)}` : "/"}>
              <Heart className="size-5" /> Send one back
            </Link>
          ) : (
            <button type="button" {...button} onClick={() => setRound(round + 1)}>
              <RotateCcw className="size-5" /> Play it again
            </button>
          )
        }
      />
    </main>
  );
}

function BrokenLink({ canMake }: { canMake: boolean }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-20 text-center">
      <h1 className="font-display text-4xl">This link is incomplete</h1>
      <p className="text-muted-foreground max-w-sm">
        Part of it probably got cut off. Ask the person who sent it to copy the whole link again.
      </p>
      {canMake && (
        <Link href="/" className={buttonVariants({ className: "h-12 px-5 text-base" })}>
          Make a wish of your own
        </Link>
      )}
    </main>
  );
}
