import { MakerLock } from "@/components/wish/MakerLock";
import { WishMaker } from "@/components/wish/WishMaker";
import { isKeySet, isMaker } from "@/lib/maker-access";

export default async function Home() {
  return (await isMaker()) ? <WishMaker /> : <MakerLock keySet={isKeySet()} />;
}
