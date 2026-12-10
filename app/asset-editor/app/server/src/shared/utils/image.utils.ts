import { Image } from "imagescript";
import { blobToBase64 } from "shared/utils/base64.utils.ts";

// Spreading a large array into String.fromCharCode exceeds the engine's
// argument limit (~129k), so the bytes are converted in fixed-size chunks.
const CHUNK_SIZE = 0x8000;

const uint8ArrayToBase64 = (bytes: Uint8Array): string => {
  let binary = "";
  for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK_SIZE));
  }
  return btoa(binary);
};

export const getBase64Image = async (image: Image): Promise<string> => {
  const base64Image = await image.encodePNG({ compression: 0 });
  const base64String = uint8ArrayToBase64(base64Image);
  return `data:image/png;base64,${base64String}`;
};

export const getBase64ImageFromBlob = async (blob: Blob): Promise<string> => {
  const base64 = await blobToBase64(blob);
  return `data:image/png;base64,${base64.split(",")[1]}`;
};

export const getEmptyImage = (
  width: number,
  height: number,
  color: number = 0xff00ffff,
): Image => {
  const image = new Image(width, height);
  return image.drawBox(0, 0, width, height, color);
};
