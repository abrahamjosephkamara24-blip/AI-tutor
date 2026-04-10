"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SendHorizonal, Loader2, Trash2, BookOpen } from "lucide-react";
import type { Message } from "@/types";

interface TutorChatProps {
  messages: Message[];
  onAddMessage: (msg: Message) => void;
  onUpdateLastMessage: (content: string) => void;
  onClearMessages: () => void;
  onTopicDetected: (topic: string) => void;
}

const SUGGESTED_QUESTIONS = [
  "Explain recursion with a simple example",
  "How does photosynthesis work?",
  "What is the Pythagorean theorem?",
  "Explain Newton's laws of motion",
  "What is machine learning?",
];

function extractTopic(content: string): string | null {
  const match = content.match(/TOPIC:\s*(.+?)(?:\s*—|\s*$)/m);
  return match ? match[1].trim() : null;
}

function stripTopicLine(content: string): string {
  return content.replace(/\nTOPIC:.*$/m, "").trim();
}

export default function TutorChat({
  messages,
  onAddMessage,
  onUpdateLastMessage,
  onClearMessages,
  onTopicDetected,
}: TutorChatProps) {
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: Date.now(),
    };
    onAddMessage(userMsg);
    setInput("");

    const assistantMsg: Message = {
      id: `a-${Date.now()}`,
      role: "assistant",
      content: "",
      timestamp: Date.now(),
    };
    onAddMessage(assistantMsg);
    setIsStreaming(true);

    try {
      const apiMessages = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      if (!response.ok) throw new Error("API error");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;
        onUpdateLastMessage(accumulated);
      }

      // Detect topic from completed message
      const topic = extractTopic(accumulated);
      if (topic) {
        onTopicDetected(topic);
        // Strip the TOPIC line from displayed content
        onUpdateLastMessage(stripTopicLine(accumulated));
      }
    } catch (err) {
      console.error(err);
      onUpdateLastMessage(
        "Sorry, I encountered an error. Please check your API key configuration."
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-surface-800">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-brand-400" />
          <span className="font-semibold text-surface-50">Tutor Chat</span>
        </div>
        {messages.length > 0 && (
          <button
            onClick={onClearMessages}
            className="flex items-center gap-1 text-xs text-surface-200 hover:text-red-400 transition-colors px-2 py-1 rounded hover:bg-surface-800"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-6 text-center">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-brand-700/30 flex items-center justify-center mb-4 mx-auto">
                <BookOpen className="w-7 h-7 text-brand-400" />
              </div>
              <h2 className="text-lg font-semibold text-surface-50 mb-1">
                Ask me anything
              </h2>
              <p className="text-sm text-surface-200 max-w-xs">
                I&apos;ll explain it step-by-step like a tutor, not just give
                you the answer.
              </p>
            </div>
            <div className="flex flex-col gap-2 w-full max-w-sm">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="text-left text-sm px-3 py-2 rounded-lg bg-surface-850 hover:bg-surface-800 border border-surface-800 hover:border-brand-700 text-surface-200 hover:text-brand-300 transition-all"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 animate-fade-in ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-700/40 flex items-center justify-center text-brand-300 text-xs font-bold mt-0.5">
                  AI
                </div>
              )}
              <div
                className={`max-w-[85%] ${
                  msg.role === "user"
                    ? "bg-brand-700 text-white rounded-2xl rounded-tr-sm px-4 py-3"
                    : "bg-surface-850 rounded-2xl rounded-tl-sm px-4 py-3 border border-surface-800"
                }`}
              >
                {msg.role === "user" ? (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </p>
                ) : (
                  <div className="prose-tutor text-sm">
                    {msg.content ? (
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content}
                      </ReactMarkdown>
                    ) : (
                      <span className="text-surface-200 flex items-center gap-1.5">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Thinking...
                      </span>
                    )}
                    {isStreaming &&
                      msg.id === messages[messages.length - 1]?.id && (
                        <span className="inline-block w-0.5 h-4 bg-brand-400 cursor-blink ml-0.5" />
                      )}
                  </div>
                )}
              </div>
              {msg.role === "user" && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-surface-800 flex items-center justify-center text-surface-200 text-xs font-bold mt-0.5">
                  You
                </div>
              )}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-surface-800">
        <div className="flex gap-2 items-end bg-surface-850 rounded-xl border border-surface-800 focus-within:border-brand-600 transition-colors px-3 py-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question… (Enter to send, Shift+Enter for newline)"
            rows={1}
            className="flex-1 bg-transparent resize-none outline-none text-sm text-surface-50 placeholder-surface-200/60 max-h-32 leading-relaxed"
            style={{ overflowY: input.includes("\n") ? "auto" : "hidden" }}
            disabled={isStreaming}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isStreaming}
            className="flex-shrink-0 w-8 h-8 rounded-lg bg-brand-600 hover:bg-brand-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
          >
            {isStreaming ? (
              <Loader2 className="w-4 h-4 text-white animate-spin" />
            ) : (
              <SendHorizonal className="w-4 h-4 text-white" />
            )}
          </button>
        </div>
        <p className="text-xs text-surface-200/50 mt-1.5 px-1">
          Powered by GPT-4o mini · Requires{" "}
          <code className="bg-surface-800 px-1 rounded">OPENAI_API_KEY</code>
        </p>
      </div>
    </div>
  );
}
