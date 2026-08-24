"use client";

import * as React from "react";
import type { UIMessage } from "ai";
import type { ChatSessionMeta } from "@/lib/sessions/types";
import {
  createSessionStorage,
  generateSessionId,
} from "@/lib/sessions/storage";
import { getMessageText } from "@/lib/chat-text";

export const DEFAULT_TITLE = "New chat";
export const MAX_SESSION_TITLE_LENGTH = 80;

export function normalizeSessionTitle(title: string): string | null {
  const normalized = title.replace(/\s+/g, " ").trim();
  if (!normalized) return null;
  return normalized.slice(0, MAX_SESSION_TITLE_LENGTH).trimEnd();
}

export function sessionMatchesQuery(
  session: Pick<ChatSessionMeta, "title">,
  messages: UIMessage[],
  query: string,
): boolean {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return true;

  const searchableText = [
    session.title,
    ...messages.flatMap((message) => [
      getMessageText(message),
      ...message.parts.flatMap((part) =>
        part.type === "file" && part.filename ? [part.filename] : [],
      ),
    ]),
  ]
    .join(" ")
    .toLocaleLowerCase();

  return searchableText.includes(normalizedQuery);
}

export function deriveSessionTitle(messages: UIMessage[]): string | null {
  const firstUser = messages.find((message) => message.role === "user");
  if (!firstUser) return null;
  const text = getMessageText(firstUser).trim();
  if (!text) return null;
  const collapsed = text.replace(/\s+/g, " ").trim();
  return collapsed.length > 50
    ? `${collapsed.slice(0, 50).trimEnd()}…`
    : collapsed;
}

type SessionContextValue = {
  sessions: ChatSessionMeta[];
  activeSessionId: string | null;
  loaded: boolean;
  getSessionMessages: (id: string) => UIMessage[];
  createSession: () => void;
  selectSession: (id: string) => void;
  renameSession: (id: string, title: string) => boolean;
  searchSessions: (query: string) => ChatSessionMeta[];
  deleteSession: (id: string) => void;
  updateSessionMessages: (id: string, messages: UIMessage[]) => void;
  setKnowledgeEnabled: (id: string, enabled: boolean) => void;
};

const SessionContext = React.createContext<SessionContextValue | undefined>(
  undefined,
);

const storage = createSessionStorage();

let sessions: ChatSessionMeta[] = [];
let messagesById = new Map<string, UIMessage[]>();
let activeSessionId: string | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

let snapshotCache: {
  sessions: ChatSessionMeta[];
  activeSessionId: string | null;
  loaded: boolean;
} = {
  sessions: [],
  activeSessionId: null,
  loaded: false,
};

const EMPTY_SNAPSHOT = snapshotCache;

function getSnapshot() {
  if (
    snapshotCache.sessions === sessions &&
    snapshotCache.activeSessionId === activeSessionId &&
    snapshotCache.loaded === loaded
  ) {
    return snapshotCache;
  }
  snapshotCache = { sessions, activeSessionId, loaded };
  return snapshotCache;
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
const dirtyIds = new Set<string>();

function scheduleSave(id: string) {
  dirtyIds.add(id);
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    void flushSave();
  }, 400);
}

async function flushSave() {
  for (const id of dirtyIds) {
    const meta = sessions.find((session) => session.id === id);
    if (!meta) continue;
    await storage.putSession({
      ...meta,
      messages: messagesById.get(id) ?? [],
    });
  }
  dirtyIds.clear();
}

function ensureActiveSession() {
  if (activeSessionId) {
    if (sessions.some((session) => session.id === activeSessionId)) return;
    if (messagesById.has(activeSessionId)) {
      const now = Date.now();
      sessions = [
        {
          id: activeSessionId,
          title: DEFAULT_TITLE,
          createdAt: now,
          updatedAt: now,
        },
        ...sessions,
      ];
      notify();
      return;
    }
  }
  if (sessions.length > 0) {
    activeSessionId = sessions[0]!.id;
  } else {
    const id = generateSessionId();
    const now = Date.now();
    sessions = [{ id, title: DEFAULT_TITLE, createdAt: now, updatedAt: now }];
    messagesById.set(id, []);
    activeSessionId = id;
    notify();
  }
}

function sortByUpdatedAt(list: ChatSessionMeta[]): ChatSessionMeta[] {
  return [...list].sort((a, b) => b.updatedAt - a.updatedAt);
}

let loadPromise: Promise<void> | null = null;

