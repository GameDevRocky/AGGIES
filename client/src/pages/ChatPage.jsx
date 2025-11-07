//React Imports
import { useState, useRef, useEffect } from "react";

//Icons
import { FaPlus, FaPaperPlane, FaShare } from "react-icons/fa6";
import { FaCopy } from "react-icons/fa";
import { CiShare2 } from "react-icons/ci";
import { FaRepeat } from "react-icons/fa6";
import { RiChatNewFill } from "react-icons/ri";

//Custom Hooks
import { useChat } from "../hooks/ai";

//External Imports
import remarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";

//ChatBot Page

const Chat = () => {
  const [message, setMessage] = useState("");

  //Gets functions and variables from custom hook
  const { chats, loading, sendMessage, startConversation, clearChats, loadChats } = useChat();

  //used for automatic convo scrolling - AI made this
  const chatEndRef = useRef(null);

  //Sends Message using custom hook
  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    await sendMessage(message);
    setMessage("");
  };

  //Makes a new Conversation through custom hook
  const handleNewConversation = async (e) => {
    e.preventDefault();
    await clearChats();
  };

  //Loads the User chats from backend
  useEffect(() => {
    const helper = async () => {
      await loadChats();
    };
    helper();
  }, []);

  //Scrolls the div to end of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats]);

  return (
    // **Mobile-First Layout:** Ensure full width and height on small screens
    <div className="w-full h-screen flex flex-col relative">
      {/* Chats Display Area */}
      {/* **Mobile Spacing Adjustment:** Reduced horizontal padding on mobile (p-4) vs desktop (md:px-32) */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 md:px-32">
        {/* Displays Chats in Div */}
        {chats &&
          chats.map((chat, index) => (
            <div
              key={index}
              // **Chat Bubble Font Size:** Adjusted text size for readability on mobile (text-sm)
              className={`chat text-sm tracking-wide leading-relaxed ${
                chat.role === "user" ? "chat-end" : "chat-start"
              }`}
            >
              <div
                // **Chat Bubble Style:** Simplified user bubble styling for mobile
                className={`max-w-[80%] ${
                  chat.role === "user"
                    ? " p-3 rounded-xl bg-accent text-accent-content" // Use bg-accent and rounded-xl for standard chat bubble look
                    : "p-3 rounded-xl bg-base-200 text-base-content" // Neutral background for AI/other role
                }`}
              >
                {/*Takes the chat markdown language and parses it to show correctly in div*/}
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {chat.text}
                </ReactMarkdown>
              </div>
            </div>
          ))}

        {/* Action Icons Divider - Adjusted sizes for mobile, centered them */}
        {chats && (
          // **Action Bar Refinements:** Centered on small screens, smaller icons
          <div className="divider flex justify-center py-4 space-x-4">
            <button className="btn btn-ghost btn-circle btn-sm">
              <FaCopy size={20} className="text-base-content" />
            </button>
            <button className="btn btn-ghost btn-circle btn-sm">
              <FaShare size={20} className="text-base-content" />
            </button>
            <button className="btn btn-ghost btn-circle btn-sm">
              <FaRepeat size={20} className="text-base-content" />
            </button>
            {/* Starts a New Conversation when created*/}
            <button
              onClick={handleNewConversation}
              className="btn btn-ghost btn-circle btn-sm"
            >
              <RiChatNewFill size={20} className="text-base-content" />
            </button>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Message Bar */}
      <form
        onSubmit={handleSend}
        // **Input Bar Positioning:** Fixed position at the bottom, full width, centered container
        className="w-full sticky bottom-0 text-base left-0 p-4 bg-base-100 border-t border-base-300 flex items-center justify-center"
      >
        {/* **Input Container:** max-w-xl is often a good size for mobile and desktop, gap-2 for tighter spacing */}
        <div className="flex items-end gap-2 w-full max-w-xl rounded-2xl border border-base-300 px-3 py-2">
          {/* **Plus Icon:** Smaller icon size and lighter color */}
          <FaPlus className="text-lg text-base-content/70 self-center" />
          {/* This just allows for the text area to scale correctly */}
          <textarea
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              const el = e.target;
              el.style.height = "auto";
              el.style.height = Math.min(el.scrollHeight, 100) + "px"; // Slightly increased max height
            }}
            onKeyDown={(e) => {
              // If Enter is pressed without Shift, send the message
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault(); // Prevent newline
                handleSend(e);
              }
            }}
            placeholder="Type your message..."
            ref={(el) => {
              if (el) {
                el.style.height = "20px"; // Min height for mobile touch target
                el.style.height = Math.min(el.scrollHeight, 100) + "px";
              }
            }}
            // **Textarea Styling:** Removed `textarea-ghost` for better visual focus, adjusted height settings
            className="w-full resize-none outline-none textarea-sm textarea-bordered border-none focus:outline-none min-h-[20px] h-auto max-h-[100px] overflow-y-auto leading-normal bg-transparent p-0"
          />

          {/* **Send Button:** Adjusted size for mobile touch target (btn-sm) */}
          <button
            type="submit"
            disabled={loading || !message.trim()} // Disabled when empty or loading
            className={`btn btn-circle btn-sm btn-primary shrink-0 self-end ${
              loading ? "loading" : ""
            }`}
          >
            {!loading && <FaPaperPlane className="text-lg" />}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;