export function RoundTransition({
  introTime,
  currRound,
}: {
  introTime: number;
  currRound: number;
}) {
  const currRoundText = `Round ${currRound}`;
  return (
    <div className="flex items-center justify-center absolute inset-0 z-10 bg-surface opacity-90 text-center">
      <div>
        <span
          className="inline-block text-5xl text-accent overflow-hidden whitespace-nowrap border-r-4 border-accent mx-auto my-0"
          style={{
            animation: `typing ${introTime / 1000 - 0.5}s steps(${currRoundText.length}, end) forwards, blink 0.5s step-end 6`,
          }}
        >
          {currRoundText}
        </span>
      </div>
    </div>
  );
}
