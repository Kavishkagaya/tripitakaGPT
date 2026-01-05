'use client';

import { useChat } from '@ai-sdk/react';
import { ChatContainer } from '@/components/chat/chat-container';
import { DefaultChatTransport } from 'ai';

export default function Chat() {
  const { messages, sendMessage, status } = useChat({
    api: '/api/chat',
    transport: new DefaultChatTransport(),
  });

  // Convert messages to the format expected by ChatContainer
  const formattedMessages = messages.map((msg) => ({
    id: msg.id,
    role: msg.role as 'user' | 'assistant',
    content: msg.parts?.map((part: any) => part.text).join('') || '',
  }));

  const handleSubmit = (text: string) => {
    if (text.trim()) {
      sendMessage({ text });
    }
  };

  const isLoading = status === 'submitted' || status === 'streaming';

  return (
    <ChatContainer
      messages={formattedMessages}
      onSubmit={handleSubmit}
      isLoading={isLoading}
    />
  );
}
