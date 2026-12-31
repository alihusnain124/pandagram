"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { playSongs, SONG, type Player } from "@/features/wishes/music";
import { SONGS, type SongId } from "@/features/wishes/wish";
import { cn } from "@/lib/utils";

/** Tick any number of songs; they play in the order they were ticked. */
export function MusicPicker({
  value,
  onChange,
}: {
  value: SongId[];
  onChange: (songs: SongId[]) => void;
}) {
  const [heard, setHeard] = useState<SongId | null>(null);
  const player = useRef<Player | null>(null);
  useEffect(() => () => player.current?.stop(), []);

  return (
    <fieldset>
      <legend className="font-semibold">Music</legend>
      <p className="text-muted-foreground mt-0.5 mb-3 text-sm">
        {value.length > 1
          ? `${value.length} songs, played in this order. They can skip to the next one.`
          : value.length
            ? "Pick more than one and they play one after another."
            : "No music. Pick a song to add some."}
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {SONGS.map((id) => {
          const place = value.indexOf(id);
          const on = place >= 0;
          const playing = heard === id;
          const { label, mood } = SONG[id];
          return (
            <li
              key={id}
              className={cn(
                "bg-muted has-[input:focus-visible]:ring-ring/40 flex items-center rounded-2xl transition-colors has-[input:focus-visible]:ring-3",
                on && "bg-primary text-primary-foreground",
              )}
            >
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2.5 ps-3">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={on}
                  onChange={() => onChange(on ? value.filter((s) => s !== id) : [...value, id])}
                />
                <span
                  aria-hidden
                  className={cn(
                    "border-input flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold",
                    on && "text-primary border-white bg-white",
                  )}
                >
                  {on && place + 1}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{label}</span>
                  <span className={cn("block truncate text-sm", !on && "text-muted-foreground")}>
                    {mood}
                  </span>
                </span>
              </label>
              <button
                type="button"
                aria-label={playing ? `Stop ${label}` : `Listen to ${label}`}
                onClick={() => {
                  if (playing) player.current?.stop();
                  else player.current = playSongs([id], setHeard);
                }}
                className="focus-visible:ring-ring/40 flex size-13 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-2xl outline-none focus-visible:ring-3"
              >
                {playing ? (
                  <>
                    <span aria-hidden className="flex h-4 items-end gap-0.5">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="h-full w-0.75 origin-bottom rounded-full bg-current"
                          style={{ animation: `bar 700ms ${i * -230}ms ease-in-out infinite` }}
                        />
                      ))}
                    </span>
                    <Pause className="size-4" />
                  </>
                ) : (
                  <Play className="size-5" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
