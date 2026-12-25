// Search the whole view first. If that fails, try overlapping windows for a distant hand.
const crop = document.createElement("canvas"),
  g = crop.getContext("2d");
const offsets = [
  [0.5, 0.5],
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
];
let tile = -1,
  attempt = 0;
export function resetSearch() {
  tile = -1;
  attempt = 0;
}
export function detect(model, v, now) {
  const w = v.videoWidth,
    h = v.videoHeight;
  const region =
    tile >= 0
      ? tile
      : attempt % 2 === 0
        ? -1
        : Math.floor(attempt / 2) % offsets.length;
  if (region < 0) {
    const result = model.detectForVideo(v, now);
    if (result.landmarks.length) attempt = 0;
    else attempt++;
    return result;
  }
  const scale = 0.56,
    x = offsets[region][0] * (1 - scale),
    y = offsets[region][1] * (1 - scale);
  if (crop.width !== w || crop.height !== h) {
    crop.width = w;
    crop.height = h;
  }
  g.drawImage(v, x * w, y * h, w * scale, h * scale, 0, 0, w, h);
  const result = model.detectForVideo(crop, now);
  if (result.landmarks.length === 1) {
    const hand = result.landmarks[0];
    const fits = hand.every(
      (p) =>
        (x === 0 || p.x > 0.02) &&
        (y === 0 || p.y > 0.02) &&
        (x + scale >= 0.999 || p.x < 0.98) &&
        (y + scale >= 0.999 || p.y < 0.98),
    );
    if (fits) {
      tile = region;
      return {
        landmarks: [
          hand.map((p) => ({
            x: x + p.x * scale,
            y: y + p.y * scale,
            z: p.z * scale,
          })),
        ],
      };
    }
  }
  tile = -1;
  attempt = attempt % 2 === 0 ? attempt + 2 : attempt + 1;
  return { landmarks: [] };
}
