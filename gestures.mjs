// All lengths in palm units. Avoid using handedness or absolute y coordinates.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a) => Math.hypot(...a);
const dist = (a, b) => len(sub(a, b));
const dot = (a, b) => a.reduce((v, n, i) => v + n * b[i], 0);
const cosine = (a, b) => dot(a, b) / (len(a) * len(b) || 1);
export function readHand(result, aspect) {
  const hands = result.landmarks;
  if (hands.length !== 1)
    return {
      count: 0,
      why: hands.length ? "One hand only" : "Show one hand",
      neutral: !hands.length,
    };
  const p = hands[0].map(({ x, y, z }) => [x * aspect, y, z * aspect]);
  const size = dist(p[0], p[9]),
    width = dist(p[5], p[17]);
  if (
    size < 0.085 ||
    width < 0.06 ||
    p.some(([x, y]) => x < 0 || x > aspect || y < 0 || y > 1)
  )
    return { count: 0, why: "Center your hand" };
  const four = [5, 9, 13, 17].map((i) => {
    const straight = cosine(sub(p[i + 1], p[i]), sub(p[i + 3], p[i + 1]));
    const reach = dist(p[i + 3], p[0]) / dist(p[i + 1], p[0]);
    return straight > 0.62 && reach > 1.1
      ? 1
      : straight < 0.37 || reach < 1.015
        ? 0
        : -1;
  });
  const thumbAxis = sub(p[5], p[17]);
  const spread = dot(sub(p[4], p[5]), thumbAxis) / (width * width);
  const thumb =
    spread > 0.28 &&
    dist(p[4], p[9]) > width * 0.85 &&
    cosine(sub(p[3], p[2]), sub(p[4], p[3])) > 0.55;
  if (four.includes(-1)) return { count: 0, why: "Straighten fingers" };
  const count = four.reduce((a, b) => a + b, 0) + Number(thumb);
  if (!count) return { count: 0, neutral: true, why: "Ready" };
  return { count, pose: four.join("") + Number(thumb), center: p[9], size };
}
export class Hold {
  reset() {
    this.base = null;
    this.lock = false;
    this.rest = null;
    this.last = null;
    this.scroll = false;
  }
  constructor() {
    this.reset();
  }
  update(hand, now) {
    const { count, pose, center, size } = hand;
    if (this.last != null && now - this.last > 350) {
      this.base = null;
      this.rest = null;
      this.scroll = false;
    }
    this.last = now;
    if (!count) {
      this.base = null;
      this.scroll = false;
      if (hand.neutral) this.rest ??= now;
      else this.rest = null;
      if (this.rest !== null && now - this.rest >= 400) this.lock = false;
      return { status: this.lock ? "Lower hand" : hand.why };
    }
    this.rest = null;
    const stable =
      this.base &&
      pose === this.base.pose &&
      dist(center, this.base.center) < this.base.size * 0.52 &&
      Math.abs(size / this.base.size - 1) < 0.32;
    if (this.lock) {
      if (!stable || count !== 3) this.scroll = false;
      return this.scroll
        ? { count, scroll: true, progress: 1 }
        : { status: "Lower hand" };
    }
    if (!stable) this.base = { pose, center, size, time: now };
    const progress = Math.min(1, (now - this.base.time) / 1500);
    if (progress < 1) return { count, progress };
    this.lock = true;
    this.scroll = count === 3;
    return { count, progress, action: count, scroll: this.scroll };
  }
}
