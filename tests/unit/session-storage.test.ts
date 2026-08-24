import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import {
  createSessionStorage,
  generateSessionId,
} from "@/lib/sessions/storage";
import type { ChatSession } from "@/lib/sessions/types";

function makeSession(overrides: Partial<ChatSession> = {}): ChatSession {
  const now = Date.now();
  return {
    id: generateSessionId(),
    title: "Test chat",
    messages: [],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe("createSessionStorage", () => {
  beforeEach(() => {
    globalThis.indexedDB = new IDBFactory() as unknown as IDBFactory;
  });

  afterEach(() => {
    // @ts-expect-error - cleanup the global we installed
    delete globalThis.indexedDB;
  });

  it("stores and lists sessions", async () => {
    const storage = createSessionStorage();
    const session = makeSession();

    await storage.putSession(session);

    const all = await storage.listSessions();
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({
      id: session.id,
      title: "Test chat",
      messages: [],
    });
  });

  it("updates an existing session in place", async () => {
    const storage = createSessionStorage();
    const session = makeSession({ title: "First title" });

    await storage.putSession(session);
    await storage.putSession({ ...session, title: "Updated title" });

    const all = await storage.listSessions();
    expect(all).toHaveLength(1);
    expect(all[0]!.title).toBe("Updated title");
  });

  it("does not persist attachment data URLs", async () => {
    const storage = createSessionStorage();
    const session = makeSession({
      messages: [
        {
          id: "user-1",
          role: "user",
          parts: [
            {
              type: "file",
              filename: "notes.txt",
              mediaType: "text/plain",
              url: "data:text/plain;base64,c2Vuc2l0aXZl",
            },
          ],
        },
      ],
    });

    await storage.putSession(session);

    const all = await storage.listSessions();
    const filePart = all[0]?.messages[0]?.parts[0];
    expect(filePart).toMatchObject({ filename: "notes.txt", url: "" });
  });

  it("deletes a session", async () => {
    const storage = createSessionStorage();
    const session = makeSession();

    await storage.putSession(session);
    await storage.deleteSession(session.id);

    expect(await storage.listSessions()).toHaveLength(0);
  });

  it("persists across storage instances backed by the same database", async () => {
    const storageA = createSessionStorage();
    const session = makeSession();
    await storageA.putSession(session);

    const storageB = createSessionStorage();
    const all = await storageB.listSessions();
    expect(all).toHaveLength(1);
    expect(all[0]!.id).toBe(session.id);
  });
});

describe("createSessionStorage without IndexedDB", () => {
  it("falls back to in-memory storage", async () => {
    // @ts-expect-error - simulate an environment without IndexedDB
    delete globalThis.indexedDB;

    const storage = createSessionStorage();
    const session = makeSession();

    await storage.putSession(session);
    expect(await storage.listSessions()).toHaveLength(1);

    await storage.deleteSession(session.id);
    expect(await storage.listSessions()).toHaveLength(0);
  });
});

describe("generateSessionId", () => {
  it("produces unique ids", () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateSessionId()));
    expect(ids.size).toBe(100);
  });
});
