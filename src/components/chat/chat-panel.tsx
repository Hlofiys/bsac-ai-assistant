"use client";

import * as React from "react";
import type { UIMessage } from "ai";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { AlertCircle, ChevronDown, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatInput } from "@/components/chat/chat-input";
import { DocumentTools } from "@/components/documents/document-tools";
import { MessageList } from "@/components/chat/message-list";
import { PresetPrompts } from "@/components/chat/preset-prompts";
import { getFriendlyChatError } from "@/lib/chat-errors";
import { getMessageText } from "@/lib/chat-text";
import { filesToFileUIParts } from "@/lib/files/file-ui-parts";
import { useLocale } from "@/lib/i18n/locale-provider";
import { useChatSessions } from "@/lib/sessions/session-store";

type ChatPanelProps = {
  onPresentationFromDocuments?: (files: File[]) => void;
};

type PendingChatState = {
  input: string;
  files: File[];
};

export function ChatPanel({
  onPresentationFromDocuments,
}: ChatPanelProps = {}) {
  const { activeSessionId, loaded, getSessionMessages } = useChatSessions();
  const pendingRef = React.useRef<PendingChatState>({ input: "", files: [] });

  React.useEffect(() => {
    if (loaded && activeSessionId) {
      pendingRef.current = { input: "", files: [] };
    }
  }, [activeSessionId, loaded]);

  if (!loaded || !activeSessionId) {
    return (
      <ChatPanelFallback
        pendingRef={pendingRef}
        onPresentationFromDocuments={onPresentationFromDocuments}
      />
    );
  }

  return (
    <ChatPanelInner
      key={activeSessionId}
      sessionId={activeSessionId}
      initialMessages={getSessionMessages(activeSessionId)}
      pendingRef={pendingRef}
      onPresentationFromDocuments={onPresentationFromDocuments}
    />
  );
}

function ChatPanelFallback({
  pendingRef,
  onPresentationFromDocuments,
}: {
  pendingRef: React.RefObject<PendingChatState>;
  onPresentationFromDocuments?: (files: File[]) => void;
}) {
  const [input, setInput] = React.useState("");
  const [files, setFiles] = React.useState<File[]>([]);
  const [fileError, setFileError] = React.useState<string | null>(null);

  function handleInputChange(value: string) {
    pendingRef.current.input = value;
    setInput(value);
  }

  function handleFilesChange(next: File[]) {
    pendingRef.current.files = next;
    setFiles(next);
  }

  function handlePresetSelect(prompt: string) {
    const next = input.trim() ? `${input.trim()}\n\n${prompt}` : prompt;
    pendingRef.current.input = next;
    setInput(next);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <MessageList messages={[]} isLoading={false} />

      {fileError ? (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/10 mx-auto mb-2 flex w-full max-w-3xl items-center gap-3 rounded-lg border px-4 py-3"
        >
          <AlertCircle className="text-destructive size-4 shrink-0" />
          <p className="text-destructive flex-1 text-sm">{fileError}</p>
        </div>
      ) : null}

      <div className="mx-auto w-full max-w-3xl px-4 pt-2 pb-2">
        {files.length > 0 ? (
          <DocumentTools
            files={files}
            onClose={() => {
              setFiles([]);
              pendingRef.current.files = [];
              setFileError(null);
            }}
            onPresentation={onPresentationFromDocuments}
            isStreaming={false}
          />
        ) : null}
        <div className="min-w-0">
          <div className="hidden md:block">
            <PresetPrompts onSelect={handlePresetSelect} />
          </div>
        </div>
      </div>

      <ChatInput
        value={input}
        onChange={handleInputChange}
        onSubmit={() => undefined}
        onStop={() => undefined}
        files={files}
        onFilesChange={handleFilesChange}
        onFileError={setFileError}
        isStreaming={false}
        canSubmit={false}
      />
    </div>
  );
}

type ChatPanelInnerProps = {
  sessionId: string;
  initialMessages: UIMessage[];
  pendingRef: React.RefObject<PendingChatState>;
  onPresentationFromDocuments?: (files: File[]) => void;
};

