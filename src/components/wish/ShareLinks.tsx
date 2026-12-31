"use client";

import { useState } from "react";
import { Check, Copy, Download, ExternalLink, MessageCircle, Share2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { wishImage } from "@/features/wishes/image";
import { decodeWish } from "@/features/wishes/wish";
import type { MadeWish } from "@/features/wishes/slice";

const wishUrl = (code: string) => `${window.location.origin}/w#${code}`;

/** Share actions for one finished wish. Client-only: rendered after the links are made. */
export function ShareLinks({ wish: { to, code } }: { wish: MadeWish }) {
  const [status, setStatus] = useState<"idle" | "copied" | "copy-failed" | "image-failed">("idle");
  const url = wishUrl(code);
  const text = to ? `${to}, I made you something. Open it here:` : "I made you something. Open it:";

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("copy-failed");
    }
  }

  async function saveImage() {
    const wish = decodeWish(code);
    if (!wish) return;
    try {
      const href = URL.createObjectURL(await wishImage(wish));
      const link = document.createElement("a");
      link.href = href;
      link.download = "wish.png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(href), 10_000);
      setStatus("idle");
    } catch {
      setStatus("image-failed");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ className: "h-11 px-4" })}
        >
          <MessageCircle /> WhatsApp
        </a>
        <Button variant="outline" className="h-11 px-4" onClick={copy}>
          {status === "copied" ? <Check /> : <Copy />}
          {status === "copied" ? "Copied" : "Copy link"}
        </Button>
        {typeof navigator.share === "function" && (
          <Button
            variant="outline"
            className="h-11 px-4"
            // Rejects when the person closes the share sheet, which is not an error.
            onClick={() => navigator.share({ text, url }).catch(() => {})}
          >
            <Share2 /> Share
          </Button>
        )}
        <Button variant="outline" className="h-11 px-4" onClick={saveImage}>
          <Download /> Save card
        </Button>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: "ghost", className: "h-11 px-4" })}
        >
          <ExternalLink /> Open
        </a>
      </div>
      <p role="status" className="text-destructive mt-2 text-sm empty:hidden">
        {status === "copy-failed" && "Your browser blocked copying. Use Open and copy the address."}
        {status === "image-failed" &&
          "The image couldn't be made in this browser. The link still works."}
      </p>
    </div>
  );
}
