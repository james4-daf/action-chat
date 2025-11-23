"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ChatInterface from "./components/ChatInterface";
import Sidebar from "./components/Sidebar";
import ConversationHistory from "./components/chat/ConversationHistory";

export default function Home() {
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [loadedMessages, setLoadedMessages] = useState<any[] | null>(null);
  const [showConversations, setShowConversations] = useState(true);
  const [sidebarRefreshTrigger, setSidebarRefreshTrigger] = useState(0);
  const [conversationRefreshTrigger, setConversationRefreshTrigger] = useState(0);
  const pathname = usePathname();

  const handleSelectConversation = (conversationId: string, messages: any[]) => {
    setCurrentConversationId(conversationId);
    setLoadedMessages(messages);
  };

  const handleNewChat = () => {
    setCurrentConversationId(null);
    setLoadedMessages(null);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* Left Sidebar - Conversation History - FIXED */}
      <div className="w-64 border-r bg-gray-50 flex flex-col flex-shrink-0">
        <div className="p-4 border-b bg-white flex-shrink-0">
          <h1 className="text-xl font-bold text-gray-900 mb-4">
            <span className="text-purple-500">Action</span>Chat
          </h1>

          {/* Navigation */}
          <nav className="space-y-1">
            <Link
              href="/"
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                pathname === "/"
                  ? "bg-purple-100 text-purple-700"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <svg className="w-5 h-5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
              </svg>
              <span className="font-medium">Chat</span>
            </Link>
            <Link
              href="/tasks"
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                pathname === "/tasks"
                  ? "bg-purple-100 text-purple-700"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <svg className="w-5 h-5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
              </svg>
              <span className="font-medium">Tasks</span>
            </Link>
          </nav>
        </div>

        <ConversationHistory
          currentConversationId={currentConversationId}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          refreshTrigger={conversationRefreshTrigger}
        />
      </div>

      {/* Main Chat Area - SCROLLABLE CONTENT */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header - FIXED */}
        <header className="border-b bg-white px-6 py-4 flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-900">
            {currentConversationId ? "Conversation" : "New Chat"}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Chat with AI and turn conversations into actionable plans
          </p>
        </header>

        {/* Chat Interface - THIS SCROLLS */}
        <ChatInterface
          key={currentConversationId || "new"}
          initialConversationId={currentConversationId}
          initialMessages={loadedMessages}
          onConversationCreated={(conversationId) => {
            setConversationRefreshTrigger((prev) => prev + 1);
          }}
          onItemSaved={() => {
            setSidebarRefreshTrigger((prev) => prev + 1);
          }}
        />
      </div>

      {/* Right Sidebar - Saved Items - FIXED */}
      <Sidebar refreshTrigger={sidebarRefreshTrigger} />
    </div>
  );
}
