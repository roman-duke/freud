// Mirrors the server-side multer fileSize cap (freud-server src/routes/image.ts).
// Keep the two in sync — this is the client-side guard so oversized files are
// rejected before the upload round-trip.
export const MAX_UPLOAD_MB = 5;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

export const PAINT_COLORS: [number, number, number, number][] = [
  // Basics
  [0, 0, 0, 255], // Black
  [255, 255, 255, 255], // White
  [128, 128, 128, 255], // Gray
  [192, 192, 192, 255], // Silver

  // Reds / Pinks
  [255, 0, 0, 255], // Red
  [220, 50, 80, 255], // Crimson
  [255, 105, 180, 255], // Hot Pink
  [178, 34, 34, 255], // Firebrick

  // Oranges / Yellows
  [255, 140, 0, 255], // Dark Orange
  [255, 200, 0, 255], // Golden Yellow
  [255, 255, 0, 255], // Yellow
  [255, 165, 80, 255], // Coral

  // Greens
  [0, 180, 0, 255], // Green
  [34, 139, 34, 255], // Forest Green
  [0, 210, 140, 255], // Mint
  [144, 238, 144, 255], // Light Green

  // Blues
  [0, 120, 255, 255], // Blue
  [0, 50, 180, 255], // Navy
  [0, 200, 255, 255], // Cyan
  [70, 130, 180, 255], // Steel Blue

  // Purples
  [128, 0, 255, 255], // Purple
  [180, 60, 220, 255], // Violet

  // Browns / Earth
  [139, 90, 43, 255], // Brown
  [210, 180, 140, 255], // Tan
  [245, 220, 180, 255], // Peach
  [100, 65, 30, 255], // Dark Brown
];

export const STROKE_WEIGHTS = [5, 8, 12, 18, 25] as const;
