import AvatarPicker from "./components/avatar-picker";
import { images as sprites, USERNAMES } from "@/lib";
import { useWS } from "@/app/context/socket-context";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePlayers } from "@/app/context/player-context";
import { usePesudoRoute } from "@/app/context/pseudo-route-context";
import { getRandomUsername, uuid as uuidv4 } from "@/utils";
import EnteringRoom from "./components/loading-state";
import { useMusicTheme } from "@/app/context/home-theme";
import { unlock } from "./hooks/sound-effects";
import { useJoinRoom } from "@/hooks/join-room";
import { useRoom } from "@/app/context/room-context";
import {
  InvalidRoomCodeModal,
  NotificationModal,
} from "@/components/ui/notification-modal";

export default function Home() {
  const { resumeAudioLoop } = useMusicTheme();

  useEffect(() => {
    // Unlock and start the background music loop on user click
    document.addEventListener("click", resumeAudioLoop);

    // Also, unlock all the sound effects on click
    document.addEventListener("click", unlock);

    return () => {
      document.removeEventListener("click", unlock);
      document.removeEventListener("click", resumeAudioLoop);
    };
  }, []);

  return (
    <>
      <Menu />
      <Instructions />
    </>
  );
}

function Menu() {
  const { roomCode } = useRoom();
  const { setShouldConnect } = useWS();
  const { setRoute } = usePesudoRoute();
  const usernameInputRef = useRef<HTMLInputElement>(null);
  const { myself, setMyself } = usePlayers();
  const {
    setEnabled,
    invalidCode,
    setInvalidCode,
    joinRejected,
    setJoinRejected,
  } = useJoinRoom();

  const retrieveAvatarId = useCallback(() => {
    const avatarIdString = localStorage.getItem(
      import.meta.env.VITE_FREUD_AVATAR_KEY,
    );
    if (avatarIdString !== null) {
      const avatarId = JSON.parse(avatarIdString);
      return avatarId as number;
    }

    return Math.floor(Math.random() * sprites.length);
  }, []);
  const [creatingOrJoiningRoom, setCreatingOrJoiningRoom] = useState(false);
  const [avatarIdx, setAvatarIdx] = useState(retrieveAvatarId);

  const handleRoomJoin = (role: "host" | "player") => {
    // Trigger the connection to the web socket only if role is host
    if (role === "host") {
      setEnabled(true);
      setShouldConnect(true);
    } else {
      // Only automatically "joinRoom" if the url contains a room code in it
      if (roomCode) {
        setEnabled(true);
        setShouldConnect(true);
      } else {
        setRoute("joinRoom");
      }
    }
    setShouldConnect(true);

    // Update the flag for the loading state
    setCreatingOrJoiningRoom(true);

    const id = uuidv4();
    let username = usernameInputRef.current?.value;
    if (!username) {
      username = getRandomUsername(USERNAMES);
    }
    // Write this value to localStorage
    localStorage.setItem(import.meta.env.VITE_FREUD_USERNAME_KEY, username);

    const myself = { id, username, avatarId: avatarIdx, role, answered: false };
    setMyself(myself);
  };

  return (
    <div className="pixelated-border font-vt p-4 space-y-6 w-[80%] max-w-110">
      <div className="flex justify-between gap-1.5 mt-1">
        {/* <input className="px-2 border-accent border-2 light-pixel-border bg-white outline-0 text-base xl:text-xl flex-1 text-black" /> */}
        <input
          type="text"
          maxLength={21}
          autoComplete="off"
          spellCheck={false}
          ref={usernameInputRef}
          placeholder="Enter your username..."
          defaultValue={
            localStorage.getItem(import.meta.env.VITE_FREUD_USERNAME_KEY) ?? ""
          }
          className="px-2 py-1 light-pixel-border bg-white outline-0 text-base xl:text-xl flex-1 text-black"
        />
      </div>

      <AvatarPicker currAvatarIdx={avatarIdx} setCurrAvatarIdx={setAvatarIdx} />

      <div className="flex flex-col text-xl gap-y-5 mb-1">
        <button
          onClick={() => handleRoomJoin("player")}
          className="cursor-pointer bg-accent hover:bg-accent/80 font-semibold pixelated-border"
        >
          Play!
        </button>

        <button
          onClick={() => handleRoomJoin("host")}
          className="cursor-pointer bg-surface hover:bg-surface/80 brightness-150 pixelated-border"
        >
          Create Private Room
        </button>
      </div>

      {creatingOrJoiningRoom && (
        <EnteringRoom role={myself?.role === "host" ? "host" : "player"} />
      )}

      {invalidCode && (
        <InvalidRoomCodeModal
          handleModalVisibility={(visible) => {
            setInvalidCode(visible);
            setCreatingOrJoiningRoom(false);
          }}
        />
      )}

      {joinRejected && (
        <NotificationModal
          title="Room Full!"
          message="Sorry, that room is currently maxed out :("
          handleModalVisibility={(visible) => {
            setJoinRejected(visible);
            setCreatingOrJoiningRoom(false);
          }}
        />
      )}
    </div>
  );
}

