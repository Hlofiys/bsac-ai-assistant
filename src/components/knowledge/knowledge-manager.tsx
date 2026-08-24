"use client";

import * as React from "react";
import { Database, Loader2, RefreshCw, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FILE_ACCEPT } from "@/lib/files/file-limits";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { KnowledgeDocumentSummary } from "@/lib/knowledge/types";

const PASSWORD_STORAGE_KEY = "bsac-knowledge-admin-password";

type ApiResponse = {
  success?: boolean;
  documents?: KnowledgeDocumentSummary[];
  error?: { message?: string };
};

export function KnowledgeManager() {
  const { dict } = useLocale();
  const [password, setPassword] = React.useState("");
  const [documents, setDocuments] = React.useState<KnowledgeDocumentSummary[]>(
    [],
  );
  const [authenticated, setAuthenticated] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function request(
    path: string,
    init: RequestInit = {},
    secret = password,
  ): Promise<ApiResponse> {
    const response = await fetch(path, {
      ...init,
      headers: {
        ...(init.headers ?? {}),
        "x-admin-password": secret,
      },
    });
    const data = (await response
      .json()
      .catch(() => null)) as ApiResponse | null;
    if (!response.ok) {
      const message = data?.error?.message;
      if (response.status === 503)
        throw new Error(message || dict.knowledge.notConfigured);
      if (response.status === 401)
        throw new Error(dict.knowledge.wrongPassword);
      throw new Error(message || dict.knowledge.genericError);
    }
    return data ?? {};
  }

  async function load(secret: string) {
    setIsLoading(true);
    setError(null);
    try {
      const data = await request("/api/knowledge/admin", {}, secret);
      setDocuments(data.documents ?? []);
      setAuthenticated(true);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(PASSWORD_STORAGE_KEY, secret);
      }
    } catch (caught) {
      setAuthenticated(false);
      setError(
        caught instanceof Error ? caught.message : dict.knowledge.genericError,
      );
    } finally {
      setIsLoading(false);
    }
  }

  React.useEffect(() => {
    const saved = window.sessionStorage.getItem(PASSWORD_STORAGE_KEY);
    const timer = window.setTimeout(() => {
      if (saved) {
        setPassword(saved);
        void load(saved);
        return;
      }

      void fetch("/api/knowledge/admin", {
        headers: { "x-admin-password": "" },
      })
        .then(async (response) => {
          if (response.status !== 503) return;
          const data = (await response
            .json()
            .catch(() => null)) as ApiResponse | null;
          setError(data?.error?.message || dict.knowledge.notConfigured);
        })
        .catch(() => undefined);
    }, 0);

    return () => window.clearTimeout(timer);
    // The credential is intentionally read from sessionStorage, never persisted elsewhere.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setIsLoading(true);
    setError(null);
    try {
      const form = new FormData();
      for (const file of Array.from(files)) form.append("files", file);
      const data = await request("/api/knowledge/admin/upload", {
        method: "POST",
        body: form,
      });
      setDocuments(data.documents ?? []);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : dict.knowledge.genericError,
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleReindex() {
    setIsLoading(true);
    setError(null);
    try {
      const data = await request("/api/knowledge/admin/reindex", {
        method: "POST",
      });
      setDocuments(data.documents ?? []);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : dict.knowledge.genericError,
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(id: string) {
    setIsLoading(true);
    setError(null);
    try {
      await request(`/api/knowledge/admin?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setDocuments((current) =>
        current.filter((document) => document.id !== id),
      );
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : dict.knowledge.genericError,
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div className="flex items-start gap-3">
        <div className="bg-primary/10 text-primary rounded-xl p-2">
          <Database className="size-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-semibold">
            {dict.knowledge.adminTitle}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {dict.knowledge.adminDescription}
          </p>
        </div>
      </div>

      {!authenticated ? (
        <form
          className="bg-muted/20 max-w-md space-y-4 rounded-xl border p-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (password) void load(password);
          }}
        >
          <label className="block space-y-2 text-sm">
            <span>{dict.knowledge.password}</span>
            <Input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={dict.knowledge.passwordPlaceholder}
              autoComplete="current-password"
              required
            />
          </label>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? <Loader2 className="size-4 animate-spin" /> : null}
            {dict.knowledge.signIn}
          </Button>
        </form>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="file"
                accept={FILE_ACCEPT}
                multiple
                className="sr-only"
                onChange={(event) => {
                  void handleUpload(event.target.files);
                  event.target.value = "";
                }}
              />
              <span className="bg-primary text-primary-foreground hover:bg-primary/90 inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium">
                <Upload className="size-4" aria-hidden="true" />
                {dict.knowledge.upload}
              </span>
            </label>
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleReindex()}
              disabled={isLoading}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              {dict.knowledge.reindex}
            </Button>
            <span className="text-muted-foreground text-xs">
              {dict.knowledge.uploadHint}
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border">
            <div className="bg-muted/30 grid grid-cols-[minmax(0,1fr)_100px_130px_auto] gap-3 px-4 py-3 text-xs font-semibold">
              <span>{dict.knowledge.filename}</span>
              <span>{dict.knowledge.chunks}</span>
              <span>{dict.knowledge.uploaded}</span>
              <span className="sr-only">{dict.knowledge.delete}</span>
            </div>
            {documents.length === 0 ? (
              <p className="text-muted-foreground px-4 py-6 text-sm">
                {dict.knowledge.empty}
              </p>
            ) : (
              <ul>
                {documents.map((document) => (
                  <li
                    key={document.id}
                    className="grid grid-cols-[minmax(0,1fr)_100px_130px_auto] items-center gap-3 border-t px-4 py-3 text-sm"
                  >
                    <span
                      className="min-w-0 truncate"
                      title={document.filename}
                    >
                      {document.filename}
                    </span>
                    <span>{document.chunkCount}</span>
                    <span className="text-muted-foreground text-xs">
                      {new Date(document.createdAt).toLocaleDateString()}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => void handleDelete(document.id)}
                      disabled={isLoading}
                      aria-label={`${dict.knowledge.delete} ${document.filename}`}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      {error ? (
        <p
          className="text-destructive rounded-lg border border-current/20 bg-current/5 px-4 py-3 text-sm"
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
