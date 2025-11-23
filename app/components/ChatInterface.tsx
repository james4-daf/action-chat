"use client";

import { useState, useRef, useEffect } from "react";
import { DetectedAction } from "@/lib/action-detector";
import SaveItemModal from "./SaveItemModal";
import MessageBubble from "./chat/MessageBubble";
import TypingIndicator from "./chat/TypingIndicator";

interface FunctionResult {
  function: string;
  result?: any;
  error?: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  detectedAction?: DetectedAction;
  timestamp?: Date;
  functionResults?: FunctionResult[];
}

interface ChatInterfaceProps {
  initialConversationId?: string | null;
  initialMessages?: Message[] | null;
  onConversationCreated?: (conversationId: string) => void;
  onItemSaved?: () => void;
}

export default function ChatInterface({
  initialConversationId = null,
  initialMessages = null,
  onConversationCreated,
  onItemSaved,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages || []);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(initialConversationId);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [selectedContent, setSelectedContent] = useState<{
    content: string;
    type: string;
    messages?: Message[];
  } | null>(null);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedMessageIndices, setSelectedMessageIndices] = useState<Set<number>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: input,
      timestamp: new Date()
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          conversationId,
        }),
      });

      const data = await response.json();

      if (!conversationId && data.conversationId) {
        setConversationId(data.conversationId);
        // Notify parent that a new conversation was created
        onConversationCreated?.(data.conversationId);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.message.content,
          detectedAction: data.detectedAction,
          timestamp: new Date(),
          functionResults: data.functionResults,
        },
      ]);
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveItem = (content: string, type: string, messages?: Message[]) => {
    setSelectedContent({ content, type, messages });
    setShowSaveModal(true);
  };

  const toggleMessageSelection = (index: number) => {
    setSelectedMessageIndices((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        if (newSet.size < 5) {
          newSet.add(index);
        }
      }
      return newSet;
    });
  };

  const handleSaveSelectedMessages = () => {
    if (selectedMessageIndices.size === 0) return;

    const selectedMessages = Array.from(selectedMessageIndices)
      .sort((a, b) => a - b)
      .map((idx) => messages[idx]);

    // Combine messages with separators
    const combinedContent = selectedMessages
      .map((msg, idx) => {
        const roleLabel = msg.role === "user" ? "User" : "Assistant";
        return `[${roleLabel}]\n${msg.content}`;
      })
      .join("\n\n---\n\n");

    // Determine type from the first assistant message, or default to "note"
    const firstAssistantMsg = selectedMessages.find((msg) => msg.role === "assistant");
    const type = firstAssistantMsg?.detectedAction?.type || "note";

    handleSaveItem(combinedContent, type, selectedMessages);
    setIsSelectionMode(false);
    setSelectedMessageIndices(new Set());
  };

  const handleCancelSelection = () => {
    setIsSelectionMode(false);
    setSelectedMessageIndices(new Set());
  };

  const handleRegenerate = async (messageIndex: number) => {
    // Get all messages up to the one we want to regenerate
    const messagesUpToRegenerate = messages.slice(0, messageIndex);

    setMessages(messagesUpToRegenerate);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messagesUpToRegenerate,
          conversationId,
        }),
      });

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.message.content,
          detectedAction: data.detectedAction,
          timestamp: new Date(),
          functionResults: data.functionResults,
        },
      ]);
    } catch (error) {
      console.error("Failed to regenerate:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getFunctionResultDisplay = (functionResults?: FunctionResult[]) => {
    if (!functionResults || functionResults.length === 0) {
      return null;
    }

    return (
      <div className="mt-3 space-y-2">
        {functionResults.map((fr, idx) => {
          if (fr.error) {
            return (
              <div key={idx} className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <span className="text-red-500">❌</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-red-900">
                      Failed to execute {fr.function}
                    </div>
                    <div className="text-xs text-red-700 mt-1">{fr.error}</div>
                  </div>
                </div>
              </div>
            );
          }

          // Success display based on function type
          if (fr.function === "create_task") {
            return (
              <div key={idx} className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <span className="text-green-500">✓</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-green-900">
                      Task created: {fr.result?.task?.title}
                    </div>
                    {fr.result?.task?.dueDate && (
                      <div className="text-xs text-green-700 mt-1">
                        Due: {new Date(fr.result.task.dueDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          }

          if (fr.function === "create_multiple_tasks") {
            return (
              <div key={idx} className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <span className="text-green-500">✓</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-green-900">
                      Created {fr.result?.count} tasks
                    </div>
                    {fr.result?.tasks && fr.result.tasks.length > 0 && (
                      <div className="text-xs text-green-700 mt-1 space-y-1">
                        {fr.result.tasks.slice(0, 3).map((task: any, i: number) => (
                          <div key={i}>• {task.title}</div>
                        ))}
                        {fr.result.tasks.length > 3 && (
                          <div>• +{fr.result.tasks.length - 3} more...</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          }

          if (fr.function === "create_calendar_event") {
            return (
              <div key={idx} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <span className="text-blue-500">📅</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-blue-900">
                      Event created: {fr.result?.event?.title}
                    </div>
                    {fr.result?.event?.startTime && (
                      <div className="text-xs text-blue-700 mt-1">
                        {new Date(fr.result.event.startTime).toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          }

          if (fr.function === "complete_task") {
            return (
              <div key={idx} className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                <div className="flex items-start gap-2">
                  <span className="text-purple-500">✓</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-purple-900">
                      Task completed: {fr.result?.task?.title}
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          // Generic success display
          return (
            <div key={idx} className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <span className="text-gray-500">✓</span>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">
                    {fr.function} executed successfully
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const getActionButtons = (msg: Message) => {
    if (!msg.detectedAction || msg.detectedAction.confidence < 0.6) {
      return null;
    }

    const { type, canAddToCalendar, canCreateTasks, canSaveAsProject, canSaveAsCode } =
      msg.detectedAction;

    return (
      <div className="mt-3 flex flex-wrap gap-2">
        {canSaveAsProject && (
          <button
            onClick={() => handleSaveItem(msg.content, type)}
            className="px-3 py-1.5 bg-purple-500 hover:bg-purple-600 text-white text-sm rounded-lg transition-colors flex items-center gap-1"
          >
            <span>💾</span> Save as {type === "schedule" ? "Schedule" : "Plan"}
          </button>
        )}
        {canCreateTasks && (
          <button
            onClick={() => handleSaveItem(msg.content, "checklist")}
            className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg transition-colors flex items-center gap-1"
          >
            <span>✓</span> Create Tasks
          </button>
        )}
        {canAddToCalendar && (
          <button
            onClick={() => alert("Calendar integration coming soon!")}
            className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg transition-colors flex items-center gap-1"
          >
            <span>📅</span> Add to Calendar
          </button>
        )}
        {canSaveAsCode && (
          <button
            onClick={() => handleSaveItem(msg.content, "code")}
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-800 text-white text-sm rounded-lg transition-colors flex items-center gap-1"
          >
            <span>💻</span> Save Code
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Messages Area - SCROLLABLE */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 && (
            <div className="text-center mt-20 text-gray-500">
              <h2 className="text-2xl font-semibold mb-2">
                Start a conversation
              </h2>
              <p className="text-sm">
                Ask for plans, schedules, task lists, or anything else!
              </p>
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3 max-w-3xl mx-auto">
                <button
                  onClick={() => setInput("Create a sleep schedule for me")}
                  className="p-4 border border-gray-200 rounded-lg hover:border-purple-400 hover:bg-purple-50 transition-colors text-left"
                >
                  <div className="text-lg mb-1">😴</div>
                  <div className="font-medium text-sm">Sleep Schedule</div>
                  <div className="text-xs text-gray-500">
                    Get a personalized sleep plan
                  </div>
                </button>
                <button
                  onClick={() =>
                    setInput("Give me a workout routine for beginners")
                  }
                  className="p-4 border border-gray-200 rounded-lg hover:border-purple-400 hover:bg-purple-50 transition-colors text-left"
                >
                  <div className="text-lg mb-1">💪</div>
                  <div className="font-medium text-sm">Workout Plan</div>
                  <div className="text-xs text-gray-500">
                    Build a fitness routine
                  </div>
                </button>
                <button
                  onClick={() => setInput("Help me plan my week effectively")}
                  className="p-4 border border-gray-200 rounded-lg hover:border-purple-400 hover:bg-purple-50 transition-colors text-left"
                >
                  <div className="text-lg mb-1">📅</div>
                  <div className="font-medium text-sm">Weekly Plan</div>
                  <div className="text-xs text-gray-500">
                    Organize your schedule
                  </div>
                </button>
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div key={idx}>
              <MessageBubble
                message={msg}
                onRegenerate={msg.role === "assistant" ? () => handleRegenerate(idx) : undefined}
                isSelectionMode={isSelectionMode}
                isSelected={selectedMessageIndices.has(idx)}
                onToggleSelection={() => toggleMessageSelection(idx)}
                canSelect={selectedMessageIndices.size < 5 || selectedMessageIndices.has(idx)}
              />
              {msg.role === "assistant" && getFunctionResultDisplay(msg.functionResults)}
              {msg.role === "assistant" && !isSelectionMode && getActionButtons(msg)}
            </div>
          ))}

          {isLoading && <TypingIndicator />}

          <div ref={messagesEndRef} />
        </div>

        {/* Selection Mode Bar */}
        {isSelectionMode && (
          <div className="border-t bg-purple-50 p-4 flex-shrink-0">
            <div className="max-w-4xl mx-auto flex items-center justify-between">
              <div className="text-sm text-purple-900">
                {selectedMessageIndices.size > 0
                  ? `${selectedMessageIndices.size} message${selectedMessageIndices.size > 1 ? "s" : ""} selected (max 5)`
                  : "Select up to 5 messages to save"}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCancelSelection}
                  className="px-4 py-2 border border-purple-300 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveSelectedMessages}
                  disabled={selectedMessageIndices.size === 0}
                  className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  Save Selected ({selectedMessageIndices.size})
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Input Area - FIXED AT BOTTOM */}
        <div className="border-t bg-white p-4 flex-shrink-0">
          <form onSubmit={sendMessage} className="max-w-4xl mx-auto">
            <div className="flex gap-3">
              {!isSelectionMode && messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsSelectionMode(true)}
                  className="px-4 py-3 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
                >
                  Select Messages
                </button>
              )}
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading || isSelectionMode}
                placeholder="Ask for a plan, schedule, or task list..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim() || isSelectionMode}
                className="px-6 py-3 bg-purple-500 text-white rounded-xl hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      </div>

      {showSaveModal && selectedContent && (
        <SaveItemModal
          content={selectedContent.content}
          type={selectedContent.type}
          messages={selectedContent.messages}
          onItemSaved={onItemSaved}
          onClose={() => {
            setShowSaveModal(false);
            setSelectedContent(null);
          }}
        />
      )}
    </>
  );
}
