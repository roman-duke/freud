// "How to play" overlay. First-visit auto-open is gated on localStorage
export const SEEN_KEY = "pixveal:seen-how-to";

const STEPS: { n: string; text: string }[] = [
  { n: "1", text: "A new mystery image hides behind the pixels every day." },
  { n: "2", text: "Guess the word it depicts — you get 5 tries, and each wrong guess sharpens the image a little." },
  { n: "3", text: "Stuck? Hit Sharpen to clear the image a bit more, at the expense of one of your tries." },
  { n: "4", text: "Crack it and the full image is revealed. Share your streak." },
];

export default function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md space-y-5 bg-surface p-6 pixelated-border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-ps2p text-accent md:text-sm">
            How to play
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer px-2 text-2xl leading-none text-text-secondary hover:text-text-primary"
          >
            ×
          </button>
        </div>

        <ul className="space-y-4">
          {STEPS.map((step) => (
            <li key={step.n} className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-background text-xs r-pixel-border md:text-sm">
                {step.n}
              </span>
              <p className="pt-1 text-lg leading-tight text-text-secondary md:text-xl">
                {step.text}
              </p>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onClose}
          className="w-full cursor-pointer bg-accent py-2 text-base text-black r-pixel-border md:text-lg"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
