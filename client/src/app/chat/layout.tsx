"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  MessageSquare, 
  Plus, 
  Settings, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  Trash2,
  Edit2,
  Menu,
  X,
  Bot
} from "lucide-react";
import { axiosInstance } from "@/lib/axios";
import SettingsModal from "@/components/chat/SettingsModal";


interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
}
interface User {
  name: string;
  email: string;
}


export default function ChatLayout({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Open sidebar by default on desktop
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };
    
    // Set initial state
    handleResize();
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchConversations().finally(() => setIsLoading(false));
    fetchUser();

    const handleRefresh = () => {
      fetchConversations();
    };

    window.addEventListener("refreshConversations", handleRefresh);
    return () => {
      window.removeEventListener("refreshConversations", handleRefresh);
    };
  }, []);

  const fetchConversations = async () => {
    try {
      const response = await axiosInstance.get("/conversations");
      setConversations(response.data);
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
      setConversations([]);
    }
  };
  const fetchUser = async () => {
    try {
      const response = await axiosInstance.get("/user/me");
      setUser(response.data.user);
    } catch (error) {
      console.error("Failed to fetch user:", error);
    }
  };


  const handleStartRename = (e: React.MouseEvent, chat: Conversation) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingChatId(chat.id);
    setEditTitle(chat.title);
  };

  const handleRenameSubmit = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      setEditingChatId(null);
      return;
    }
    
    try {
      await axiosInstance.patch(`/conversations/${id}`, { title: editTitle.trim() });
      setConversations(prev => 
        prev.map(c => c.id === id ? { ...c, title: editTitle.trim() } : c)
      );
      setEditingChatId(null);
    } catch (error) {
      console.error("Failed to rename conversation:", error);
      setEditingChatId(null);
    }
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Escape') {
      setEditingChatId(null);
    }
  };

  const handleNewChat = () => {
    router.push("/chat");
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleLogout = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    try {
      await axiosInstance.post("/auth/logout");
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      router.push("/login");
    }
  };
  const handleDeleteChat = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await axiosInstance.delete(`/conversations/${id}`);
      setConversations(prev => prev.filter(c => c.id !== id));
      if (pathname === `/chat/${id}`) {
        router.push("/chat");
      }
    } catch (error) {
      console.error("Failed to delete conversation:", error);
    }
  };

  return (
    <div className="flex h-[100dvh] bg-white text-neutral-900 font-sans overflow-hidden w-full">
      {/* Sidebar overlay for mobile */}
      {isSidebarOpen && (
        <div 
          role="presentation"
          className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm z-40 md:hidden transition-opacity" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`${
          isSidebarOpen ? "translate-x-0 shadow-2xl md:shadow-none" : "-translate-x-full md:translate-x-0 md:w-0"
        } ${isSidebarOpen ? "w-72" : "w-0"} fixed md:relative z-50 h-full transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] bg-neutral-50/80 backdrop-blur-xl border-r border-neutral-200/60 flex flex-col flex-shrink-0`}
      >
        <div className="p-4 flex-shrink-0 flex items-center justify-between md:hidden">
          <div className="flex items-center gap-2.5 font-semibold text-neutral-800 text-lg">
            <div className="w-8 h-8 rounded-xl bg-neutral-900 flex items-center justify-center text-white shadow-md">
              <Bot size={18} strokeWidth={2.5} />
            </div>
            Antigravity
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-2 text-neutral-500 hover:bg-neutral-200/50 rounded-xl transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4 flex-shrink-0 mt-2 md:mt-0">
          <button
            type="button"
            onClick={handleNewChat}
            className="group w-full flex items-center justify-center gap-2 bg-white border border-neutral-200 hover:border-neutral-300 hover:shadow-sm text-neutral-800 rounded-2xl py-3 px-4 transition-all duration-200 font-medium shadow-[0_2px_8px_-4px_rgba(0,0,0,0.1)] active:scale-[0.98]"
          >
            <Plus size={18} className="text-neutral-500 group-hover:text-neutral-800 transition-colors" />
            <span>New Chat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 custom-scrollbar">
          <div className="px-3 pb-2 pt-4 flex items-center gap-2">
            <div className="h-px bg-neutral-200 flex-1"></div>
            <h3 className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
              Recent Chats
            </h3>
            <div className="h-px bg-neutral-200 flex-1"></div>
          </div>
          
          {isLoading ? (
            <div className="space-y-2 p-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 w-full bg-neutral-200/50 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center text-neutral-400 py-8 text-sm flex flex-col items-center gap-2">
              <MessageSquare size={24} className="opacity-20" />
              <span>No conversations yet</span>
            </div>
          ) : (
            conversations.map((chat) => (
              <Link
                key={chat.id}
                href={`/chat/${chat.id}`}
                onClick={() => window.innerWidth < 768 && setIsSidebarOpen(false)}
                className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                  pathname === `/chat/${chat.id}`
                    ? "bg-white text-neutral-900 font-medium shadow-sm border border-neutral-200/60"
                    : "hover:bg-neutral-200/50 text-neutral-600 border border-transparent"
                }`}
              >
                {editingChatId === chat.id ? (
                  <form 
                    onSubmit={(e) => handleRenameSubmit(e, chat.id)}
                    className="flex-1 flex items-center gap-2"
                    onClick={(e) => e.preventDefault()}
                  >
                    <MessageSquare size={16} className="flex-shrink-0 text-neutral-400" />
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => handleRenameKeyDown(e, chat.id)}
                      onBlur={(e) => handleRenameSubmit(e as unknown as React.FormEvent, chat.id)}
                      className="flex-1 bg-white border border-neutral-300 rounded-md px-2 py-1 text-sm outline-none w-full focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500 transition-all shadow-inner"
                      autoFocus
                    />
                  </form>
                ) : (
                  <>
                <MessageSquare size={16} className={`flex-shrink-0 transition-colors ${pathname === `/chat/${chat.id}` ? 'text-neutral-800' : 'text-neutral-400 group-hover:text-neutral-600'}`} />
                <span className="flex-1 truncate relative pr-8">
                  {chat.title}
                  <div className={`absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l ${pathname === `/chat/${chat.id}` ? 'from-white via-white to-transparent' : 'from-transparent group-hover:from-neutral-100 to-transparent'} transition-colors duration-200`} />
                </span>
                
                <div className={`absolute right-2 flex items-center opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-l ${pathname === `/chat/${chat.id}` ? 'from-white via-white' : 'from-neutral-100 via-neutral-100'} to-transparent pl-4`}>
                  <button
                    type="button"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleStartRename(e, chat); }}
                    className="p-1.5 text-neutral-400 hover:text-neutral-700 transition-colors rounded-md hover:bg-neutral-200/50"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteChat(e, chat.id)}
                    className="p-1.5 text-neutral-400 hover:text-red-600 transition-colors rounded-md hover:bg-red-50"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                  </>
                )}
              </Link>
            ))
          )}
        </div>

        <div className="p-4 space-y-1 flex-shrink-0 bg-neutral-50/80 backdrop-blur-xl">
          <button 
            type="button"
            onClick={() => setIsSettingsOpen(true)}

          >
            <Settings size={18} />
            <span>Settings</span>
          </button>
          <div className="h-px bg-neutral-200/60 w-full my-2"></div>
          <button 
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-600 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
          >
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative w-full h-[100dvh] overflow-hidden bg-white">
        {/* Mobile Header */}
        <div className="md:hidden flex-shrink-0 px-4 py-3 border-b border-neutral-100 flex items-center justify-between bg-white/80 backdrop-blur-xl sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 text-neutral-600 hover:bg-neutral-100 rounded-xl transition-colors active:scale-95"
            >
              <Menu size={24} strokeWidth={2.5} />
            </button>
            <div className="flex items-center gap-2.5 font-semibold text-neutral-800">
              <div className="w-7 h-7 rounded-xl bg-neutral-900 flex items-center justify-center text-white shadow-md">
                <Bot size={16} strokeWidth={2.5} />
              </div>
              Antigravity
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {user && (
              <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-neutral-100/50 border border-neutral-200/50">
                <div className="w-6 h-6 rounded-full bg-neutral-900 flex items-center justify-center text-[10px] font-bold text-white shadow-sm">
                  {user.name ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : user.email?.charAt(0).toUpperCase()}
                </div>
              </div>
            )}
            <button onClick={handleNewChat} className="p-2 -mr-2 text-neutral-600 hover:bg-neutral-100 rounded-xl transition-colors">
              <Plus size={24} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Desktop Header Profile Badge */}
        <div className="hidden md:flex absolute top-4 right-6 z-30 items-center gap-3">
          {user && (
            <div className="flex items-center gap-3 px-3 py-1.5 rounded-2xl bg-white/80 backdrop-blur-md border border-neutral-200/60 shadow-sm animate-fade-in">
              <div className="flex flex-col items-end hidden lg:flex">
                <span className="text-sm font-semibold text-neutral-800 leading-tight">{user.name || user.email?.split('@')[0]}</span>
                <span className="text-[10px] text-neutral-500 leading-tight">{user.email}</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-neutral-900 flex items-center justify-center text-xs font-bold text-white shadow-md border-2 border-white">
                {user.name ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : user.email?.charAt(0).toUpperCase()}
              </div>
            </div>
          )}
        </div>
        <div className="md:hidden flex-shrink-0 px-4 py-3 border-b border-neutral-100 flex items-center justify-between bg-white/80 backdrop-blur-xl sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 -ml-2 text-neutral-600 hover:bg-neutral-100 rounded-xl transition-colors active:scale-95"
          >
            <Menu size={24} strokeWidth={2.5} />
          </button>
          <div className="flex items-center gap-2.5 font-semibold text-neutral-800">
            <div className="w-7 h-7 rounded-xl bg-neutral-900 flex items-center justify-center text-white shadow-md">
              <Bot size={16} strokeWidth={2.5} />
            </div>
            Antigravity
          </div>
          <button onClick={handleNewChat} className="p-2 -mr-2 text-neutral-600 hover:bg-neutral-100 rounded-xl transition-colors">
            <Plus size={24} strokeWidth={2.5} />
          </button>
        </div>

        {/* Desktop Sidebar Toggle */}
        <button
          type="button"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className={`hidden md:flex absolute top-1/2 -translate-y-1/2 z-20 w-6 h-12 bg-white border border-neutral-200 rounded-r-xl shadow-sm items-center justify-center text-neutral-400 hover:text-neutral-800 hover:bg-neutral-50 transition-all duration-300 hover:w-7 ${
            isSidebarOpen ? "left-72" : "left-0"
          }`}
        >
          {isSidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>

        <div className="flex-1 overflow-hidden relative w-full flex flex-col h-full bg-white">
          {children}
        </div>
      </main>

      {/* Add global styles for scrollbar */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(0, 0, 0, 0.1);
          border-radius: 20px;
        }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb {
          background-color: rgba(0, 0, 0, 0.2);
        }
        
        /* Message styling */
        .prose pre {
          background-color: #171717 !important;
          border-radius: 0.75rem !important;
          margin-top: 1rem !important;
          margin-bottom: 1rem !important;
        }
        .prose code {
          background-color: rgba(0,0,0,0.05);
          padding: 0.2rem 0.4rem;
          border-radius: 0.375rem;
          font-size: 0.875em;
        }
        .prose pre code {
          background-color: transparent;
          padding: 0;
          color: #e5e5e5;
        }
        
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
      `}} />
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </div>

  );
}