type Tab = "about" | "howToPlay";

function Instructions() {
  const [activeTab, setActiveTab] = useState<Tab>("about");

  return (
    <div className="flex flex-col justify-end flex-1 w-full font-vt space-y-3 mt-14 md:mt-5">
      <div className="bg-surface/30 py-10">
        {/* Mobile: tabs + content */}
        <div className="flex flex-col items-center gap-y-4 px-6 md:hidden">
          <div className="flex gap-x-4">
            {(["about", "howToPlay"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-2xl cursor-pointer ${activeTab === tab ? "text-accent" : "text-text-secondary"}`}
              >
                {tab === "about" ? "About" : "How to Play"}
              </button>
            ))}
          </div>

          <div className="w-full">
            {activeTab === "about" && <AboutSection />}
            {activeTab === "howToPlay" && <HowToPlaySection />}
          </div>
        </div>

        {/* Desktop: two columns */}
        <div className="hidden md:flex justify-center gap-x-8 items-stretch">
          <div className="w-100 flex flex-col gap-y-2">
            <h3 className="text-3xl text-center text-surface-2">About</h3>
            <AboutSection />
          </div>
          <div className="w-100 flex flex-col gap-y-2">
            <h3 className="text-3xl text-center text-surface-2">How to Play</h3>
            <HowToPlaySection />
          </div>
        </div>
      </div>
    </div>
  );
}

function AboutSection() {
  return (
    <div
      className={`bg-surface/90 p-5 space-y-2 text-surface-2/60 flex-1 leading-px`}
    >
      <p className="text-lg">
        Freud is a real-time multiplayer party game where friends and family
        test how well they really know each other.
      </p>
      <br />
      <p className="text-lg">
        Answer trivia, draw and guess, or put your friends on the spot with
        custom questions. The lowest scorer at the end is declared the{" "}
        <span className="text-failure">fraud</span>.
      </p>
    </div>
  );
}

const STEPS = [
  {
    label: "1. Create or join",
    desc: "Host a private room or jump into a friend's game with a room code.",
  },
  {
    label: "2. Set up the round",
    desc: "The host picks a game mode — Personal Trivia, General Trivia, or Draw & Guess — and configures the round.",
  },
  {
    label: "3. Play together",
    desc: "Everyone answers timed questions round by round. Chat and trash-talk while you play.",
  },
  {
    label: "4. Score points",
    desc: "The quicker you answer correctly, the more points you earn. Wrong answers score nothing.",
  },
  {
    label: "5. Spot the fraud",
    desc: "After all rounds, the lowest scorer is declared the fraud. Don't let it be you.",
  },
];

function HowToPlaySection() {
  const [currentStep, setCurrentStep] = useState(0);
  const step = STEPS[currentStep];

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % STEPS.length);
    }, 6000);

    return () => clearInterval(intervalId);
  }, [step]);

  return (
    <div
      className={`bg-surface/90 p-5 flex flex-col justify-between text-surface-2/60 flex-1`}
    >
      <div>
        <p className="text-xl text-accent">{step.label}</p>
        <p className="text-lg">{step.desc}</p>
      </div>

      <div className="flex justify-center gap-x-2 mb-1 mt-4">
        {STEPS.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentStep(idx)}
            className={`size-2.5 cursor-pointer ${idx === currentStep ? "bg-accent" : "bg-text-secondary"}`}
          />
        ))}
      </div>
    </div>
  );
}
