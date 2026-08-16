"use client";

import { useEffect, useRef } from "react";
import type { UIMessage } from "ai";
import { Bot, FileText, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { getMessageText } from "@/lib/chat-text";
import { useLocale } from "@/lib/i18n/locale-provider";
import { MarkdownContent } from "@/components/chat/markdown-content";

type MessageListProps = {
  messages: UIMessage[];
  isLoading: boolean;
};

export function MessageList({ messages, isLoading }: MessageListProps) {
  const { dict } = useLocale();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) {
      node.scrollTop = node.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto px-4 py-6"
      role="log"
      aria-label={dict.chat.messagesLabel}
      aria-live="polite"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        {messages.map((message) => {
          const isUser = message.role === "user";
          const text = getMessageText(message);
          const fileParts = message.parts.filter(
            (part): part is Extract<typeof part, { type: "file" }> =>
              part.type === "file",
          );

          return (
            <div
              key={message.id}
              className={`flex items-start gap-3 ${
                isUser ? "flex-row-reverse" : ""
              }`}
            >
              <Avatar
                className={`h-8 w-8 shrink-0 ${
                  isUser ? "bg-primary text-primary-foreground" : "bg-accent"
                }`}
              >
                <AvatarFallback>
                  {isUser ? (
                    <User className="size-4" aria-hidden="true" />
                  ) : (
                    <Bot className="size-4" aria-hidden="true" />
                  )}
                </AvatarFallback>
              </Avatar>

              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  isUser
                    ? "bg-message-user text-message-user-foreground rounded-tr-sm"
                    : "bg-muted text-foreground rounded-tl-sm"
                }`}
              >
                {fileParts.length > 0 ? (
                  <div
                    className="mb-2 flex flex-wrap items-center gap-1.5"
                    role="list"
                    aria-label={dict.chat.filesLabel}
                  >
                    {fileParts.map((part, index) => (
                      <span
                        key={`${part.filename}-${index}`}
                        role="listitem"
                        className="bg-background/10 flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium"
                      >
                        <FileText className="size-3" aria-hidden="true" />
                        <span className="max-w-40 truncate">
                          {part.filename}
                        </span>
                      </span>
                    ))}
                  </div>
                ) : null}

                {isUser ? (
                  <p className="break-words whitespace-pre-wrap">{text}</p>
                ) : (
                  <MarkdownContent text={text} />
                )}
              </div>
            </div>
          );
        })}

        {isLoading ? (
          <div className="flex items-start gap-3">
            <Avatar className="bg-accent h-8 w-8 shrink-0">
              <AvatarFallback>
                <Bot className="size-4" aria-hidden="true" />
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-56" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
