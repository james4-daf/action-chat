"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp?: Date;
}

interface MessageBubbleProps {
  message: Message;
  onRegenerate?: () => void;
  isSelectionMode?: boolean;
  isSelected?: boolean;
  onToggleSelection?: () => void;
  canSelect?: boolean;
}

export default function MessageBubble({
  message,
  onRegenerate,
  isSelectionMode = false,
  isSelected = false,
  onToggleSelection,
  canSelect = true,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);

  const isUser = message.role === "user";

  const copyToClipboard = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} group`}>
      <div className={`max-w-3xl ${isUser ? "ml-auto" : "mr-auto"} flex items-start gap-3`}>
        {/* Selection checkbox */}
        {isSelectionMode && (
          <div className="pt-3">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onToggleSelection}
              disabled={!canSelect && !isSelected}
              className="w-5 h-5 rounded border-gray-300 text-purple-500 focus:ring-purple-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        )}
        {/* Message bubble */}
        <div
          className={`relative px-4 py-3 rounded-2xl flex-1 ${
            isSelected && isSelectionMode
              ? "ring-2 ring-purple-500 ring-offset-2"
              : ""
          } ${
            isUser
              ? "bg-purple-500 text-white"
              : "bg-gray-100 text-gray-900 border border-gray-200"
          } ${isSelectionMode ? "cursor-pointer hover:opacity-90" : ""}`}
          onClick={isSelectionMode && canSelect ? onToggleSelection : undefined}
        >
          {isUser ? (
            <div className="whitespace-pre-wrap">{message.content}</div>
          ) : (
            <div className="prose prose-sm max-w-none prose-invert:prose-purple">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  // Style code blocks
                  code: ({ node, inline, className, children, ...props }: any) => {
                    return inline ? (
                      <code className="px-1.5 py-0.5 bg-gray-200 rounded text-sm font-mono" {...props}>
                        {children}
                      </code>
                    ) : (
                      <code className="block bg-gray-200 p-3 rounded-lg overflow-x-auto text-sm font-mono" {...props}>
                        {children}
                      </code>
                    );
                  },
                  // Style lists
                  ul: ({ children }) => (
                    <ul className="list-disc list-inside space-y-1">{children}</ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal list-inside space-y-1">{children}</ol>
                  ),
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Action buttons (show on hover, hide in selection mode) */}
        {!isSelectionMode && (
          <div className="flex items-center gap-2 mt-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={copyToClipboard}
              className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
            >
              {copied ? "✓ Copied" : "Copy"}
            </button>

            {!isUser && onRegenerate && (
              <button
                onClick={onRegenerate}
                className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
              >
                🔄 Regenerate
              </button>
            )}

            {message.timestamp && (
              <span className="text-xs text-gray-400 ml-auto">
                {new Date(message.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