function load(): Promise<void> | null {
  if (loadPromise || loaded || typeof window === "undefined")
    return loadPromise;
  loadPromise = (async () => {
    try {
      const all = await storage.listSessions();
      sessions = sortByUpdatedAt(
        all.map(({ id, title, titleManuallySet, knowledgeEnabled, createdAt, updatedAt }) => ({
          id,
          title,
          titleManuallySet,
          knowledgeEnabled,
          createdAt,
          updatedAt,
        })),
      );
      messagesById = new Map(
        all.map((session) => [session.id, session.messages]),
      );
    } catch {
      sessions = [];
      messagesById = new Map();
    }
    loaded = true;
    ensureActiveSession();
    notify();
  })();
  return loadPromise;
}

function getSessionMessages(id: string): UIMessage[] {
  return messagesById.get(id) ?? [];
}

function createSession() {
  const id = generateSessionId();
  const now = Date.now();
  sessions = [
    ...sessions,
    { id, title: DEFAULT_TITLE, createdAt: now, updatedAt: now },
  ];
  messagesById.set(id, []);
  activeSessionId = id;
  notify();
}

function selectSession(id: string) {
  if (id === activeSessionId) return;
  activeSessionId = id;
  notify();
}

function renameSession(id: string, title: string): boolean {
  const normalizedTitle = normalizeSessionTitle(title);
  const index = sessions.findIndex((session) => session.id === id);
  const current = sessions[index];

  if (!normalizedTitle || !current) return false;

  const session: ChatSessionMeta = {
    ...current,
    title: normalizedTitle,
    titleManuallySet: true,
    updatedAt: Date.now(),
  };

  sessions = sortByUpdatedAt([
    ...sessions.slice(0, index),
    session,
    ...sessions.slice(index + 1),
  ]);
  notify();
  scheduleSave(id);
  return true;
}

function searchSessions(query: string): ChatSessionMeta[] {
  return sessions.filter((session) =>
    sessionMatchesQuery(session, messagesById.get(session.id) ?? [], query),
  );
}

function deleteSession(id: string) {
  sessions = sessions.filter((session) => session.id !== id);
  messagesById.delete(id);
  dirtyIds.delete(id);
  void storage.deleteSession(id);
  if (activeSessionId === id) {
    activeSessionId = null;
    ensureActiveSession();
  }
  notify();
}

function updateSessionMessages(id: string, nextMessages: UIMessage[]) {
  const index = sessions.findIndex((session) => session.id === id);
  const current = sessions[index];
  if (!current) return;
  if (messagesById.get(id) === nextMessages) return;
  messagesById.set(id, nextMessages);
  const title = current.titleManuallySet
    ? current.title
    : (deriveSessionTitle(nextMessages) ?? current.title);
  const session: ChatSessionMeta = {
    ...current,
    title,
    updatedAt: Date.now(),
  };
  sessions = sortByUpdatedAt([
    ...sessions.slice(0, index),
    session,
    ...sessions.slice(index + 1),
  ]);
  notify();
  scheduleSave(id);
}

function setKnowledgeEnabled(id: string, enabled: boolean) {
  const index = sessions.findIndex((session) => session.id === id);
  const current = sessions[index];
  if (!current || current.knowledgeEnabled === enabled) return;

  const session: ChatSessionMeta = {
    ...current,
    knowledgeEnabled: enabled,
    updatedAt: Date.now(),
  };
  sessions = sortByUpdatedAt([
    ...sessions.slice(0, index),
    session,
    ...sessions.slice(index + 1),
  ]);
  notify();
  scheduleSave(id);
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const snapshot = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => EMPTY_SNAPSHOT,
  );

  React.useEffect(() => {
    void load();
  }, []);

  React.useEffect(() => {
    const handlePageHide = () => {
      if (saveTimer) {
        clearTimeout(saveTimer);
        saveTimer = null;
        void flushSave();
      }
    };
    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, []);

  const value = React.useMemo<SessionContextValue>(
    () => ({
      sessions: snapshot.sessions,
      activeSessionId: snapshot.activeSessionId,
      loaded: snapshot.loaded,
      getSessionMessages,
      createSession,
      selectSession,
      renameSession,
      searchSessions,
      deleteSession,
      updateSessionMessages,
      setKnowledgeEnabled,
    }),
    [snapshot],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useChatSessions() {
  const context = React.useContext(SessionContext);
  if (!context) {
    throw new Error("useChatSessions must be used within a SessionProvider");
  }
  return context;
}
