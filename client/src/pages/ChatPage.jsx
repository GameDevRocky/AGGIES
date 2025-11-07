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
  const handleNewConversation = async (e) =>{
    e.preventDefault();
    await clearChats();
    }

  //Loads the User chats from backend
  useEffect(() =>{
    const helper = async () =>{
      await loadChats();
      }
    helper();
  }, [])

  //Scrolls the div to end of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats]);

  return (
    <div className="w-full h-screen flex flex-col relative">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 md:px-32 ">
        {/* Displays Chats in Div */} 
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
              {/*Takes the chat markdown language and parses it to show correctly in div*/} 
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
           {/* Starts a New Conversation when created*/} 
           <RiChatNewFill onClick={handleNewConversation} size={45}/> </div>}
        <div ref={chatEndRef} />
      </div>
      
      
      {/* Message Bar */} 
      <form
      
        onSubmit={handleSend}
        className="w-full sticky  bottom-0 text-sm left-0 p-4 bg-base-100 border-t border-base-300 flex items-center justify-center"
      >
        <div className="flex items-center gap-3 w-full max-w-3xl rounded-full border border-base-300 px-4 py-2">
          <FaPlus className="" />
          {/* This just allows for the text area to scale correctly */} 
          <textarea
  value={message}
  onChange={(e) => {
    setMessage(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 96) + "px";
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
