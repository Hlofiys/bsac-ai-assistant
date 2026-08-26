"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { UIMessage } from "ai";
import { BookOpen, Bot, Copy, FileText, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { getMessageText } from "@/lib/chat-text";
import { copyText } from "@/lib/clipboard";
import { getBranding } from "@/lib/branding";
import { useLocale } from "@/lib/i18n/locale-provider";
import { MarkdownContent } from "@/components/chat/markdown-content";
import { interpolate } from "@/lib/i18n/dictionaries";

type KbSource = {
  filename: string;
  page?: number;
  section?: string;
};

function getKbSources(message: UIMessage): KbSource[] | null {
  for (const part of message.parts) {
    if (part.type !== "data-kb-sources") continue;
    const data = (part as { data?: unknown }).data;
    if (!Array.isArray(data)) return null;
    return data.filter((source): source is KbSource => {
      if (typeof source !== "object" || source === null) return false;
      const value = source as Record<string, unknown>;
      return (
        typeof value.filename === "string" &&
        (value.page === undefined || typeof value.page === "number") &&
        (value.section === undefined || typeof value.section === "string")
      );
    });
  }
  return null;
}

type MessageListProps = {
  messages: UIMessage[];
  isLoading: boolean;
};

export function MessageList({ messages, isLoading }: MessageListProps) {
  const { dict, locale } = useLocale();
  const scrollRef = useRef<HTMLDivElement>(null);
  const logoAlt = interpolate(dict.logoAlt, {
    appName: getBranding(locale).appName,
  });

  async function handleCopy(text: string) {
    try {
      await copyText(text);
      toast.add({ type: "success", title: dict.chat.copied });
    } catch {
      toast.add({ type: "error", title: dict.chat.copyFailed });
    }
  }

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
        {messages.length === 0 && !isLoading ? (
          <div className="flex flex-col items-center gap-4 py-14 text-center">
            <Image
              src="/home/logo-lab.webp"
              alt={logoAlt}
              width={120}
              height={120}
              priority
              className="h-24 w-24"
            />
            <p className="text-muted-foreground max-w-sm text-sm">
              {dict.chat.emptyHint}
            </p>
          </div>
        ) : null}

        {messages.map((message) => {
          const isUser = message.role === "user";
          const text = getMessageText(message);
          const kbSources = isUser ? null : getKbSources(message);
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
                  <>
                    <MarkdownContent text={text} />
                    {kbSources ? (
                      <div
                        className="border-border/70 bg-background/50 mt-3 rounded-lg border p-2.5"
                        data-testid="kb-sources"
                      >
                        <div className="text-muted-foreground mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                          <BookOpen className="size-3.5" aria-hidden="true" />
                          {dict.knowledge.sources}
                        </div>
                        {kbSources.length > 0 ? (
                          <ol className="space-y-1 text-xs">
                            {kbSources.map((source, index) => (
                              <li
                                key={`${source.filename}-${source.page ?? source.section ?? "source"}-${index}`}
                                className="text-muted-foreground flex gap-2"
                              >
                                <span className="text-foreground font-medium">
                                  [{index + 1}]
                                </span>
                                <span className="min-w-0">
                                  <span className="font-medium">
                                    {source.filename}
                                  </span>
                                  {source.page ? (
                                    <span>
                                      {" "}
                                      {interpolate(dict.knowledge.sourcePage, {
                                        page: source.page,
                                      })}
                                    </span>
                                  ) : null}
                                  {source.section ? (
                                    <span>
                                      {source.page ? ", " : " "}
                                      {interpolate(dict.knowledge.sourceSection, {
                                        section: source.section,
                                      })}
                                    </span>
                                  ) : null}
                                </span>
                              </li>
                            ))}
                          </ol>
                        ) : (
                          <p className="text-muted-foreground text-xs">
                            {dict.knowledge.noSources}
                          </p>
                        )}
                      </div>
                    ) : null}
                    {text.trim() ? (
                      <div className="mt-2 flex justify-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => void handleCopy(text)}
                          aria-label={dict.chat.copy}
                          title={dict.chat.copy}
                          data-testid="copy-message"
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <Copy aria-hidden="true" />
                        </Button>
                      </div>
                    ) : null}
                  </>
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
