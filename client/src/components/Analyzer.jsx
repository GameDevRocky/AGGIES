import { useState } from "react";
import { MdAttachFile } from "react-icons/md";
import { useChat } from "../hooks/ai";
import remarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";

const Analyzer = () => {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState("");
  const { sendImage } = useChat();

  const handleSend = async () => {
    if (!image) return;
    setLoading(true);
    setResponse("");
    try {
      const res = await sendImage(image);
      const text = res.text
      setResponse(text || "No response received.");
    } catch (err) {
      console.error("Error analyzing image:", err);
      setResponse("An error occurred while analyzing the image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full p-6">
      {/* Upload area */}
      {!image && !loading && !response && (
        <div className="flex flex-col items-center justify-center border-2 border-dashed border-base-300 rounded-xl w-64 h-64 cursor-pointer hover:border-primary transition">
          <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer">
            <MdAttachFile size={48} className="text-base-content/40 hover:text-primary transition" />
            <span className="text-base-content/50 mt-2">Upload Image</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files[0] && setImage(e.target.files[0])}
            />
          </label>
        </div>
      )}

      {/* Image preview and actions */}
      {image && !loading && (
        <div className="flex flex-col items-center mt-4">
          <img
            src={URL.createObjectURL(image)}
            alt="Uploaded"
            className="max-w-xs max-h-64 rounded-xl shadow-lg"
          />
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => {
                setImage(null);
                setResponse("");
              }}
              className="btn btn-sm btn-outline btn-secondary"
            >
              Remove
            </button>
            <button
              onClick={handleSend}
              className="btn btn-sm btn-primary"
            >
              Analyze Image
            </button>
          </div>
        </div>
      )}

      {/* Loading spinner */}
      {loading && (
        <div className="flex flex-col items-center justify-center mt-8">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <p className="mt-4 text-base-content/70 font-medium">Analyzing image...</p>
        </div>
      )}

      {/* Response display */}
      {!loading && response && (
        <div className="mt-8 w-full max-w-2xl p-4 border border-base-300 rounded-xl shadow-md bg-base-100 overflow-y-scroll">
          <h2 className="text-lg font-semibold mb-2 text-primary">Analysis Result</h2>
          <div className="prose prose-sm max-w-none text-base-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {response}
            </ReactMarkdown>
          </div>
          <div className="mt-4">
            <button
              onClick={() => {
                setResponse("");
                setImage(null);
              }}
              className="btn btn-outline btn-sm"
            >
              Analyze Another Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analyzer;
