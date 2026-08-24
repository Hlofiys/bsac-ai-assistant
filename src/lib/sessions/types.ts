import type { UIMessage } from "ai";

export type ChatSession = {
  id: string;
  title: string;
  titleManuallySet?: boolean;
  knowledgeEnabled?: boolean;
  messages: UIMessage[];
  createdAt: number;
  updatedAt: number;
};

export type ChatSessionMeta = Omit<ChatSession, "messages">;
