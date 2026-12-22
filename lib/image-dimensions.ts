import dimensions from "./image-dimensions.json";

type ImageSize = { width: number; height: number };

const IMAGE_DIMENSIONS = dimensions as Record<string, ImageSize>;

export function getImageDimensions(src?: string | null): ImageSize | undefined {
  if (!src) return undefined;
  const path = src.split("?")[0];
  return IMAGE_DIMENSIONS[path];
}
