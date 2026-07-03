import type { DistributiveOmit, QuestionAnswer } from "@/types/game-actions";
import type { Question } from "../../lib/schema";

export function AnswerReveal({
  question,
  answer,
  // playerAnswers,
}: {
  question: DistributiveOmit<Question, "answer" | "hint">;
  answer: QuestionAnswer;
  // playerAnswers: {
  //   username: string;
  //   answer: number | string | boolean | null;
  //   isCorrect: boolean;
  // }[];
}) {
  return (
    <div className="w-full flex flex-col md:flex-row gap-4 p-5 h-full">
      {/* Question with correct answer highlighted (Stacked on mobile and on the left column on desktop) */}
      <div className="flex-1 flex flex-col space-y-1">
        <h1 className="pb-3 text-success text-center font-bold text-xl">
          Correct Answer:
        </h1>

        {question.type === "multipleChoice" &&
          answer.type === "multipleChoice" && (
            <>
              <h1 className="text-lg text-surface">
                <span className="text-accent">Question:</span>{" "}
                {question.description}
              </h1>
              <ul className="space-y-1.5">
                {question.options.map((option, idx) => (
                  <li
                    key={`${option}-${idx}`}
                    className={`px-2 py-1 ${idx === answer.answer ? "bg-green-800/40 border border-green-500" : ""}`}
                  >
                    <label className="flex gap-x-1 items-center">
                      <input
                        type="checkbox"
                        checked={idx === answer.answer}
                        disabled
                      />
                      {option}
                    </label>
                  </li>
                ))}
              </ul>
            </>
          )}

        {question.type === "fillInBlank" && answer.type === "fillInBlank" && (
          <>
            <h1 className="text-lg text-surface">
              <span className="text-accent">Question:</span>{" "}
              {question.description}
            </h1>
            <div className="mt-5 border-b border-green-500 text-center w-full text-green-400 text-lg font-bold py-1">
              {answer.answer}
            </div>
          </>
        )}

        {question.type === "T/F" && answer.type === "T/F" && (
          <>
            <h1 className="text-lg text-surface">
              <span className="text-accent">Question:</span>{" "}
              {question.description}
            </h1>
            <ul className="space-y-1.5">
              {[true, false].map((value) => (
                <li
                  key={String(value)}
                  className={`px-2 py-1 ${value === answer.answer ? "bg-green-800/40 border border-green-500" : ""}`}
                >
                  <label className="flex gap-x-1 items-center">
                    <input
                      type="checkbox"
                      checked={value === answer.answer}
                      disabled
                    />
                    {value ? "True" : "False"}
                  </label>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* Right: Player answers */}
      {/* <div className="flex-1 md:max-w-xs">
        <h3 className="text-text-secondary font-bold mb-2">Player Answers</h3>
        <div className="space-y-1.5">
          {playerAnswers.map((p) => (
            <div
              key={p.username}
              className={`flex items-center justify-between px-2 py-1 dark-pixel-border ${p.isCorrect ? "bg-green-800/20" : ""}`}
            >
              <span>{p.username}</span>
              <div className="flex items-center gap-x-2">
                <span className="text-text-secondary text-sm">
                  {p.answer === null
                    ? "No answer"
                    : question.type === "multipleChoice"
                      ? question.options[p.answer as number] ?? "—"
                      : question.type === "T/F"
                        ? p.answer ? "True" : "False"
                        : String(p.answer)}
                </span>
                <span>{p.isCorrect ? "✓" : "✗"}</span>
              </div>
            </div>
          ))}
        </div>
      </div> */}
    </div>
  );
}
