import Image from "next/image";
import { ikImg, type ProjectImageSource } from "@/lib/content";

type Props = {
  source: ProjectImageSource;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
};

export default function ProjectImage({ source, alt, sizes, className, priority = false }: Props) {
  if (typeof source !== "string") {
    return (
      <Image
        {...source}
        alt={alt}
        sizes={sizes}
        className={className}
        priority={priority}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={ikImg(source, 1400)}
      srcSet={[640, 960, 1400, 2000, 2400].map((width) => `${ikImg(source, width)} ${width}w`).join(", ")}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}
