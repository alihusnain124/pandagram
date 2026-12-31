import type { ScreenKind } from "@/features/wishes/wish";
import { PhotosScene } from "./photos";
import { BalloonsScene, NotesScene, QuestionScene, ScratchScene, StarsScene } from "./play";
import { WheelScene } from "./wheel";
import { Ambience, type AmbienceKind, type SceneProps } from "./shared";
import { CardScene, FinaleScene, LetterScene, TextScene } from "./words";

const SCENES: Record<
  ScreenKind,
  { Scene: (props: SceneProps) => React.ReactNode; ambience: AmbienceKind }
> = {
  card: { Scene: CardScene, ambience: "stars" },
  text: { Scene: TextScene, ambience: "stars" },
  photos: { Scene: PhotosScene, ambience: "hearts" },
  notes: { Scene: NotesScene, ambience: "petals" },
  question: { Scene: QuestionScene, ambience: "hearts" },
  balloons: { Scene: BalloonsScene, ambience: "petals" },
  stars: { Scene: StarsScene, ambience: "stars" },
  scratch: { Scene: ScratchScene, ambience: "petals" },
  letter: { Scene: LetterScene, ambience: "petals" },
  finale: { Scene: FinaleScene, ambience: "stars" },
  wheel: { Scene: WheelScene, ambience: "stars" },
};

export function SceneView(props: SceneProps) {
  const { Scene, ambience } = SCENES[props.screen.kind];
  return (
    <>
      <Ambience kind={ambience} colors={[props.colors.spark, props.colors.accent]} />
      {/* Ends above the heart button; the fade keeps falling sparks from being cut in a line. */}
      <div className="absolute inset-x-0 top-0 bottom-[calc(7.6rem+max(1.25rem,4cqh))] overflow-x-hidden overflow-y-auto [mask-image:linear-gradient(#000_calc(100%-1.5rem),transparent)]">
        <div className="flex min-h-full flex-col px-6 pt-14 pb-6">
          <div className="my-auto w-full">
            <Scene {...props} />
          </div>
        </div>
      </div>
    </>
  );
}
