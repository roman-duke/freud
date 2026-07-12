export const siteConfig = {
  playfreud: {
    title: "Freud - Friend or Fraud?",
    name: "Freud",
    description:
      "A real-time multiplayer party game for friends & family - trivia and pictionary (draw-and-guess) contests where the lowest scorer is revealed as the fraud!",
    image: "/og-image.png",
    favicon: "/freud-logo-32.png",
    "apple-icon": "/freud-apple-touch.png",
  },
  linarov: {
    title: "Linarov - Self Sketching Photos!",
    name: "Linarov",
    description:
      "Drop in any photo and watch it sketch itself, line by line. Result is automatically saved as a signed polaroid and can be shared with friends. A little magic birthed from Freud.",
    image: "/og-image-linarov.png",
    favicon: "/linarov-logo.png",
    "apple-icon": "",
  },
  pixveal: {
    title: "Pixveal - Guess the daily image",
    name: "Pixveal",
    description:
      "A new mystery image every day. Guess it in 5 tries - each one reveals a little more. Share your score and dare your friends. From Freud.",
    image: "/og-image-pixveal.png",
    favicon: "/pixveal-logo.png",
    "apple-icon": "",
  },
};

export type BrandKey = keyof typeof siteConfig;

const DEFAULT_BRAND: BrandKey = "playfreud";

/**
 * Resolve which brand a request belongs to, checking the path first and the
 * host second.
 *
 * Path wins on purpose: during the current single-domain phase every brand is
 * served from one origin (e.g. playfreud.com/pixveal), so the first path
 * segment is the real discriminator. Host resolution is the fallback that lets
 * a brand later graduate to its own (sub)domain (pixveal.com) with no code
 * change. `Object.hasOwn` guards against inherited keys (e.g. "constructor").
 */
export function resolveBrandKey(host: string, pathname: string): BrandKey {
  const segment = pathname.split("/")[1]?.toLowerCase() ?? "";
  if (Object.hasOwn(siteConfig, segment)) return segment as BrandKey;

  const label = host.replace(/^www\./, "").split(".")[0]?.toLowerCase() ?? "";
  if (Object.hasOwn(siteConfig, label)) return label as BrandKey;

  return DEFAULT_BRAND;
}
