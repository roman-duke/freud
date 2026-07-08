// Standalone port of the in-game `automaticTrace` (pictionary gameplay). It
// draws an edge-detection result onto a canvas one batch of contour segments at
// a time, so the sketch appears to draw itself.

export type SketchResult = {
  mode: "informative";
  num_contours: number;
  contours: [number, number][][];
  width: number;
  height: number;
  // The polished final render the animation lands on.
  reveal_image: string;
};

/**
 * Animate `edge`'s contours onto `canvas` over `duration` ms. Returns a cancel
 * function that halts a trace in progress (call it on unmount / re-trace).
 */
export function traceContours(
  canvas: HTMLCanvasElement,
  edge: SketchResult,
  opts: { duration?: number; onComplete?: () => void } = {},
): () => void {
  const { duration = 10_000, onComplete } = opts;
  const ctx = canvas.getContext("2d");

  // Drop any empty rows up front so `contours[cRow][cCol]` can never be
  // undefined mid-tick.
  const contours = edge.contours.filter((c) => c.length > 0);
  const totalSegments = contours.reduce((sum, c) => sum + c.length, 0);

  if (!ctx || totalSegments === 0) {
    onComplete?.();
    return () => {};
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "black";
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const msPerSegment = duration / totalSegments;
  const segmentsPerTick = Math.max(1, Math.round(16 / msPerSegment));

  // Fit the source image into the canvas like CSS `object-fit: contain`.
  const scale = Math.min(canvas.width / edge.width, canvas.height / edge.height);
  const offsetX = (canvas.width - edge.width * scale) / 2;
  const offsetY = (canvas.height - edge.height * scale) / 2;
  const transformPoint = (x: number, y: number) => ({
    x: x * scale + offsetX,
    y: y * scale + offsetY,
  });

  // cRow indexes the contour, cCol the point within it.
  let cRow = 0;
  let cCol = 0;
  let lastX: number | undefined;
  let lastY: number | undefined;
  let timer: number | undefined;
  let cancelled = false;

  const tick = () => {
    if (cancelled) return;

    ctx.beginPath();
    // Bridge from the previous tick's last point so no segment is skipped
    // across tick boundaries.
    if (lastX !== undefined && lastY !== undefined) {
      ctx.moveTo(lastX, lastY);
    }

    for (let i = 0; i < segmentsPerTick; i++) {
      const point = contours[cRow][cCol];
      const { x, y } = transformPoint(point[0], point[1]);

      // Lift the pen at the start of each new contour.
      if (cCol === 0) ctx.moveTo(x, y);
      ctx.lineTo(x, y);
      lastX = x;
      lastY = y;

      if (cCol < contours[cRow].length - 1) {
        cCol += 1;
      } else if (cRow < contours.length - 1) {
        cRow += 1;
        cCol = 0;
      } else {
        break;
      }
    }

    ctx.stroke();

    if (cRow < contours.length - 1 || cCol < contours[cRow].length - 1) {
      timer = window.setTimeout(tick, 16);
    } else {
      onComplete?.();
    }
  };

  timer = window.setTimeout(tick, 16);

  return () => {
    cancelled = true;
    if (timer) clearTimeout(timer);
  };
}
