import { Loader2, Paperclip, Send, X, Wand2 } from "lucide-react";
import React, { useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { chat_service } from "../context/AppContext";
import toast from "react-hot-toast";

interface MessageInputProps {
  selectedUser: string | null;
  message: string;
  setMessage: (message: string) => void;
  handleMessageSend: (e: any, imageFile?: File | null) => void;
}

const MessageInput = ({
  selectedUser,
  message,
  setMessage,
  handleMessageSend,
}: MessageInputProps) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [showAiMenu, setShowAiMenu] = useState(false);
  const [customPrompt, setCustomPrompt] = useState("");

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!message.trim() && !imageFile) return;

    setIsUploading(true);
    await handleMessageSend(e, imageFile);
    setImageFile(null);
    setIsUploading(false);
  };

  const handleAiCompose = async (tone: string) => {
    if (!message.trim()) {
      toast.error("Type a message first to use AI");
      setShowAiMenu(false);
      return;
    }
    
    setIsAiProcessing(true);
    setShowAiMenu(false);
    
    try {
      const token = Cookies.get("token");
      const { data } = await axios.post(
        `${chat_service}/api/v1/chat/ai/compose`,
        { text: message, tone, customPrompt },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(data.rewrittenText);
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to process AI");
    } finally {
      setIsAiProcessing(false);
    }
  };

  if (!selectedUser) return null;
  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 border-t border-gray-700 pt-2"
    >
      {imageFile && (
        <div className="relative w-fit">
          <img
            src={URL.createObjectURL(imageFile)}
            alt="preview"
            className="w-24 h-24 object-cover rounded-lg border border-gray-600"
          />
          <button
            type="button"
            className="absolute -top-2 -right-2 bg-black rounded-full p-1"
            onClick={() => setImageFile(null)}
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
      )}

      <div className="flex items-center gap-2">
        <label className="cursor-pointer bg-gray-700 hover:bg-gray-600 rounded-lg px-3 py-2 transition-colors">
          <Paperclip size={18} className="text-gray-300" />
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && file.type.startsWith("image/")) {
                setImageFile(file);
              }
            }}
          />
        </label>

        <div className="relative flex-1 flex items-center">
          <input
            type="text"
            className="w-full bg-gray-700 rounded-lg pl-4 pr-10 py-2 text-white placeholder-gray-400"
            placeholder={imageFile ? "Add a caption..." : "Type a message..."}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          
          <div className="absolute right-2 top-1/2 -translate-y-1/2 relative">
            <button
              type="button"
              disabled={!message.trim() || isAiProcessing}
              onClick={() => setShowAiMenu(!showAiMenu)}
              className="p-2 mr-1 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 transition-all text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              title="AI Sparkle"
            >
              {isAiProcessing ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
            </button>
            
            {showAiMenu && (
              <div className="absolute bottom-full right-0 mb-3 w-56 bg-gray-800 border border-purple-500/30 rounded-xl shadow-2xl overflow-hidden z-10 flex flex-col p-1 gap-1">
                <button type="button" onClick={() => handleAiCompose("Professional")} className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-700 text-sm text-gray-200 transition-colors">👔 Make Professional</button>
                <button type="button" onClick={() => handleAiCompose("Casual")} className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-700 text-sm text-gray-200 transition-colors">😎 Make Casual</button>
                <button type="button" onClick={() => handleAiCompose("Fix Grammar")} className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-700 text-sm text-gray-200 transition-colors">✨ Fix Grammar</button>
                <button type="button" onClick={() => handleAiCompose("Shorten")} className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-700 text-sm text-gray-200 transition-colors">✂️ Shorten</button>
                
                <div className="h-px bg-gray-700 my-1 w-full"></div>
                <div className="px-2 pb-1">
                  <p className="text-xs text-purple-400 mb-1 ml-1 font-semibold">Custom Prompt</p>
                  <div className="flex gap-1">
                    <input 
                      type="text" 
                      placeholder="e.g. Translate to Spanish" 
                      className="w-full bg-gray-900 border border-gray-600 rounded text-xs px-2 py-1.5 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (customPrompt.trim()) handleAiCompose("Custom");
                        }
                      }}
                    />
                    <button type="button" onClick={() => customPrompt.trim() && handleAiCompose("Custom")} className="bg-purple-600 hover:bg-purple-500 rounded px-2 text-white transition-colors flex items-center justify-center">
                      <Send size={12} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={(!imageFile && !message) || isUploading}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed text-white"
        >
          {isUploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </button>
      </div>
    </form>
  );
};

export default MessageInput;
