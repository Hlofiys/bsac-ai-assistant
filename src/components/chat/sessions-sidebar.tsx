"use client";

import * as React from "react";
import {
  Clipboard,
  FileDown,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { copyText } from "@/lib/clipboard";
import {
  createChatMarkdown,
  downloadChatExport,
} from "@/lib/export/export-chat";
import { useLocale } from "@/lib/i18n/locale-provider";
import {
  DEFAULT_TITLE,
  MAX_SESSION_TITLE_LENGTH,
  useChatSessions,
} from "@/lib/sessions/session-store";
import type { ChatSession } from "@/lib/sessions/types";

function formatRelativeTime(timestamp: number, locale: string): string {
  const diff = Date.now() - timestamp;
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) {
    if (locale === "ru") return "только что";
    if (locale === "be") return "толькі што";
    return "just now";
  }
  if (diff < hour) {
    const n = Math.floor(diff / minute);
    if (locale === "ru") return `${n} мин назад`;
    if (locale === "be") return `${n} хвіл таму`;
    return `${n} min ago`;
  }
  if (diff < day) {
    const n = Math.floor(diff / hour);
    if (locale === "ru") return `${n} ч назад`;
    if (locale === "be") return `${n} гадз таму`;
    return `${n} h ago`;
  }
  if (diff < 7 * day) {
    const n = Math.floor(diff / day);
    if (locale === "ru") return `${n} дн назад`;
    if (locale === "be") return `${n} дзён таму`;
    return `${n} d ago`;
  }
  return new Date(timestamp).toLocaleDateString(
    locale === "ru" ? "ru-RU" : locale === "be" ? "be-BY" : "en-US",
    {
      month: "short",
      day: "numeric",
    },
  );
}

type SessionsSidebarProps = {
  onNavigate?: () => void;
};

