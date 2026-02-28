import { useState } from "react";
import Clock from "../../assets/icons/clock.png";
import { images } from "../../lib";
import type { PartialQuestionKeys, Question } from "./lib/schema";
import { defaultQuestion, submissionQuestionSchema } from "./lib/schema";
import DeleteIcon from "../../assets/icons/delete.svg?react";
import z from "zod";

export default function GameRoom() {
  return (
    <div className="game-room w-[90%] max-w-315 gap-y-3 gap-x-2">
      <Header />
      <GameStatus />
      <PlayersList />
      <MainArea />
      <ChatArea />
    </div>
  );
}

function Header() {
  return (
    <div className="[grid-area:header]">
      <h1 className="text-white text-3xl md:text-6xl leading-10">Freud</h1>
    </div>
  );
}

function GameStatus() {
  return (
    <div className="relative [grid-area:status] flex justify-between items-center bg-surface-2 light-pixel-border md:pixelated-border px-2.5">
      <div className="flex flex-col md:flex-row md:gap-2 items-center">
        {/* Timer */}
        <Timer />

        <h2 className="md:text-xl">Friend or Fraud?</h2>
      </div>

      {/* Room status */}
      <span className="absolute left-1/2 -translate-x-1/2 text-lg md:text-2xl uppercase text-text-secondary">
        Waiting
      </span>

      {/* Settings (but this is currently dummy for now) */}
    </div>
  );
}

function Timer() {
  return (
    <div className="relative flex justify-center items-center">
      <img src={Clock} className="size-10 animate-jitter" />

      <div className="text-center absolute size-6.5 translate-x-px translate-y-px rounded-full bg-white">
        15
      </div>
    </div>
  );
}

function PlayersList() {
  return (
    <div className="[grid-area:players] flex flex-col gap-y-2 w-50">
      <Player />
      <Player />
      <Player />
      <Player />
    </div>
  );
}

function Player() {
  return (
    <div className="flex gap-x-3 bg-surface-2 px-3 py-2">
      <span>#1</span>

      <div className="flex flex-col leading-tight">
        <span className="text-">Lebron James</span>
        <span>0 points</span>
      </div>

      <img src={images[12]} className="size-11 animate-jitter" />
    </div>
  );
}

function MainArea() {
  return (
    <div className="[grid-area:canvas] h-150 bg-surface-2">
      <QuestionsPanel />
    </div>
  );
}

