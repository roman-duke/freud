import { ChatArea } from "./components/area";
import { ChatInput } from "./components/input";

export function Chat() {
  return (
    <>
      <div className="[grid-area:chat] bg-surface-2 chat pixel-border text-[13px] overflow-y-scroll">
        <ChatArea />
      </div>

      <div className="bg-surface-2 relative [grid-area:chatInput] chat-input pl-1 pr-5">
        <ChatInput />
      </div>
    </>
  )
}
