import { CARD_ART } from "@/components/protected/game-card-art";
import type { GameSlug } from "@/lib/games-catalogue";

type GameCoverProps = {
  slug: GameSlug;
  className?: string;
  overrideSrc?: string | null;
  presentation?: "icon" | "cover";
};

export function GameCover({ slug, className, overrideSrc, presentation = "icon" }: GameCoverProps) {
  if (overrideSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={overrideSrc} alt="" className={`${className ?? ""} object-cover`} draggable={false} />
    );
  }

  const CoverArt = CARD_ART[slug];
  return (
    <span className={`relative block overflow-hidden ${className ?? ""}`} aria-hidden="true">
      <span className={presentation === "cover" ? "absolute inset-0 block h-full w-full" : "absolute left-1/2 top-1/2 block h-[132px] w-[164px] -translate-x-1/2 -translate-y-1/2 scale-50"}>
        <CoverArt />
      </span>
    </span>
  );
}
