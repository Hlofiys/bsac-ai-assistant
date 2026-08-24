"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import { FileText, Paperclip, SendHorizonal, Square, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  FILE_ACCEPT,
  MAX_FILE_SIZE_BYTES,
  MAX_FILES_PER_MESSAGE,
  MAX_TOTAL_FILE_SIZE_BYTES,
  isSupportedFile,
} from "@/lib/files/file-limits";
import { interpolate } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/locale-provider";

type ChatInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop: () => void;
  files: File[];
  onFilesChange: (files: File[]) => void;
  onFileError: (error: string | null) => void;
  isStreaming: boolean;
  canSubmit: boolean;
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const ChatInput = forwardRef<HTMLTextAreaElement, ChatInputProps>(
  function ChatInput(
    {
      value,
      onChange,
      onSubmit,
      onStop,
      files,
      onFilesChange,
      onFileError,
      isStreaming,
      canSubmit,
    },
    ref,
  ) {
    const { dict } = useLocale();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
      const query = window.matchMedia("(max-width: 767px)");
      const update = () => setIsMobile(query.matches);
      update();
      query.addEventListener("change", update);
      return () => query.removeEventListener("change", update);
    }, []);

    function validateAndAdd(newFiles: File[]) {
      if (newFiles.length === 0) return;

      const errors: string[] = [];

      for (const file of newFiles) {
        if (file.size > MAX_FILE_SIZE_BYTES) {
          errors.push(
            interpolate(dict.chat.errors.fileTooLarge, {
              name: file.name,
              size: Math.floor(MAX_FILE_SIZE_BYTES / (1024 * 1024)),
            }),
          );
          continue;
        }
        if (!isSupportedFile(file)) {
          errors.push(
            interpolate(dict.chat.errors.unsupportedFile, { name: file.name }),
          );
          continue;
        }
      }

      if (errors.length > 0) {
        onFileError(errors[0] ?? null);
        return;
      }

      const combined = [...files, ...newFiles];
      if (combined.length > MAX_FILES_PER_MESSAGE) {
        onFileError(
          interpolate(dict.chat.errors.tooManyFiles, {
            count: MAX_FILES_PER_MESSAGE,
          }),
        );
        return;
      }

      const totalBytes = combined.reduce((total, file) => total + file.size, 0);
      if (totalBytes > MAX_TOTAL_FILE_SIZE_BYTES) {
        onFileError(
          interpolate(dict.chat.errors.filesTooLarge, {
            size: Math.floor(MAX_TOTAL_FILE_SIZE_BYTES / (1024 * 1024)),
          }),
        );
        return;
      }

      onFileError(null);
      onFilesChange(combined);
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        if (canSubmit) {
          onSubmit();
        }
      }
    }

    function handleRemoveFile(filename: string) {
      onFilesChange(files.filter((file) => file.name !== filename));
    }

    return (
      <form
        className="bg-background border-t"
        onSubmit={(event) => {
          event.preventDefault();
          if (canSubmit) {
            onSubmit();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!isStreaming) setIsDragging(true);
        }}
        onDragLeave={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node)) return;
          setIsDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          if (isStreaming) return;
          validateAndAdd(Array.from(event.dataTransfer.files));
        }}
      >
        <div className="mx-auto w-full max-w-3xl px-4 py-4">
          {files.length > 0 ? (
            <div
              className="mb-2 flex flex-wrap items-center gap-2"
              role="list"
              aria-label={dict.chat.filesLabel}
            >
              {files.map((file) => (
                <div
                  key={`${file.name}-${file.size}`}
                  role="listitem"
                  className="bg-secondary text-secondary-foreground flex items-center gap-1.5 rounded-full py-1 pr-1 pl-2 text-xs"
                >
                  <FileText className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="max-w-40 truncate font-medium">
                    {file.name}
                  </span>
                  <span className="text-secondary-foreground/70 shrink-0">
                    {formatFileSize(file.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFile(file.name)}
                    aria-label={interpolate(dict.chat.removeFile, {
                      name: file.name,
                    })}
                    className="text-secondary-foreground/70 hover:text-secondary-foreground focus-visible:ring-ring rounded-full p-0.5 transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <div
            className={`flex items-end gap-2 rounded-2xl border p-2 transition-colors ${
              isDragging ? "border-primary bg-primary/5" : "border-transparent"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={FILE_ACCEPT}
              multiple
              className="hidden"
              onChange={(event) => {
                const selected = Array.from(event.target.files ?? []);
                validateAndAdd(selected);
                event.target.value = "";
              }}
            />

            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={isStreaming}
              onClick={() => fileInputRef.current?.click()}
              aria-label={dict.chat.attach}
              title={dict.chat.attach}
              className="shrink-0"
            >
              <Paperclip className="size-4" aria-hidden="true" />
            </Button>

            <Textarea
              ref={ref}
              value={value}
              onChange={(event) => onChange(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                isMobile
                  ? dict.chat.inputPlaceholderMobile
                  : dict.chat.inputPlaceholder
              }
              aria-label={dict.chat.inputLabel}
              rows={1}
              autoFocus
              className="max-h-40 min-h-11 flex-1 resize-none border-none bg-transparent shadow-none focus-visible:ring-0"
            />

            {isStreaming ? (
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={onStop}
                aria-label={dict.chat.stop}
                title={dict.chat.stop}
                className="shrink-0"
              >
                <Square className="size-4 fill-current" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="icon"
                disabled={!canSubmit}
                aria-label={dict.chat.send}
                title={dict.chat.send}
                className="shrink-0"
              >
                <SendHorizonal className="size-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </form>
    );
  },
);
