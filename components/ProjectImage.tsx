import { STILL_WIDTHS, stillUrl, type MediaAsset } from "@/lib/media";

type Props = {
  source: MediaAsset;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
};

/** A responsive Cloudinary image (or a still frame when the asset is a video). */
export default function ProjectImage({ source, alt, sizes, className, priority = false }: Props) {
  const widths = STILL_WIDTHS.filter((width) => width < source.width).concat(Math.min(source.width, 2400));
  const unique = [...new Set(widths)];

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={stillUrl(source, Math.min(source.width, 1600))}
      srcSet={unique.map((width) => `${stillUrl(source, width)} ${width}w`).join(", ")}
      sizes={sizes}
      width={source.width}
      height={source.height}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}
