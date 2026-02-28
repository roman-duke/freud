import { useState } from "react";
import Clock from "../../assets/icons/clock.png";
import { images } from "../../lib";
import type { Question } from "./lib/schema";
import { defaultQuestion } from "./lib/schema";
import DeleteIcon from "../../assets/icons/delete.svg?react";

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

  return (
    <div className="flex flex-col h-full p-4 space-y-3">
      <div>
        <h2 className="text-2xl leading-4">Create Your Questions</h2>
        <span className="text-text-secondary font-bold">
          {/* Use the questions builder below to create 5-20 questions about yourself. */}
          {/* Create 5-20 questions about yourself using the builder below. */}
          Build 5-20 personal questions about yourself. Make them guessable.
        </span>
      </div>

      <div className="flex-1 min-h-0 flex justify-between gap-x-5">
        <div className="basis-2/3 overflow-y-auto [scrollbar-width:none]">
          <h3 className="text-lg">Custom Question</h3>
          <form className="space-y-4">
            <div className="flex flex-col">
              <label>Question Description</label>
              <textarea
                value={activeQuestion.description}
                onChange={(e) =>
                  setActiveQuestion({
                    ...activeQuestion,
                    description: e.target.value,
                  })
                }
                placeholder="What is my last name?"
                className="px-2 py-1 border border-text-secondary overflow-y-auto max-h-62.5 resize-none outline-0 text-text-secondary"
              />
            </div>

            <div className="flex flex-col">
              Question Type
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
                    className="flex items-center gap-x-1 text-text-secondary"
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

            <div className="flex flex-col">
              Question Difficulty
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
                    className="flex items-center gap-x-1 text-text-secondary"
                  >
                    <input
                      type="checkbox"
                      checked={activeQuestion.difficulty === qD.difficulty}
                      onChange={() => {
                        if (activeQuestion.difficulty === qD.difficulty) return;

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

            <div className="flex flex-col">
              Question Time Limit (s)
              <input
                max={60}
                type="number"
                placeholder="30"
                value={activeQuestion.timeLimit}
                className="px-2 text-lg border border-text-secondary w-fit outline-0"
                onChange={(e) => {
                  const value = Number(e.target.value);
                  if (isNaN(value)) return;

                  setActiveQuestion({ ...activeQuestion, timeLimit: value });
                }}
              />
            </div>

            {activeQuestion.type === "multipleChoice" && (
              <>
                <div className="space-y-2">
                  <h3>Select the Correct Answer</h3>

                  {dynamicQuestionOptions.map((option, idx) => (
                    <div
                      key={`${option}-${idx}`}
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
                <h3>Enter Answer</h3>
                <input
                  placeholder="Jaeger"
                  className="px-3 border border-text-secondary text-lg w-full outline-0"
                />
              </div>
            )}

            {activeQuestion.type === "T/F" && (
              <div>
                <h3>Choose Correct Answer</h3>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={activeQuestion.answer === true}
                      onChange={() => {
                        if (activeQuestion.answer === true) return;
                        setActiveQuestion({ ...activeQuestion, answer: true });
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
                        setActiveQuestion({ ...activeQuestion, answer: false });
                      }}
                    />
                    False
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>

        <div className="basis-1/2">Created Questions (0)</div>
      </div>
    </div>
  );
}

function ChatArea() {
  return <div className="[grid-area:chat] w-75 bg-surface-2"></div>;
}
