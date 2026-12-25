// Positions and extension are measured relative to the hand, not to screen edges.
const sub = (a, b) => a.map((n, i) => n - b[i]);
const len = (a) => Math.hypot(...a);
const dist = (a, b) => len(sub(a, b));
const dot = (a, b) => a.reduce((v, n, i) => v + n * b[i], 0);
const cosine = (a, b) => dot(a, b) / (len(a) * len(b) || 1);
export function readHand(result, aspect) {
  const hands = result.landmarks;
  if (hands.length !== 1)
    return {
      count: 0,
      why: hands.length ? "Show one hand" : "Looking for hand",
      neutral: !hands.length,
    };
  const p = hands[0].map(({ x, y, z = 0 }) => [x * aspect, y, z * aspect]);
  const size = dist(p[0], p[9]),
    width = dist(p[5], p[17]);
  if (!(size > 0 && width > 0)) return { count: 0, why: "Looking for hand" };
  const four = [5, 9, 13, 17].map((i) => {
    const tip = p[i + 3],
      base = p[i],
      joint = p[i + 1];
    const straight = cosine(sub(joint, base), sub(tip, joint));
    const reach = dist(tip, p[0]) / dist(joint, p[0]);
    const extension =
      dist(tip, base) /
      (dist(base, joint) + dist(joint, p[i + 2]) + dist(p[i + 2], tip));
    // A curled finger can point up in the image. Check the bend and reach together.
    return Number(
      (straight > 0.4 && reach > 1.045 && extension > 0.79) ||
        (straight > 0.12 && reach > 1.14 && extension > 0.84) ||
        (straight > 0.74 && reach > 1.015 && extension > 0.92),
    );
  });
  const axis = sub(p[5], p[17]);
  const offset = (k) => dot(sub(p[k], p[5]), axis) / (width * width);
  const other = four.reduce((a, b) => a + b, 0);
  // A thumb resting against the side of the index finger is tucked.
  const thumb =
    offset(4) > (other === 4 ? 0.37 : 0.42) &&
    offset(4) - offset(3) > 0.085 &&
    dist(p[4], p[9]) > width * 0.83 &&
    cosine(sub(p[3], p[2]), sub(p[4], p[3])) > 0.26;
  const fingers = [Number(thumb), ...four];
  const count = other + Number(thumb);
  if (!count) return { count: 0, neutral: true, why: "Ready", fingers };
  return { count, fingers, pose: fingers.join(""), center: p[9], size };
}
export class Hold {
  constructor() {
    this.reset();
  }
  reset() {
    this.base = null;
    this.fired = 0;
    this.rest = null;
    this.last = null;
    this.missed = null;
  }
  update(hand, now, delay = 1500) {
    const { center, size } = hand;
    const count = commandFor(hand);
    if (this.last !== null && now - this.last > 450) {
      this.base = null;
      this.rest = null;
      if (this.fired === 3) this.fired = 0;
      this.missed = null;
    }
    this.last = now;
    if (!count) {
      if (this.fired === 3) this.fired = 0;
      if (!hand.neutral) {
        this.base = null;
        this.missed = null;
      } else if (this.base) {
        this.missed ??= now;
        if (now - this.missed > 160) this.base = null;
      }
      if (hand.neutral) this.rest ??= now;
      else this.rest = null;
      if (this.rest !== null && now - this.rest >= 350) this.fired = 0;
      return { status: hand.why };
    }
    this.rest = null;
    if (this.missed !== null) {
      if (now - this.missed > 190) this.base = null;
      else if (this.base) this.base.time += now - this.missed;
      this.missed = null;
    }
    const stable =
      this.base &&
      count === this.base.count &&
      Math.hypot(
        center[0] - this.base.center[0],
        center[1] - this.base.center[1],
      ) < Math.max(0.048, this.base.size * 0.82) &&
      Math.abs(size / this.base.size - 1) < 0.55;
    // A held command suppresses only that same count. Another count starts
    // immediately, but it still has to complete its own uninterrupted hold.
    if (this.fired === 3 && count !== 3) this.fired = 0;
    if (count === this.fired) {
      this.base = null;
      if (count === 3) return { count, scroll: true, progress: 1 };
      return { count, held: true, progress: 1 };
    }
    if (!stable) this.base = { count, center, size, time: now };
    const progress = Math.min(1, Math.max(0, now - this.base.time) / delay);
    if (progress < 1) return { count, progress };
    this.fired = count;
    this.base = null;
    return { count, progress, action: count, scroll: count === 3 };
  }
}

// Only an isolated thumb has special meaning. Other gestures use the count.
export function commandFor(hand) {
  return hand.count === 1 &&
    hand.fingers?.[0] === 1 &&
    hand.fingers.slice(1).every((n) => n === 0)
    ? "like"
    : hand.count;
}
