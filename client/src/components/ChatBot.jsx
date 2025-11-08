import { useEffect, useRef, useState } from "react";
import { LuBotMessageSquare } from "react-icons/lu";
import { IoMdClose } from "react-icons/io";
import { useChat } from "../hooks/ai";
import remarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";
import { FaCopy, FaPaperPlane, FaPlus, FaRepeat, FaShare } from "react-icons/fa6";
import { RiChat1Fill } from "react-icons/ri";
import { motion, AnimatePresence } from "framer-motion";

const ChatBot = () => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const { chats, loading, sendMessage, clearChats, loadChats } = useChat();
  const chatEndRef = useRef();

  useEffect(() => {
    if (open) {
        document.body.style.overflow = "hidden"; // Prevent scroll
    } else {
        document.body.style.overflow = ""; // Restore scroll
    }

    // Cleanup in case component unmounts
    return () => {
        document.body.style.overflow = "";
    };
    }, [open]);


  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    await sendMessage(message);
    setMessage("");
  };

  const handleNewConversation = async () => await clearChats();

  useEffect(() => {
    loadChats();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats]);

  return (
    <>
      {/* Floating Bot Button */}

      { !open && (<button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 bg-primary w-12 h-12 rounded-full flex items-center justify-center text-white shadow-xl hover:scale-110 transition-transform"
      >
        <LuBotMessageSquare size={24} />
      </button>)}

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed w-full h-full z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="relative w-full max-w-lg h-[80vh] bg-base-100 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            >
              <button
                onClick={() => setOpen(false)}
                className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              >
                <IoMdClose size={24} />
              </button>

              {/* Chat Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {chats.map((chat, i) => (
                  <div
                    key={i}
                    className={`chat ${
                      chat.role === "user" ? "chat-end" : "chat-start"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-xl ${
                        chat.role === "user"
                          ? "bg-primary text-primary-content"
                          : "bg-base-200 text-base-content"
                      }`}
                    >
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {chat.text}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))}

                {chats.length > 0 && (
                  <div className="flex justify-center gap-3 mt-4">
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
                <div ref={chatEndRef} />
              </div>

              {/* Input Bar */}
              <form
                onSubmit={handleSend}
                className="border-t border-base-300 p-3 flex gap-2"
              >
                <FaPlus className="text-lg text-base-content/60 self-center" />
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
                  disabled={loading || !message.trim()}
                  className={`btn btn-circle btn-sm btn-primary ${
                    loading ? "loading" : ""
                  }`}
                >
                  {!loading && <FaPaperPlane />}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatBot;
