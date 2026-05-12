export const WordBlanks = ({
  length,
  correctWord,
  shouldShow,
}: {
  length: number;
  correctWord: string;
  shouldShow: boolean;
}) => (
  <div className="absolute top-2 right-2 flex items-center justify-center gap-x-2">
    {shouldShow
      ? correctWord.split("").map((char, i) => (
          <span key={i} className="text-2xl font-bold leading-tight">
            {char}
          </span>
        ))
      : Array.from({ length }, (_, i) => (
          <span key={i} className="text-2xl font-bold">
            _
          </span>
        ))}
  </div>
);
