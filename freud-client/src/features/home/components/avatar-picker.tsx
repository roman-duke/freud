import { useEffect, type Dispatch, type SetStateAction } from "react";
import RightArrow from "../../../assets/icons/next.png";
import FairDie from "../../../assets/icons/fair-die.png";
import { images } from "../../../lib";

export default function AvatarPicker({
  currAvatarIdx,
  setCurrAvatarIdx,
}: {
  currAvatarIdx: number;
  setCurrAvatarIdx: Dispatch<SetStateAction<number>>;
}) {
  const handlePrevAvatar = () => {
    setCurrAvatarIdx((prev) => (prev !== 0 ? prev - 1 : prev));
  };

  const handleNextAvatar = () => {
    setCurrAvatarIdx((prev) => (prev !== images.length - 1 ? prev + 1 : prev));
  };

  const handleIdxRandomizer = () => {
    const pseudoRandom = Math.floor(Math.random() * images.length);
    setCurrAvatarIdx(pseudoRandom);
  };

  // This effect is not necessary actually, we can just wrap the logic in a
  // "updateAvatar" function and then call it in the respective event handlers
  // for the avatarIdx
  useEffect(() => {
    localStorage.setItem(
      import.meta.env.VITE_FREUD_AVATAR_KEY,
      JSON.stringify(currAvatarIdx),
    );
  }, [currAvatarIdx]);

  return (
    <div className="relative flex justify-center items-center gap-3.5">
      {/* Left Arrow */}
      <div onClick={handlePrevAvatar} className="cursor-pointer animate-jitter">
        <img src={RightArrow} className="rotate-180 size-11" />
      </div>

      {/* The viewport for the avatars */}
      <div className="size-24 overflow-hidden">
        <div
          className="flex gap-x-1.5 transition-transform duration-300 ease-in-out"
          style={{
            transform: `translateX(calc(${-currAvatarIdx} * 6px - ${currAvatarIdx * 100}%))`,
          }}
        >
          {images.map((imgSrc, idx) => (
            <img
              key={idx}
              src={imgSrc}
              className="size-24 shrink-0 animate-jitter"
            />
          ))}
        </div>
      </div>

      {/* Right Arrow */}
      <div onClick={handleNextAvatar} className="cursor-pointer animate-jitter">
        <img src={RightArrow} className="size-11" />
      </div>

      <div
        onClick={handleIdxRandomizer}
        className="absolute right-0 top-0 animate-jitter cursor-pointer"
      >
        <img src={FairDie} className="size-7" />
      </div>
    </div>
  );
}
