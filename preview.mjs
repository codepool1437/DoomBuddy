import { commandFor } from "./gestures.mjs";
// This canvas never leaves the camera document. Only a small optional JPEG is relayed.
const canvas = document.createElement("canvas");
const g = canvas.getContext("2d", { alpha: false });
const paths = [
  [0, 1, 2, 3, 4],
  [0, 5, 6, 7, 8],
  [5, 9, 10, 11, 12],
  [9, 13, 14, 15, 16],
  [13, 17, 18, 19, 20],
  [17, 0],
];
export function thumbnail(video, result, hand, description = true) {
  const w = 320,
    h = Math.round((w * video.videoHeight) / video.videoWidth);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  g.setTransform(-1, 0, 0, 1, w, 0);
  g.drawImage(video, 0, 0, w, h);
  g.resetTransform();
  g.lineCap = "round";
  g.lineWidth = 2;
  for (const landmarks of result.landmarks) {
    const points = landmarks.map((p) => [(1 - p.x) * w, p.y * h]);
    paths.forEach((path, i) => {
      g.strokeStyle = hand.fingers?.[i] ? "#ceff39" : "#bc9aff";
      g.beginPath();
      path.forEach((k) => g.lineTo(...points[k]));
      g.stroke();
    });
    points.forEach(([x, y], i) => {
      const lit = i > 0 && i % 4 === 0 && hand.fingers?.[i / 4 - 1];
      g.fillStyle = lit ? "#c5ff72" : "white";
      g.strokeStyle = "#17112b";
      g.beginPath();
      g.arc(x, y, lit ? 4 : 2.15, 0, 2 * Math.PI);
      g.stroke();
      g.fill();
    });
  }
  if (description) {
    g.fillStyle = "#12111add";
    g.beginPath();
    g.roundRect(8, 8, 125, 24, 7);
    g.fill();
    g.fillStyle = "#bdff79";
    g.font = "bold 13px system-ui";
    g.fillText(
      hand.count
        ? commandFor(hand) === "like"
          ? "Like / Unlike"
          : hand.count + (hand.count === 1 ? " finger" : " fingers")
        : hand.why,
      16,
      25,
      109,
    );
  }
  return canvas.toDataURL("image/jpeg", 0.78);
}
