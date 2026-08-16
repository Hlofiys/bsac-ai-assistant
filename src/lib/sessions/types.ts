import type { UIMessage } from "ai";

export type ChatSession = {
  id: string;
  title: string;
  messages: UIMessage[];
  createdAt: number;
  updatedAt: number;
};

export type ChatSessionMeta = Omit<ChatSession, "messages">;