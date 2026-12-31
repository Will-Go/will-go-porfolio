"use client";
import { createContext, useCallback, useContext, useState } from "react";
import axios from "axios";
import { Message } from "@/interfaces/IMessage";

interface ChatBotContextType {
  messages: Message[];
  addMessage: (content: string, sender: "user" | "bot") => void;
  clearMessages: () => void;
  isOpen: boolean;
  toggleChat: () => void;
  isChatUp?: boolean;
}

export const ChatBotContext = createContext<ChatBotContextType | null>(null);

export const useChatBot = () => {
  const context = useContext(ChatBotContext);
  if (!context) {
    throw new Error("useChatBot must be used within a ChatBotProvider");
  }
  return context;
};

function ChatBotProvider({
  children,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [isChatUp, setIsChatUp] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const addMessage = (content: string, sender: "user" | "bot") => {
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      sender,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  const clearMessages = () => {
    setMessages([]);
  };

  const checkChatStatus = async () => {
    try {
      const response = await axios.get("/api/chat/health");
      setIsChatUp(response.data.res);
    } catch (error) {
      console.error("Error checking chat status:", error);
      setIsChatUp(false);
    }
  };

  const toggleChat = useCallback(() => {
    // Re-check on every open so a recovered service becomes usable again.
    if (!isOpen) {
      checkChatStatus();
    }

    setIsOpen((prev) => !prev);
  }, [isOpen]);

  return (
    <ChatBotContext.Provider
      value={{
        messages,
        addMessage,
        clearMessages,
        isOpen,
        toggleChat,
        isChatUp,
      }}
    >
      {children}
    </ChatBotContext.Provider>
  );
}

export default ChatBotProvider;
