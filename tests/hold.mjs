import { Hold, readHand } from "../gestures.mjs";
import assert from "node:assert/strict";
// Synthetic geometry, thumb extended only on five.
function hand(n) {
  const p = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.8, z: 0 }));
  for (let k = 0; k < 4; k++) {
    const i = k * 4 + 5;
    for (let j = 0; j <= 3; j++)
      p[i + j] = {
        x: 0.35 + 0.1 * k,
        y: (k < n ? [0.55, 0.45, 0.35, 0.25] : [0.55, 0.45, 0.55, 0.65])[j],
        z: 0,
      };
  }
  for (let j = 1; j < 5; j++)
    p[j] = { x: n === 5 ? 0.45 - 0.08 * j : 0.44, y: 0.76 - 0.04 * j, z: 0 };
  return readHand({ landmarks: [p] }, 1);
}
for (let n = 1; n <= 5; n++) {
  const h = hand(n),
    g = new Hold();
  assert.equal(h.count, n);
  for (let t = 0; t < 1500; t += 100) assert.ok(!g.update(h, t).action);
  assert.equal(g.update(h, 1500).action, n);
  for (let t = 1600; t < 4000; t += 100) {
    const m = g.update(h, t);
    assert.ok(!m.action);
    assert.equal(!!m.scroll, n === 3);
  }
  for (let t = 4000; t <= 4500; t += 100) g.update({ neutral: true }, t);
  for (let t = 4600; t < 6100; t += 100) assert.ok(!g.update(h, t).action);
  assert.equal(g.update(h, 6100).action, n);
}
const g = new Hold();
for (let i = 0; i < 20; i++)
  assert.ok(!g.update(hand((i % 2) + 1), i * 100).action);
assert.equal(g.update(hand(2), 3000).progress, 0);
assert.equal(g.update({ ...hand(2), center: [0, 0, 0] }, 3100).progress, 0);
console.log(
  "Five poses, hold, release, motion, repeat suppression and timing passed",
);
for (const n of [1, 4, 5]) {
  const pose = hand(n);
  for (const delay of [600, 900, 1200, 1500, 2000]) {
    const timer = new Hold();
    for (let t = 0; t < delay; t += 100)
      assert.ok(!timer.update(pose, t, delay).action);
    assert.equal(timer.update(pose, delay, delay).action, n);
  }
}
const edge = hand(4);
const far = new Hold();
for (let t = 0; t < 1500; t += 100)
  far.update({ ...edge, size: 0.04, center: [0.99, 0.08, 0] }, t);
assert.equal(
  far.update({ ...edge, size: 0.04, center: [0.99, 0.08, 0] }, 1500).action,
  4,
);
console.log("Hold presets and small off-center stability passed");
