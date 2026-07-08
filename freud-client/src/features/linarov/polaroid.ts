// Polaroid compositor — the shared primitive behind Save, Share, and (later)
// the GIF. `paintPolaroid` is a synchronous paint so the GIF can call it once
// per animation frame; the async blob wrapper (font loading, image decode,
// toBlob) lands in a later step.

export const CAPTION_FONT = "DancingScript";
export const CAPTION_WEIGHT = 600;

const PHOTO_BORDER = 4;

// Soft neutral backdrop the card floats on, and its drop shadow.
const BACKDROP_COLOR = "#d9d3c9";
const SHADOW_COLOR = "rgba(0, 0, 0, 0.28)";
// Muted colour for the secondary caption line (the date).
const CAPTION_MUTED = "#6b6b6b";

// The caption is two centred tiers: a brand/signature line and a smaller date.
export type PolaroidCaption = { primary: string; secondary: string };

export type PolaroidLayout = {
  // Full output canvas (card + backdrop margin).
  width: number;
  height: number;
  // The white polaroid card, inset within the backdrop.
  card: { x: number; y: number; w: number; h: number };
  // Photo window and caption, in absolute canvas coordinates.
  photo: { x: number; y: number; w: number; h: number };
  caption: {
    centerX: number;
    maxWidth: number;
    primary: { y: number; fontPx: number };
    secondary: { y: number; fontPx: number };
  };
  shadow: { blur: number; offsetY: number };
};

/**
 * Compute a polaroid layout around a photo of the given pixel dimensions.
 * Borders scale off the photo's short side so portrait and landscape sketches
 * both feel balanced; the bottom strip is intentionally heavier (the caption).
 */
export function computePolaroidLayout(
  photoW: number,
  photoH: number,
): PolaroidLayout {
  const unit = Math.min(photoW, photoH);
  const border = Math.round(unit * 0.07);
  const bottom = Math.round(unit * 0.23);
  // Backdrop breathing room around the card — sized to comfortably contain the
  // shadow's blur + offset below.
  const margin = Math.round(unit * 0.1);

  const cardW = photoW + border * 2;
  const cardH = photoH + border + bottom;

  const width = cardW + margin * 2;
  const height = cardH + margin * 2;

  const card = { x: margin, y: margin, w: cardW, h: cardH };
  const stripTop = card.y + border + photoH;

  return {
    width,
    height,
    card,
    photo: {
      x: card.x + border,
      y: card.y + border,
      w: photoW,
      h: photoH,
    },
    caption: {
      centerX: width / 2,
      maxWidth: Math.round(cardW * 0.88),
      primary: { y: stripTop + bottom * 0.4, fontPx: Math.round(bottom * 0.22) },
      secondary: {
        y: stripTop + bottom * 0.68,
        fontPx: Math.round(bottom * 0.17),
      },
    },
    shadow: {
      blur: Math.round(unit * 0.045),
      offsetY: Math.round(unit * 0.02),
    },
  };
}

/**
 * Paint a polaroid onto `ctx`: white card, the photo in its window, and the
 * caption in the bottom strip. `photo` is any drawable source (the reveal image
 * for a still, or a live frame canvas for the GIF).
 */
export function paintPolaroid(
  ctx: CanvasRenderingContext2D,
  layout: PolaroidLayout,
  photo: CanvasImageSource,
  caption: PolaroidCaption,
): void {
  const {
    width,
    height,
    card,
    photo: win,
    caption: capLayout,
    shadow,
  } = layout;

  // Soft neutral backdrop.
  ctx.fillStyle = BACKDROP_COLOR;
  ctx.fillRect(0, 0, width, height);

  // White polaroid card with a soft drop shadow. Scoped in save/restore so the
  // shadow only affects this fill — not the photo, border, or caption after it.
  ctx.save();
  ctx.shadowColor = SHADOW_COLOR;
  ctx.shadowBlur = shadow.blur;
  ctx.shadowOffsetY = shadow.offsetY;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(card.x, card.y, card.w, card.h);
  ctx.restore();

  // Photo window — paint white behind it first so any transparency in the
  // source reads as paper rather than showing whatever was underneath.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(win.x, win.y, win.w, win.h);
  ctx.drawImage(photo, win.x, win.y, win.w, win.h);

  // Put a dark border around the image
  ctx.strokeStyle = "black";
  ctx.lineWidth = PHOTO_BORDER;
  ctx.strokeRect(
    win.x - PHOTO_BORDER / 2,
    win.y - PHOTO_BORDER / 2,
    win.w + PHOTO_BORDER,
    win.h + PHOTO_BORDER,
  );

  // Caption — two centered tiers in the bottom strip: the brand/signature line,
  // then a smaller muted date. Each is shrunk to fit the card width so a long
  // line can't overflow on a narrow (portrait) polaroid.
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#1a1a1a";
  fitCaptionFont(
    ctx,
    caption.primary,
    capLayout.primary.fontPx,
    capLayout.maxWidth,
  );
  ctx.fillText(caption.primary, capLayout.centerX, capLayout.primary.y);

  ctx.fillStyle = CAPTION_MUTED;
  fitCaptionFont(
    ctx,
    caption.secondary,
    capLayout.secondary.fontPx,
    capLayout.maxWidth,
  );
  ctx.fillText(caption.secondary, capLayout.centerX, capLayout.secondary.y);
}

// Set ctx.font to the caption face at the largest size (≤ desiredPx) whose text
// fits within maxWidth. Returns the chosen px.
function fitCaptionFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  desiredPx: number,
  maxWidth: number,
): number {
  let px = desiredPx;
  const apply = () => {
    ctx.font = `${CAPTION_WEIGHT} ${px}px "${CAPTION_FONT}", cursive`;
  };
  apply();
  while (px > 8 && ctx.measureText(text).width > maxWidth) {
    px -= 1;
    apply();
  }
  return px;
}

/**
 * One-shot: render `photoSrc` (a data/URL image) into a branded polaroid and
 * return it as a PNG Blob. Used by Save and Share; the GIF path calls
 * `paintPolaroid` directly per frame instead.
 */
export async function renderPolaroidBlob(
  photoSrc: string,
  caption: PolaroidCaption,
): Promise<Blob> {
  const img = await loadImage(photoSrc);
  const layout = computePolaroidLayout(img.naturalWidth, img.naturalHeight);

  // Make sure the caption font is actually loaded — canvas would otherwise
  // silently fall back to a default and bake the wrong font into the export.
  await ensureCaptionFont(layout.caption.primary.fontPx);

  const canvas = document.createElement("canvas");
  canvas.width = layout.width;
  canvas.height = layout.height;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not acquire a 2D context");

  paintPolaroid(ctx, layout, img, caption);

  return canvasToBlob(canvas);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });
}

async function ensureCaptionFont(sizePx: number): Promise<void> {
  try {
    await document.fonts.load(
      `${CAPTION_WEIGHT} ${sizePx}px "${CAPTION_FONT}"`,
    );
    await document.fonts.ready;
  } catch {
    // Non-fatal — the caption just falls back to a generic cursive.
  }
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("toBlob returned null")),
      "image/png",
    );
  });
}
