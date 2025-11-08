import { useEffect, useRef, useState } from "react";
import { LuBotMessageSquare } from "react-icons/lu";
import { IoMdClose } from "react-icons/io";
import { useChat } from "../hooks/ai";
import remarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";
import { FaCopy, FaPaperPlane, FaPlus, FaRepeat, FaShare } from "react-icons/fa6";
import { RiChat1Fill } from "react-icons/ri";
import { motion, AnimatePresence } from "framer-motion";
import { convertImage } from "../utils";
import Analyzer from "./Analyzer";

const ChatBot = () => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("live"); // New state for tab control
  const { chats, loading, sendMessage, clearChats, loadChats } = useChat();
  const chatEndRef = useRef();
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [open]);

  useEffect(() => {
    loadChats();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim() && !imageFile) return;

    if (imageFile) {
      const formattedImage = await convertImage(imageFile);
      await sendMessage({ text: message, image: formattedImage });
      setImagePreview(null);
      setImageFile(null);
    } else {
      await sendMessage(message);
    }

    setMessage("");
  };

  const handleNewConversation = async () => await clearChats();

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImagePreview(URL.createObjectURL(file));
    setImageFile(file);
  };

  return (
    <>
      {/* Floating Bot Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 bg-primary right-6 z-10 w-12 h-12 rounded-full flex items-center justify-center text-white shadow-xl hover:scale-110 transition-transform"
        >
          <LuBotMessageSquare size={24} />
        </button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
  className="fixed w-full flex top-18 flex-col z-20 h-[calc(100vh-72px)] backdrop-blur-sm"
>
  {/* Tabs */}
  <div className="tabs tabs-lift w-full shrink-0">
    <button
      className={`tab ${activeTab === "live" ? "tab-active" : "bg-base-300"}`}
      onClick={() => setActiveTab("live")}
    >
      Live
    </button>
    <button
      className={`tab ${activeTab === "analysis" ? "tab-active" : "bg-base-300"}`}
      onClick={() => setActiveTab("analysis")}
    >
      New AI Analysis
    </button>
  </div>

  {/* Tab Contents */}
  {activeTab === "live" && (
    <motion.div
      className="relative w-full bg-base-100 shadow-2xl flex flex-col flex-1 overflow-hidden"
    >
      <button
        onClick={() => setOpen(false)}
        className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
      >
        <IoMdClose className="bg-base-200 rounded-full" size={32} />
      </button>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-scroll p-4 space-y-3">
        {chats.map((chat, i) => (
          <div key={i} className={`chat ${chat.role === "user" ? "chat-end" : "chat-start"}`}>
            <div className={`p-3 rounded-xl ${chat.role === "user" ? "bg-primary text-primary-content" : "bg-base-200 text-base-content"}`}>
              {chat.image && (
                <div className="rounded-lg overflow-hidden mb-2">
                  <img src={chat.image} alt="uploaded" className="max-h-48 rounded-lg object-cover" />
                </div>
              )}
              {typeof chat.text === "string" && (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {chat.text}
                </ReactMarkdown>
              )}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      {chats.length > 0 && (
          <div className="flex justify-center gap-3 mt-4 bg-transparent">
    <button className="btn btn-ghost btn-circle btn-sm">
      <FaCopy size={18} />
    </button>
    <button className="btn btn-ghost btn-circle btn-sm">
      <FaShare size={18} />
    </button>
    <button className="btn btn-ghost btn-circle btn-sm">
      <FaRepeat size={18} />
    </button>
    <button
      onClick={handleNewConversation}
      className="btn btn-ghost btn-circle btn-sm"
      >
      <RiChat1Fill size={18} />
    </button>
  </div>
)}
</div>


      {/* Input Bar */}
      <form
        onSubmit={handleSend}
        className="border-t border-base-300 p-3 flex gap-2 items-center flex-shrink-0"
      >
        <label htmlFor="fileInput" className="cursor-pointer">
          <FaPlus className="text-lg text-base-content/60 self-center" />
        </label>
        <input
          id="fileInput"
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleImageUpload}
        />

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend(e);
            }
          }}
          placeholder="Type your message..."
          className="w-full resize-none bg-transparent focus:outline-none p-1 max-h-24 overflow-y-auto"
          rows={1}
        />
        <button
          type="submit"
          disabled={loading || (!message.trim() && !imageFile)}
          className={`btn btn-circle btn-sm btn-primary ${loading ? "loading" : ""}`}
        >
          {!loading && <FaPaperPlane />}
        </button>
      </form>
    </motion.div>
  )}

  {/* New AI Analysis Tab */}
  {activeTab === "analysis" && (
    <motion.div
      className="relative w-full bg-base-100 shadow-2xl flex flex-col flex-1 p-6"
    >
      <button
        onClick={() => setOpen(false)}
        className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
      >
        <IoMdClose className="bg-base-200 rounded-full" size={32} />
      </button>
      <Analyzer/>

    </motion.div>
  )}
</motion.div>

        )}
      </AnimatePresence>
    </>
  );
};

export default ChatBot;