function ChatPanelInner({
  sessionId,
  initialMessages,
  pendingRef,
  onPresentationFromDocuments,
}: ChatPanelInnerProps) {
  const { dict, locale } = useLocale();
  const { sessions, updateSessionMessages } = useChatSessions();
  const knowledgeEnabled =
    sessions.find((session) => session.id === sessionId)?.knowledgeEnabled ??
    false;

  const transport = React.useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        prepareSendMessagesRequest: ({ messages }) => ({
          body: {
            locale,
            knowledge: knowledgeEnabled,
            messages: messages.map((message) => {
              const text = message.parts
                .map((part) =>
                  part.type === "text" && typeof part.text === "string"
                    ? part.text
                    : "",
                )
                .join("");

              const attachments = message.parts
                .filter(
                  (part): part is Extract<typeof part, { type: "file" }> =>
                    part.type === "file" &&
                    typeof part.url === "string" &&
                    part.url.startsWith("data:"),
                )
                .map((part) => ({
                  filename: part.filename,
                  mediaType: part.mediaType ?? "",
                  dataUrl: part.url,
                }));

              return {
                role: message.role,
                content: text,
                ...(attachments.length > 0 ? { attachments } : {}),
              };
            }),
          },
        }),
      }),
    [knowledgeEnabled, locale],
  );

  const { messages, sendMessage, status, error, clearError, stop } = useChat({
    id: sessionId,
    transport,
    messages: initialMessages,
  });

  const consumedPromptRef = React.useRef(false);
  const pendingHandledRef = React.useRef(false);
  const sawAssistantTextRef = React.useRef(false);
  const [input, setInput] = React.useState("");
  const [files, setFiles] = React.useState<File[]>([]);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [emptyReplyError, setEmptyReplyError] = React.useState(false);
  const [presetsOpen, setPresetsOpen] = React.useState(false);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    const last = messages[messages.length - 1];
    if (last?.role === "assistant" && getMessageText(last).trim()) {
      sawAssistantTextRef.current = true;
    }
    if (status === "ready") {
      if (!sawAssistantTextRef.current && messages.some((m) => m.role === "assistant")) {
        setEmptyReplyError(true);
      }
      sawAssistantTextRef.current = false;
    }
  }, [messages, status]);

  React.useEffect(() => {
    if (pendingHandledRef.current) return;
    pendingHandledRef.current = true;
    const pending = pendingRef.current;
    if (pending.input) {
      setInput((current) => current || pending.input);
    }
    if (pending.files.length > 0) {
      setFiles(pending.files);
    }
  }, [pendingRef]);

  React.useEffect(() => {
    if (consumedPromptRef.current) return;
    const pendingPrompt = window.sessionStorage.getItem("bsac-pending-prompt");
    if (!pendingPrompt) return;
    const timer = window.setTimeout(() => {
      consumedPromptRef.current = true;
      window.sessionStorage.removeItem("bsac-pending-prompt");
      setInput((current) =>
        current.trim() ? `${current.trim()}\n\n${pendingPrompt}` : pendingPrompt,
      );
      textareaRef.current?.focus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  React.useEffect(() => {
    updateSessionMessages(sessionId, messages);
  }, [sessionId, messages, updateSessionMessages]);

  const isStreaming = status === "streaming" || status === "submitted";
  const canSubmit =
    (input.trim().length > 0 || files.length > 0) && !isStreaming;

  async function handleSubmitMessage() {
    if (!canSubmit) return;
    const text = input.trim();
    const attachments = files.length > 0 ? await filesToFileUIParts(files) : [];

    setInput("");
    setFiles([]);
    setFileError(null);
    setEmptyReplyError(false);
    sendMessage({
      text,
      files: attachments.length > 0 ? attachments : undefined,
    });
  }

  function handlePresetSelect(prompt: string) {
    setInput((current) =>
      current.trim() ? `${current.trim()}\n\n${prompt}` : prompt,
    );
    textareaRef.current?.focus();
  }

  function handleRetry() {
    const inputText = input.trim();
    const lastUserMessage = [...messages]
      .reverse()
      .find((message) => message.role === "user");

    const textToResend =
      inputText ||
      (lastUserMessage
        ? lastUserMessage.parts
            .map((part) =>
              part.type === "text" && typeof part.text === "string"
                ? part.text
                : "",
            )
            .join("")
        : "");

    const lastUserFiles = lastUserMessage?.parts
      .filter(
        (part): part is Extract<typeof part, { type: "file" }> =>
          part.type === "file" &&
          typeof part.url === "string" &&
          part.url.startsWith("data:"),
      )
      .map((part) => ({
        type: "file" as const,
        mediaType: part.mediaType ?? "",
        filename: part.filename,
        url: part.url,
      }));

    if (!textToResend && (!lastUserFiles || lastUserFiles.length === 0)) return;

    setInput("");
    setFiles([]);
    setFileError(null);
    clearError();
    sendMessage({
      text: textToResend,
      files:
        lastUserFiles && lastUserFiles.length > 0 ? lastUserFiles : undefined,
    });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <MessageList messages={messages} isLoading={status === "submitted"} />

      {error ? (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/10 mx-auto mb-2 flex w-full max-w-3xl items-center gap-3 rounded-lg border px-4 py-3"
        >
          <AlertCircle className="text-destructive size-4 shrink-0" />
          <p className="text-destructive flex-1 text-sm">
            {getFriendlyChatError(error, dict)}
          </p>
          <Button variant="outline" size="sm" onClick={handleRetry}>
            <RefreshCw className="size-3.5" aria-hidden="true" />
            {dict.chat.retry}
          </Button>
        </div>
      ) : fileError ? (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/10 mx-auto mb-2 flex w-full max-w-3xl items-center gap-3 rounded-lg border px-4 py-3"
        >
          <AlertCircle className="text-destructive size-4 shrink-0" />
          <p className="text-destructive flex-1 text-sm">{fileError}</p>
        </div>
      ) : emptyReplyError ? (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/10 mx-auto mb-2 flex w-full max-w-3xl items-center gap-3 rounded-lg border px-4 py-3"
        >
          <AlertCircle className="text-destructive size-4 shrink-0" />
          <p className="text-destructive flex-1 text-sm">
            {dict.chat.errors.serviceUnavailableRetry}
          </p>
          <Button variant="outline" size="sm" onClick={handleRetry}>
            <RefreshCw className="size-3.5" aria-hidden="true" />
            {dict.chat.retry}
          </Button>
        </div>
      ) : null}

      <div className="mx-auto w-full max-w-3xl px-4 pt-2 pb-2">
        {files.length > 0 ? (
          <DocumentTools
            files={files}
            onClose={() => {
              setFiles([]);
              setFileError(null);
            }}
            onPresentation={onPresentationFromDocuments}
            isStreaming={isStreaming}
          />
        ) : null}
        <div className="min-w-0">
          <div className="hidden md:block">
            <PresetPrompts
              onSelect={handlePresetSelect}
              disabled={isStreaming}
            />
          </div>

          <div className="md:hidden">
            <button
              type="button"
              aria-expanded={presetsOpen}
              onClick={() => setPresetsOpen((open) => !open)}
              className="bg-secondary text-secondary-foreground hover:bg-secondary/70 flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors"
            >
              <Sparkles className="size-3.5" aria-hidden="true" />
              {dict.presets.toggle}
              <ChevronDown
                className={`size-3.5 transition-transform ${
                  presetsOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
          {presetsOpen ? (
            <div className="mt-2 md:hidden">
              <PresetPrompts
                onSelect={handlePresetSelect}
                disabled={isStreaming}
              />
            </div>
          ) : null}
        </div>
      </div>

      <ChatInput
        ref={textareaRef}
        value={input}
        onChange={setInput}
        onSubmit={handleSubmitMessage}
        onStop={stop}
        files={files}
        onFilesChange={setFiles}
        onFileError={setFileError}
        isStreaming={isStreaming}
        canSubmit={canSubmit}
      />
    </div>
  );
}
