"use client";

import React, { useState, useRef, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import { Send, Bot, User, AlertCircle, Loader2, Paperclip, X } from "lucide-react";
import { axiosInstance } from "@/lib/axios";

interface Message {
  role: "user" | "assistant" | "system";
  content: string;
  attachments?: { url: string; mimeType: string; }[];
}

interface ServerMessage {
  id: string;
  role: "USER" | "ASSISTANT" | "SYSTEM";
  content: string;
  attachments?: any;
  createdAt: string;
}

export default function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [attachments, setAttachments] = useState<{ url: string; mimeType: string; }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    const fetchConversation = async () => {
      try {
        const response = await axiosInstance.get(`/conversations/${id}`);
        const data = response.data;
        
        const mappedMessages: Message[] = data.messages.map((m: ServerMessage) => ({
          role: m.role.toLowerCase() as "user" | "assistant" | "system",
          content: m.content,
          attachments: m.attachments
        }));
        
        setMessages(mappedMessages);
      } catch (err: any) {
        console.error("Failed to fetch conversation:", err);
        if (err.response?.status === 404) {
          router.push("/chat");
        } else {
          setError("Failed to load conversation.");
        }
      } finally {
        setIsFetching(false);
      }
    };

    fetchConversation();
  }, [id, router]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!input.trim() && attachments.length === 0) || isLoading || isUploading) return;

    const userMessage: Message = { role: "user", content: input };
    if (attachments.length > 0) {
      userMessage.attachments = attachments;
    }
    const newConversation = [...messages, userMessage];
    
    setMessages([...newConversation, { role: "assistant", content: "" }]);
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setAttachments([]);
    setIsLoading(true);
    setError(null);

    try {
      const streamUrl = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/chat/stream`;
      const ctrl = new AbortController();
      abortControllerRef.current = ctrl;
      
      await fetchEventSource(streamUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: newConversation,
          conversationId: id
        }),
        signal: ctrl.signal,
        credentials: "include",
        async onopen(response) {
          if (response.ok) return;
          if (response.status >= 400 && response.status < 500 && response.status !== 429) {
            throw new Error(`Client error: ${response.status}`);
          } else {
            throw new Error(`Server error: ${response.status}`);
          }
        },
        onmessage(event) {
          if (event.data === "[DONE]") {
            setIsLoading(false);
            window.dispatchEvent(new Event("refreshConversations"));
            return;
          }

          try {
            const data = JSON.parse(event.data);
            if (data.error) {
              setError(data.error);
              setIsLoading(false);
              return;
            }

            if (data.content) {
              setMessages((prev) => {
                const newMsgs = [...prev];
                const lastIdx = newMsgs.length - 1;
                const lastMessage = newMsgs[lastIdx];
                if (lastMessage && lastMessage.role === "assistant") {
                  newMsgs[lastIdx] = { ...lastMessage, content: lastMessage.content + data.content };
                  return newMsgs;
                }
                return [...newMsgs, { role: "assistant", content: data.content }];
              });
            }
          } catch (err) {
            console.error("Error parsing SSE data:", err);
          }
        },
        onclose() {
          setIsLoading(false);
        },
        onerror(err) {
          console.error("fetchEventSource failed:", err);
          setError("Connection lost. Please try again.");
          setIsLoading(false);
          throw err;
        },
      });
    } catch (err: any) {
      console.error("Failed to start stream:", err);
      setError(err.message || "Something went wrong.");
      setIsLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError("Only JPEG, PNG, and WebP images are supported.");
      return;
    }

    setIsUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
      const uploadUrl = apiUrl.endsWith('/api') ? apiUrl + "/upload" : apiUrl.replace(/\/api$/, '') + "/api/upload";
      
      const response = await fetch(uploadUrl, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload image.");
      }
      const data = await response.json();
      setAttachments(prev => [...prev, { url: data.url, mimeType: data.mimeType || file.type }]);
    } catch (err: any) {
      console.error("Upload error:", err);
      setError(err.message || "Failed to upload image.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  if (isFetching) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white h-full">
        <Loader2 className="w-8 h-8 animate-spin text-neutral-800" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full bg-white relative">
      <div className="flex-1 overflow-y-auto w-full custom-scrollbar pb-32">
        <div className="max-w-3xl mx-auto px-4 md:px-8 py-8 md:py-12 space-y-8">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex gap-4 w-full animate-fade-in ${
                msg.role === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div className={`flex-shrink-0 w-8 h-8 md:w-10 md:h-10 rounded-2xl flex items-center justify-center shadow-sm ${
                msg.role === "assistant" 
                  ? "bg-neutral-900 text-white" 
                  : "bg-neutral-100 border border-neutral-200 text-neutral-600"
              }`}>
                {msg.role === "assistant" ? <Bot size={18} /> : <User size={18} />}
              </div>
              
              <div
                className={`flex flex-col max-w-[85%] md:max-w-[75%] ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                {/* Content Bubble */}
                <div
                  className={`px-5 py-3.5 text-[15px] leading-relaxed shadow-sm ${
                    msg.role === "user"
                      ? "bg-neutral-900 text-white rounded-3xl rounded-tr-md"
                      : "bg-white border border-neutral-200 text-neutral-800 rounded-3xl rounded-tl-md"
                  }`}
                >
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {msg.attachments.map((att, i) => (
                        <div key={i} className="relative group rounded-xl overflow-hidden bg-white/10 border border-white/20">
                          <img src={att.url} alt="Attachment" className="max-w-[200px] max-h-[200px] object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="whitespace-pre-wrap prose prose-sm md:prose-base prose-neutral max-w-none prose-p:leading-relaxed prose-pre:bg-neutral-900 prose-pre:text-neutral-100 prose-pre:shadow-lg prose-pre:border prose-pre:border-neutral-800">
                    {msg.content}
                    {isLoading && index === messages.length - 1 && msg.role === "assistant" && !msg.content && (
                      <div className="flex items-center gap-1.5 h-6">
                        <span className="w-2 h-2 rounded-full bg-neutral-400 animate-[bounce_1s_infinite_0ms]"></span>
                        <span className="w-2 h-2 rounded-full bg-neutral-400 animate-[bounce_1s_infinite_200ms]"></span>
                        <span className="w-2 h-2 rounded-full bg-neutral-400 animate-[bounce_1s_infinite_400ms]"></span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50/50 border border-red-100 text-red-700 rounded-2xl text-sm mx-auto max-w-2xl animate-fade-in shadow-sm">
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <AlertCircle size={16} className="text-red-600" />
              </div>
              <span className="font-medium">{error}</span>
            </div>
          )}
          
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-white via-white to-transparent pt-10 pb-4 px-4">
        <div className="max-w-3xl mx-auto">
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3 p-3 bg-white border border-neutral-200 rounded-2xl shadow-sm animate-fade-in">
              {attachments.map((att, i) => (
                <div key={i} className="relative group">
                  <img src={att.url} alt="Preview" className="h-16 w-16 object-cover rounded-xl shadow-sm border border-neutral-200" />
                  <button
                    type="button"
                    onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}
                    className="absolute -top-2 -right-2 bg-neutral-900 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-all shadow-md hover:bg-red-500 hover:scale-110"
                  >
                    <X size={12} strokeWidth={3} />
                  </button>
                </div>
              ))}
            </div>
          )}
          
          <div className="relative shadow-[0_2px_24px_-8px_rgba(0,0,0,0.1)] rounded-3xl bg-white border border-neutral-200/80 transition-shadow duration-300 focus-within:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.1)] focus-within:border-neutral-300">
            <input 
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileChange}
            />
            
            <form onSubmit={handleSend} className="flex items-end gap-2 p-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading || isUploading}
                className="flex-shrink-0 p-3 text-neutral-400 hover:text-neutral-800 hover:bg-neutral-100 rounded-2xl transition-all disabled:opacity-50"
              >
                <Paperclip size={20} />
              </button>
              
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Message Antigravity..."
                rows={1}
                className="w-full max-h-[200px] bg-transparent py-3.5 px-2 text-[15px] focus:outline-none resize-none custom-scrollbar leading-relaxed text-neutral-800 placeholder:text-neutral-400"
              />
              
              <button
                type="submit"
                disabled={isLoading || isUploading || (!input.trim() && attachments.length === 0)}
                className="flex-shrink-0 p-3 m-1 bg-neutral-900 text-white rounded-2xl hover:bg-neutral-800 disabled:bg-neutral-100 disabled:text-neutral-400 transition-all shadow-sm active:scale-95"
              >
                {isLoading || isUploading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Send size={18} className="ml-0.5" />
                )}
              </button>
            </form>
          </div>
          
          <p className="mt-3 text-center text-[11px] text-neutral-400 font-medium">
            Antigravity can make mistakes. Consider verifying important information.
          </p>
        </div>
      </div>
    </div>
  );
}