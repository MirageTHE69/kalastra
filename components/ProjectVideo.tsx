import { stillUrl, videoUrl, type MediaAsset } from "@/lib/media";

type Props = {
  source: MediaAsset;
  label: string;
  className?: string;
  /** muted, looping background playback without controls */
  ambient?: boolean;
};

/** A Cloudinary walkthrough video. Loads nothing until played, unless ambient. */
export default function ProjectVideo({ source, label, className, ambient = false }: Props) {
  return (
    <video
      className={className}
      src={videoUrl(source)}
      poster={stillUrl(source, Math.min(1600, source.width))}
      width={source.width}
      height={source.height}
      aria-label={label}
      playsInline
      preload={ambient ? "auto" : "none"}
      {...(ambient ? { autoPlay: true, muted: true, loop: true } : { controls: true })}
    />
  );
}