function QuestionsPanel() {
  // This represents the state of the question being created
  const [activeQuestion, setActiveQuestion] = useState<Question>(() =>
    defaultQuestion("multipleChoice"),
  );
  const [createdQuestions, setCreatedQuestions] = useState<Question[]>([]);

  const [dynamicQuestionOptions, setDynamicQuestionOptions] = useState<
    string[]
  >(["", ""]);

  const [timeLimit, setTimeLimit] = useState<number | string>("");
  const [validationErrors, setValidationErrors] =
    useState<PartialQuestionKeys>();

  const createQuestion = (q: Question) => {
    const result = submissionQuestionSchema.safeParse(q);

    if (!result.success) {
      const errors = z.flattenError(result.error).fieldErrors;
      setValidationErrors(errors);
      return;
    }

    setValidationErrors(undefined);
    // If the question was parsed successfully, then update the created questions array
    // and switch the active question back to default and other relevant state variables
    setCreatedQuestions([...createdQuestions, activeQuestion]);
    setActiveQuestion(defaultQuestion("multipleChoice"));
    setDynamicQuestionOptions(["", ""]);
    setTimeLimit("");
  };

  return (
    <div className="flex flex-col h-full p-5 space-y-3">
      <div>
        <h2 className="text-2xl leading-4">Create Your Questions</h2>
        <span className="text-text-secondary font-bold">
          {/* Use the questions builder below to create 5-20 questions about yourself. */}
          {/* Create 5-20 questions about yourself using the builder below. */}
          Build 5-20 personal questions about yourself. Make them guessable.
        </span>
      </div>

      <div className="flex-1 min-h-0 flex justify-between gap-x-5">
        <div className="basis-2/3 flex flex-col space-y-3">
          <div className="h-full overflow-y-auto [scrollbar-width:none]">
            <h3 className="text-lg">Custom Question</h3>
            <form className="space-y-3.5">
              <div className="">
                <div className="flex flex-col">
                  <label className="text-text-secondary-2">
                    Question Description
                  </label>
                  <textarea
                    value={activeQuestion.description}
                    onChange={(e) =>
                      setActiveQuestion({
                        ...activeQuestion,
                        description: e.target.value,
                      })
                    }
                    placeholder="What is my last name?"
                    className="px-2 py-1 border border-text-secondary overflow-y-auto max-h-62.5 resize-none outline-0"
                  />
                </div>
                {validationErrors?.description && (
                  <div className="max-h-8">
                    <p className="text-sm text-failure">
                      {validationErrors.description?.[0]}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col">
                <div>
                  <span className="text-text-secondary-2">Question Type</span>
                  <div className="flex gap-2.5">
                    {(
                      [
                        { label: "Multiple Choice", type: "multipleChoice" },
                        { label: "Fill in the Blank", type: "fillInBlank" },
                        { label: "True/False", type: "T/F" },
                      ] as const
                    ).map((qType) => (
                      <label
                        key={qType.type}
                        className="flex items-center gap-x-1"
                      >
                        <input
                          type="checkbox"
                          checked={activeQuestion.type === qType.type}
                          onChange={() => {
                            // Do nothing if the user clicks on an input field that is already selected
                            if (activeQuestion.type === qType.type) return;

                            setActiveQuestion(
                              defaultQuestion(qType.type, activeQuestion),
                            );
                          }}
                        />
                        {qType.label}
                      </label>
                    ))}
                  </div>
                </div>
                {validationErrors?.type && (
                  <div className="max-h-8">
                    <p className="text-sm text-failure">
                      {validationErrors.type?.[0]}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col">
                <div>
                  <span className="text-text-secondary-2">
                    Question Difficulty
                  </span>
                  <div className="flex gap-2.5">
                    {(
                      [
                        { label: "Easy", difficulty: "EASY" },
                        { label: "Medium", difficulty: "MEDIUM" },
                        { label: "Hard", difficulty: "HARD" },
                      ] as const
                    ).map((qD) => (
                      <label
                        key={qD.difficulty}
                        className="flex items-center gap-x-1"
                      >
                        <input
                          type="checkbox"
                          checked={activeQuestion.difficulty === qD.difficulty}
                          onChange={() => {
                            if (activeQuestion.difficulty === qD.difficulty)
                              return;

                            setActiveQuestion({
                              ...activeQuestion,
                              difficulty: qD.difficulty,
                            } as Question);
                          }}
                        />
                        {qD.label}
                      </label>
                    ))}
                  </div>
                </div>

                {validationErrors?.difficulty && (
                  <div className="max-h-8">
                    <p className="text-sm text-failure">
                      {validationErrors.difficulty?.[0]}
                    </p>
                  </div>
                )}
              </div>

              <div className="">
                <div className="flex flex-col">
                  <span className="text-text-secondary-2">
                    Time Limit (15 - 60 seconds)
                  </span>

                  <input
                    min={15}
                    max={60}
                    type="number"
                    placeholder="30"
                    value={timeLimit}
                    className="px-3 text-lg border border-text-secondary w-fit outline-0"
                    onChange={(e) => {
                      let value = parseInt(e.target.value);
                      if (isNaN(value)) {
                        setTimeLimit("");
                        return;
                      }

                      setTimeLimit(value);
                      setActiveQuestion({
                        ...activeQuestion,
                        timeLimit: value,
                      });
                    }}
                    onBlur={() => {
                      // We use a clamp function so constrain the value to within the range "15 - 60"
                      const clamp = (num: number, min: number, max: number) =>
                        Math.floor(Math.min(max, Math.max(num, min)));

                      // If the timelimit is in the specified range, then do nothing
                      if (
                        activeQuestion.timeLimit >= 15 &&
                        activeQuestion.timeLimit <= 60
                      ) {
                        return;
                      }

                      const boundedTimeLimit = clamp(
                        activeQuestion.timeLimit,
                        15,
                        60,
                      );

                      setTimeLimit(boundedTimeLimit);
                      setActiveQuestion({
                        ...activeQuestion,
                        timeLimit: boundedTimeLimit,
                      });
                    }}
                  />
                </div>

                {validationErrors?.timeLimit && (
                  <div className="transition-all duration-200 ease-in-out max-h-8">
                    <p className="text-sm text-failure">
                      {validationErrors.timeLimit?.[0]}
                    </p>
                  </div>
                )}
              </div>

              {activeQuestion.type === "multipleChoice" && (
                <>
                  <div className="space-y-2">
                    <h3 className="text-text-secondary-2">
                      Select the Correct Answer
                    </h3>

                    {dynamicQuestionOptions.map((option, idx) => (
                      <div
                        key={`${String.fromCharCode(65 + idx)}-${idx}`}
                        className="flex items-center gap-x-2"
                      >
                        <input
                          type="checkbox"
                          checked={activeQuestion.answer === idx}
                          onChange={() => {
                            // Prevent user from toggling off their selection
                            if (activeQuestion.answer === idx) return;

                            setActiveQuestion({
                              ...activeQuestion,
                              answer: idx,
                            });
                          }}
                        />

                        <div className="flex items-center gap-x-2 w-full">
                          <label>Option {String.fromCharCode(65 + idx)}</label>
                          <input
                            value={option}
                            onChange={(e) => {
                              const value = e.target.value;
                              dynamicQuestionOptions[idx] = value;

                              setActiveQuestion({
                                ...activeQuestion,
                                options: dynamicQuestionOptions,
                              });
                            }}
                            className="flex-1 border border-text-secondary px-2 text-lg outline-0"
                            placeholder={`Enter option ${idx + 1}...`}
                          />
                        </div>

                        {dynamicQuestionOptions.length !== 2 && (
                          <DeleteIcon
                            onClick={() => {
                              if (dynamicQuestionOptions.length === 2) return;
                              // Show the delete icons and allow for delete functionality otherwise

                              setDynamicQuestionOptions(
                                dynamicQuestionOptions.filter(
                                  (_, optionIdx) => optionIdx !== idx,
                                ),
                              );
                            }}
                            className="size-4 animate-jitter cursor-pointer"
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col">
                    {validationErrors?.answer && (
                      <div className="max-h-8">
                        <p className="text-sm text-failure">
                          {validationErrors.answer?.[0]}
                        </p>
                      </div>
                    )}

                    {validationErrors?.options && (
                      <div className="max-h-8">
                        <p className="text-sm text-failure">
                          {validationErrors.options?.[0]}
                        </p>
                      </div>
                    )}
                  </div>

                  {dynamicQuestionOptions.length !== 6 && (
                    <div
                      onClick={() => {
                        // Basically just push an empty string to the dynamic options state
                        setDynamicQuestionOptions([
                          ...dynamicQuestionOptions,
                          "",
                        ]);
                      }}
                      className="text-lg cursor-pointer"
                    >
                      [+ Add Option (max of 6)]
                    </div>
                  )}
                </>
              )}

              {activeQuestion.type === "fillInBlank" && (
                <div>
                  <div className="flex flex-col">
                    <h3 className="text-text-secondary-2">Enter Answer</h3>
                    <input
                      value={activeQuestion.answer ?? ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        setActiveQuestion({
                          ...activeQuestion,
                          answer: value,
                        });
                      }}
                      placeholder="Agatsuma"
                      className="px-3 border border-text-secondary text-lg w-full outline-0"
                    />
                  </div>

                  {validationErrors?.answer && (
                    <div className="max-h-8">
                      <p className="text-sm text-failure">
                        {validationErrors.answer?.[0]}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {activeQuestion.type === "T/F" && (
                <div>
                  <div>
                    <h3 className="text-text-secondary-2">
                      Choose Correct Answer
                    </h3>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={activeQuestion.answer === true}
                          onChange={() => {
                            if (activeQuestion.answer === true) return;
                            setActiveQuestion({
                              ...activeQuestion,
                              answer: true,
                            });
                          }}
                        />
                        True
                      </div>

                      <div className="flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={activeQuestion.answer === false}
                          onChange={() => {
                            if (activeQuestion.answer === false) return;
                            setActiveQuestion({
                              ...activeQuestion,
                              answer: false,
                            });
                          }}
                        />
                        False
                      </div>
                    </div>
                  </div>

                  {validationErrors?.answer && (
                    <div className="max-h-8">
                      <p className="text-sm text-failure">
                        {validationErrors.answer?.[0]}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {(activeQuestion.type === "multipleChoice" ||
                activeQuestion.type === "fillInBlank" ||
                activeQuestion.type === "T/F") && (
                <div>
                  <h3 className="text-text-secondary-2">
                    Enter Hint (Optional)
                  </h3>
                  <input
                    value={activeQuestion.hint ?? ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      setActiveQuestion({
                        ...activeQuestion,
                        hint: value,
                      });
                    }}
                    placeholder="The second aura farmer in Demon Slayer!"
                    className="px-3 border border-text-secondary text-lg w-full outline-0"
                  />
                </div>
              )}
            </form>
          </div>

          <div onClick={() => createQuestion(activeQuestion)}>
            <button className="bg-surface/30 py-1 px-3 w-full surface-pixel-border cursor-pointer">
              Add Question
            </button>
          </div>
        </div>

        <div className="basis-1/2 flex flex-col justify-between space-y-2">
          <div className="flex-1 overflow-y-auto [scrollbar-width:none]">
            Created Questions ({createdQuestions.length})
            <div className="flex flex-col space-y-3 px-3 py-3">
              {createdQuestions.map((q, idx) => (
                <div key={`${q.description}-${idx}`} className="flex gap-x-1.5">
                  <div className="px-1 dark-pixel-border w-full overflow-hidden whitespace-nowrap text-ellipsis">
                    {q.description}
                  </div>

                  <div
                    onClick={() => {
                      // Delete the question from the createdQuestions
                      const updatedCreatedQuestions = createdQuestions.filter(
                        (_q, qIdx) => qIdx !== idx,
                      );
                      setCreatedQuestions(updatedCreatedQuestions);
                    }}
                    className="cursor-pointer"
                  >
                    <DeleteIcon className="size-4 animate-jitter" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <button className="bg-accent/60 py-1 px-3 w-full accent-pixel-border cursor-pointer">
              Create Questions
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChatArea() {
  return <div className="[grid-area:chat] w-75 bg-surface-2"></div>;
}
