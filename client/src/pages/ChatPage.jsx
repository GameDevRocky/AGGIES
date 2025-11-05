import { useState, useRef, useEffect } from "react";
import { useChat } from "../hooks/ai";
import { FaPlus, FaPaperPlane, FaShare } from "react-icons/fa6";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { FaCopy } from "react-icons/fa";
import { CiShare2 } from "react-icons/ci";
import { FaRepeat } from "react-icons/fa6";
import { RiChatNewFill } from "react-icons/ri";

const Chat = () => {
  const [message, setMessage] = useState("");
  const { chats, loading, sendMessage, startConversation, clearChats } = useChat();
  const chatEndRef = useRef(null);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    await sendMessage(message);
    setMessage("");
  };

  const handleNewConversation = async (e) =>{
    e.preventDefault();
    await clearChats();
    await startConversation();
    }

  useEffect(() =>{
    const helper = async () =>{
      await startConversation();
    }
    helper();
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats]);

  return (
    <div className="w-full h-screen flex flex-col relative">
      {/* CHAT MESSAGES */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        { chats && chats.map((chat, index) => (
          <div
            key={index}
            className={`chat text-sm tracking-wider leading-6 ${
              chat.role === "user" ? "chat-end" : "chat-start"
            }`}
          >
            <div
              className={` ${
                chat.role === "user"
                  ? " p-3 rounded-full chat-bubble-accent"
                  : ""
              }`}
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {chat.text}
              </ReactMarkdown>
            </div>
          </div>
        ))}
        { chats && <div className="divider text-2xl">
           <FaCopy size={40}/> 
           <FaShare size={45}/> 
           <FaRepeat size={45}/> 
           <RiChatNewFill onClick={handleNewConversation} size={45}/> </div>}
        <div ref={chatEndRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="w-full sticky  bottom-0 text-sm left-0 p-4 bg-base-100 border-t border-base-300 flex items-center justify-center"
      >
        <div className="flex items-center gap-3 w-full max-w-3xl rounded-full border border-base-300 px-4 py-2">
          <FaPlus className="" />
          <textarea
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              const el = e.target;
              el.style.height = "auto";
              el.style.height = Math.min(el.scrollHeight, 96) + "px";
            }}
            placeholder="Type your message..."
            ref={(el) => {
              if (el) {
                el.style.height = "12px";
                el.style.height = Math.min(el.scrollHeight, 96) + "px";
              }
            }}
            className="w-full resize-none outline-none textarea-sm textarea-ghost min-h-4 h-4 max-h-24 overflow-y-auto leading-tight"
          />
          <button
            type="submit"
            disabled={loading}
            className={`btn btn-circle btn-xs btn-primary ${
              loading ? "loading" : ""
            }`}
          >
            {!loading && <FaPaperPlane className="" />}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;
