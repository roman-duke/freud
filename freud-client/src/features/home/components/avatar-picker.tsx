import { useState } from "react";
import RightArrow from "../../../assets/icons/next.png";
import FairDie from "../../../assets/icons/fair-die.png";

// Essentially, there are about 48 "sprites" for the user to select from
// Eager (synchronous) - loads all images immediately
const imageModules = import.meta.glob("../../../assets/sprites/*", {
  eager: true,
  import: "default",
});

// We convert to a simple array of urls for easy access
const images = Object.values(imageModules) as string[];

export default function AvatarPicker() {
  const [currAvatarIdx, setCurrAvatarIdx] = useState(0);

  const handlePrevAvatar = () => {
    setCurrAvatarIdx((prev) => (prev !== 0 ? prev - 1 : prev));
  };

  const handleNextAvatar = () => {
    setCurrAvatarIdx((prev) => (prev !== images.length ? prev + 1 : prev));
  };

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
          style={{ transform: `translateX(calc(${-currAvatarIdx} * 6px - ${currAvatarIdx * 100}%))` }}
        >
          {images.map((imgSrc, idx) => (
            <img key={idx} src={imgSrc} className="size-24 shrink-0 animate-jitter" />
          ))}
        </div>
      </div>

      {/* Right Arrow */}
      <div onClick={handleNextAvatar} className="cursor-pointer animate-jitter">
        <img src={RightArrow} className="size-11" />
      </div>

      <div className="absolute right-0 top-0 animate-jitter">
        <img src={FairDie} className="size-7"/>
      </div>
    </div>
  );
}
