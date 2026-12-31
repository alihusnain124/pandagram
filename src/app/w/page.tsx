import type { Metadata } from "next";
import { WishViewer } from "@/components/wish/WishViewer";
import { isMaker } from "@/lib/maker-access";

export const metadata: Metadata = {
  title: "Someone made you a wish",
  description: "Open it to see what they wrote.",
  openGraph: { title: "Someone made you a wish", description: "Open it to see what they wrote." },
  robots: { index: false },
};

export default async function WishPage() {
  return <WishViewer canMake={await isMaker()} />;
}