export function SessionsSidebar({ onNavigate }: SessionsSidebarProps) {
  const { dict, locale } = useLocale();
  const {
    sessions,
    activeSessionId,
    selectSession,
    createSession,
    getSessionMessages,
    renameSession,
    searchSessions,
    deleteSession,
  } = useChatSessions();

  const [deleteTarget, setDeleteTarget] = React.useState<string | null>(null);
  const [renameTarget, setRenameTarget] = React.useState<string | null>(null);
  const [renameValue, setRenameValue] = React.useState("");
  const [renameError, setRenameError] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");

  const deleteCandidate = deleteTarget
    ? sessions.find((session) => session.id === deleteTarget)
    : null;
  const renameCandidate = renameTarget
    ? sessions.find((session) => session.id === renameTarget)
    : null;
  const visibleSessions = searchSessions(searchQuery);

  function handleNewChat() {
    createSession();
    onNavigate?.();
  }

  function handleSelect(id: string) {
    selectSession(id);
    onNavigate?.();
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    deleteSession(deleteTarget);
    setDeleteTarget(null);
  }

  function handleStartRename(id: string) {
    const session = sessions.find((candidate) => candidate.id === id);
    if (!session) return;

    setRenameTarget(id);
    setRenameValue(session.title === DEFAULT_TITLE ? "" : session.title);
    setRenameError(null);
  }

  function handleConfirmRename() {
    if (!renameTarget || !renameSession(renameTarget, renameValue)) {
      setRenameError(dict.sessions.renameRequired);
      return;
    }

    setRenameTarget(null);
    setRenameValue("");
    setRenameError(null);
  }

  function getExportSession(id: string): ChatSession | null {
    const session = sessions.find((candidate) => candidate.id === id);
    if (!session) return null;

    return {
      ...session,
      messages: getSessionMessages(id),
    };
  }

  async function handleCopyConversation(id: string) {
    const session = getExportSession(id);
    if (!session) return;

    try {
      await copyText(createChatMarkdown(session, dict.export));
      toast.add({ type: "success", title: dict.chat.copied });
    } catch {
      toast.add({ type: "error", title: dict.chat.copyFailed });
    }
  }

  function handleExport(id: string, format: "markdown" | "json") {
    const session = getExportSession(id);
    if (!session) return;
    downloadChatExport(session, format, dict.export);
  }

  return (
    <div className="bg-sidebar text-sidebar-foreground flex h-full min-h-0 flex-col">
      <div className="border-sidebar-border flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4">
        <h2 className="text-sidebar-foreground/60 text-xs font-semibold tracking-wider uppercase">
          {dict.sessions.label}
        </h2>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleNewChat}
          aria-label={dict.sessions.newChat}
        >
          <Plus aria-hidden="true" />
          {dict.sessions.newChat}
        </Button>
      </div>

      {sessions.length > 0 ? (
        <div className="border-sidebar-border border-b px-3 py-2">
          <div className="relative">
            <Search
              className="text-sidebar-foreground/50 pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={dict.sessions.searchPlaceholder}
              aria-label={dict.sessions.searchPlaceholder}
              className="border-sidebar-border bg-sidebar-accent/40 h-8 pr-8 pl-8 text-sm"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={dict.sessions.searchClear}
                className="text-sidebar-foreground/50 hover:text-sidebar-foreground absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {sessions.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
          <MessageSquare
            className="text-sidebar-foreground/40 size-8"
            aria-hidden="true"
          />
          <p className="text-sidebar-foreground/60 text-sm">
            {dict.sessions.empty}
          </p>
        </div>
      ) : visibleSessions.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
          <Search
            className="text-sidebar-foreground/40 size-8"
            aria-hidden="true"
          />
          <p className="text-sidebar-foreground/60 text-sm">
            {dict.sessions.noSearchResults}
          </p>
        </div>
      ) : (
        <ScrollArea className="min-h-0 flex-1">
          <ul className="flex flex-col gap-1 px-3 py-3">
            {visibleSessions.map((session) => {
              const isActive = session.id === activeSessionId;
              return (
                <li key={session.id}>
                  <div
                    className={cn(
                      "group flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/85 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelect(session.id)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                      aria-current={isActive ? "true" : undefined}
                    >
                      <MessageSquare
                        className={cn(
                          "size-3.5 shrink-0",
                          isActive
                            ? "text-sidebar-primary"
                            : "text-sidebar-foreground/50",
                        )}
                        aria-hidden="true"
                      />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium">
                          {session.title === DEFAULT_TITLE
                            ? dict.sessions.newChat
                            : session.title}
                        </span>
                        <span className="text-sidebar-foreground/55 text-xs">
                          {formatRelativeTime(session.updatedAt, locale)}
                        </span>
                      </span>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => setDeleteTarget(session.id)}
                      aria-label={dict.sessions.delete}
                      className="text-sidebar-foreground/50 hover:text-destructive opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            aria-label={dict.sessions.actions}
                            className="text-sidebar-foreground/50 hover:text-sidebar-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                          />
                        }
                      >
                        <MoreHorizontal aria-hidden="true" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-60">
                        <DropdownMenuItem
                          className="whitespace-nowrap"
                          onClick={() => handleStartRename(session.id)}
                        >
                          <Pencil aria-hidden="true" />
                          {dict.sessions.rename}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="whitespace-nowrap"
                          onClick={() =>
                            void handleCopyConversation(session.id)
                          }
                        >
                          <Clipboard aria-hidden="true" />
                          {dict.sessions.copyConversation}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="whitespace-nowrap"
                          onClick={() => handleExport(session.id, "markdown")}
                        >
                          <FileDown aria-hidden="true" />
                          {dict.sessions.exportMarkdown}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="whitespace-nowrap"
                          onClick={() => handleExport(session.id, "json")}
                        >
                          <FileDown aria-hidden="true" />
                          {dict.sessions.exportJson}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </li>
              );
            })}
          </ul>
        </ScrollArea>
      )}

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent showCloseButton={false} className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{dict.sessions.deleteConfirmTitle}</DialogTitle>
            <DialogDescription>
              {dict.sessions.deleteConfirmDescription}
              {deleteCandidate ? ` "${deleteCandidate.title}"` : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {dict.sessions.cancel}
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              <Trash2 aria-hidden="true" />
              {dict.sessions.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={renameTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setRenameTarget(null);
            setRenameError(null);
          }
        }}
      >
        <DialogContent showCloseButton={false} className="sm:max-w-sm">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleConfirmRename();
            }}
          >
            <DialogHeader>
              <DialogTitle>{dict.sessions.renameTitle}</DialogTitle>
              <DialogDescription>
                {dict.sessions.renameDescription}
                {renameCandidate ? ` "${renameCandidate.title}"` : ""}
              </DialogDescription>
            </DialogHeader>
            <Input
              autoFocus
              value={renameValue}
              onChange={(event) => {
                setRenameValue(event.target.value);
                setRenameError(null);
              }}
              placeholder={dict.sessions.renamePlaceholder}
              aria-label={dict.sessions.renamePlaceholder}
              maxLength={MAX_SESSION_TITLE_LENGTH}
              className="mt-4"
            />
            {renameError ? (
              <p role="alert" className="text-destructive mt-2 text-sm">
                {renameError}
              </p>
            ) : null}
            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenameTarget(null)}
              >
                {dict.sessions.cancel}
              </Button>
              <Button type="submit">{dict.sessions.renameSave}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
