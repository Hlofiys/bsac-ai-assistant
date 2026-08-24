import type { ChatSession } from "@/lib/sessions/types";

const DB_NAME = "bsac-ai-chat";
const DB_VERSION = 1;
const STORE_NAME = "sessions";

export function generateSessionId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `session-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 10)}`;
}

type DbLike = {
  listSessions: () => Promise<ChatSession[]>;
  putSession: (session: ChatSession) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
};

function withoutFileData(session: ChatSession): ChatSession {
  return {
    ...session,
    messages: session.messages.map((message) => ({
      ...message,
      parts: message.parts.map((part) =>
        part.type === "file" ? { ...part, url: "" } : part,
      ),
    })),
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("IndexedDB open failed"));
    request.onblocked = () => reject(new Error("IndexedDB open blocked"));
  });
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

function createDb(): DbLike {
  let dbPromise: Promise<IDBDatabase> | null = null;

  async function getDb(): Promise<IDBDatabase> {
    if (!dbPromise) dbPromise = openDatabase();
    return dbPromise;
  }

  return {
    async listSessions() {
      const db = await getDb();
      const transaction = db.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).getAll();
      const sessions = await requestToPromise(request);
      return sessions as ChatSession[];
    },
    async putSession(session) {
      const db = await getDb();
      const transaction = db.transaction(STORE_NAME, "readwrite");
      transaction.objectStore(STORE_NAME).put(withoutFileData(session));
      await new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () =>
          reject(transaction.error ?? new Error("IndexedDB put failed"));
        transaction.onabort = () =>
          reject(transaction.error ?? new Error("IndexedDB put aborted"));
      });
    },
    async deleteSession(id) {
      const db = await getDb();
      const transaction = db.transaction(STORE_NAME, "readwrite");
      transaction.objectStore(STORE_NAME).delete(id);
      await new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onerror = () =>
          reject(transaction.error ?? new Error("IndexedDB delete failed"));
        transaction.onabort = () =>
          reject(transaction.error ?? new Error("IndexedDB delete aborted"));
      });
    },
  };
}

export function createSessionStorage(): DbLike {
  if (typeof indexedDB === "undefined") {
    // Graceful degradation: in-memory storage when IndexedDB is unavailable.
    const map = new Map<string, ChatSession>();
    return {
      async listSessions() {
        return [...map.values()];
      },
      async putSession(session) {
        map.set(session.id, withoutFileData(session));
      },
      async deleteSession(id) {
        map.delete(id);
      },
    };
  }
  return createDb();
}
