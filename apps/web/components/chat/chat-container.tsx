"use client";

import { Separator } from "@/components/ui/separator";
import { MessageList } from "./message-list";
import { ChatInput } from "./chat-input";

interface ChatContainerProps {
  messages: Array<{
    id?: string;
    role: "user" | "assistant";
    content: string;
  }>;
  input?: string;
  onInputChange?: (value: string) => void;
  onSubmit?: (text: string) => void;
  isLoading?: boolean;
}

export function ChatContainer({
  messages,
  input,
  onInputChange,
  onSubmit,
  isLoading,
}: ChatContainerProps) {
  const handleSubmit = onSubmit || (() => {});

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-slate-950">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-slate-900 to-slate-800 dark:from-slate-900 dark:to-slate-950 px-4 py-4">
        <h1 className="text-2xl font-bold text-white">TripitakaGPT</h1>
        <p className="text-sm text-slate-300">
          Retrieval-Augmented Generation powered by Siyabasa and Gemini
        </p>
      </div>

      {/* Messages */}
      <MessageList messages={messages} isLoading={isLoading} />

      {/* Input */}
      <ChatInput onSubmit={handleSubmit} disabled={isLoading} />
    </div>
  );
}
