export const WordBlanks = ({
  segments,
  correctWord,
  shouldShow,
}: {
  segments: number[];
  correctWord: string;
  shouldShow: boolean;
}) => {
  // On reveal, group the real letters by word so they line up over the blanks;
  // otherwise render one underscore group per word length. Either way each word
  // is its own group, with a wider gap between groups to convey the spaces.
  const groups: string[][] = shouldShow
    ? correctWord
        .trim()
        .split(/\s+/)
        .map((word) => word.split(""))
    : segments.map((len) => Array.from({ length: len }, () => "_"));

  return (
    <div className="absolute top-2 right-2 flex items-center justify-center gap-x-4">
      {groups.map((chars, groupIdx) => (
        <div key={groupIdx} className="flex items-center gap-x-1">
          {chars.map((char, i) => (
            <span key={i} className="text-2xl font-bold leading-tight">
              {char}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};
