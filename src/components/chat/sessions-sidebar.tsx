"use client";

import * as React from "react";
import { MessageSquare, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n/locale-provider";
import { DEFAULT_TITLE, useChatSessions } from "@/lib/sessions/session-store";

function formatRelativeTime(timestamp: number, locale: string): string {
  const diff = Date.now() - timestamp;
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return locale === "ru" ? "только что" : "just now";
  if (diff < hour) {
    const n = Math.floor(diff / minute);
    return locale === "ru" ? `${n} мин назад` : `${n} min ago`;
  }
  if (diff < day) {
    const n = Math.floor(diff / hour);
    return locale === "ru" ? `${n} ч назад` : `${n} h ago`;
  }
  if (diff < 7 * day) {
    const n = Math.floor(diff / day);
    return locale === "ru" ? `${n} дн назад` : `${n} d ago`;
  }
  return new Date(timestamp).toLocaleDateString(
    locale === "ru" ? "ru-RU" : "en-US",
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
    deleteSession,
  } = useChatSessions();

  const [deleteTarget, setDeleteTarget] = React.useState<string | null>(null);

  const deleteCandidate = deleteTarget
    ? sessions.find((session) => session.id === deleteTarget)
    : null;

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
      ) : (
        <ScrollArea className="min-h-0 flex-1">
          <ul className="flex flex-col gap-1 px-3 py-3">
            {sessions.map((session) => {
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
    </div>
  );
}
