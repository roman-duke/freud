import { ChatArea } from "./components/area";
import { ChatInput } from "./components/input";

export function Chat() {
  return (
    <>
      <div className="[grid-area:chat] bg-surface-2 chat pixel-border text-[13px] md:text-base flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-scroll">
          <ChatArea />
        </div>

        <div className="relative pl-1 pr-5 desktop-chat-input border-2">
          <ChatInput />
        </div>
      </div>

      <div className="bg-surface-2 relative [grid-area:chatInput] chat-input pl-1 pr-5">
        <ChatInput />
      </div>
    </>
  )
}
