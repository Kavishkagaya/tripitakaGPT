"use client";

import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Message } from "./message";

interface MessageListProps {
  messages: Array<{
    id?: string;
    role: "user" | "assistant";
    content: string;
  }>;
  isLoading?: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <ScrollArea className="flex-1">
      <div className="space-y-4 p-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-12 text-center">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              TripitakaGPT
            </h2>
            <p className="text-slate-600 dark:text-slate-300">
              Ask me anything about the Tripitaka (Pali Canon)
            </p>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <Message
                key={message.id || index}
                role={message.role}
                content={message.content}
              />
            ))}
            {isLoading && (
              <Message
                role="assistant"
                content="Thinking..."
                isLoading={true}
              />
            )}
            <div ref={scrollRef} />
          </>
        )}
      </div>
    </ScrollArea>
  );
}
