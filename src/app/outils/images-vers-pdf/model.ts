export const MAX_FILES = 12;
export const MAX_FILE_BYTES = 12 * 1024 * 1024;
export const MAX_TOTAL_BYTES = 36 * 1024 * 1024;
const MAX_PIXELS = 32_000_000;
const PAGE_WIDTH_MM = 210, PAGE_HEIGHT_MM = 297, MARGIN_MM = 10, POINTS_PER_MM = 72 / 25.4;

export function getImageSize(bytes: Uint8Array): { width: number; height: number } {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const png = [137, 80, 78, 71, 13, 10, 26, 10];
  // Read only the size header before handing compressed data to the browser.
  if (bytes.length >= 24 && png.every((n, i) => bytes[i] === n) && v.getUint32(8) === 13 && v.getUint32(12) === 0x49484452) {
    return checkedSize(v.getUint32(16), v.getUint32(20));
  }
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error("Choisissez une image JPEG ou PNG.");
  let p = 2;
  while (p + 3 < bytes.length && bytes[p] === 0xff) {
    while (p < bytes.length && bytes[p] === 0xff) p++;
    const marker = bytes[p++];
    if (marker === 0xda || marker === 0xd9 || p + 2 > bytes.length) break;
    const length = v.getUint16(p);
    if (length < 2 || p + length > bytes.length) break;
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
      if (length < 8) break;
      return checkedSize(v.getUint16(p + 5), v.getUint16(p + 3));
    }
    p += length;
  }
  throw new Error("Cette image JPEG est illisible.");
}

function checkedSize(width: number, height: number) {
  if (!width || !height || width * height > MAX_PIXELS || width > 32767 || height > 32767)
    throw new Error("Dimensions non prises en charge (32 mégapixels maximum).");
  return { width, height };
}

export function a4Placement(imageWidth: number, imageHeight: number) {
  const landscape = imageWidth > imageHeight;
  const w = (landscape ? PAGE_HEIGHT_MM : PAGE_WIDTH_MM) * POINTS_PER_MM;
  const h = (landscape ? PAGE_WIDTH_MM : PAGE_HEIGHT_MM) * POINTS_PER_MM;
  const margin = MARGIN_MM * POINTS_PER_MM;
  const scale = Math.min((w - 2*margin)/imageWidth, (h - 2*margin)/imageHeight);
  const width = imageWidth*scale, height = imageHeight*scale;
  return { w, h, x: (w-width)/2, y: (h-height)/2, width, height };
}
