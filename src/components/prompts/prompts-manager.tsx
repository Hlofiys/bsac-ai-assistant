"use client";

import * as React from "react";
import { BookMarked, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLocale } from "@/lib/i18n/locale-provider";
import type { PromptEntry, PromptLocale } from "@/lib/prompts/types";

const PASSWORD_STORAGE_KEY = "bsac-knowledge-admin-password";

type ApiResponse = {
  success?: boolean;
  prompts?: PromptEntry[];
  error?: { message?: string };
};

type PromptFormState = {
  id?: string;
  title: string;
  category: string;
  prompt: string;
  description: string;
  locale: "" | PromptLocale;
};

const EMPTY_FORM: PromptFormState = {
  title: "",
  category: "",
  prompt: "",
  description: "",
  locale: "",
};

export function PromptsManager() {
  const { dict } = useLocale();
  const [password, setPassword] = React.useState("");
  const [prompts, setPrompts] = React.useState<PromptEntry[]>([]);
  const [authenticated, setAuthenticated] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [form, setForm] = React.useState<PromptFormState>(EMPTY_FORM);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<PromptEntry | null>(
    null,
  );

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
      const data = await request("/api/prompts/admin", {}, secret);
      setPrompts(data.prompts ?? []);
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

      void fetch("/api/prompts/admin", {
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

  function openCreate() {
    setForm(EMPTY_FORM);
    setFormError(null);
    setDialogOpen(true);
  }

  function openEdit(prompt: PromptEntry) {
    setForm({
      id: prompt.id,
      title: prompt.title,
      category: prompt.category,
      prompt: prompt.prompt,
      description: prompt.description ?? "",
      locale: prompt.locale ?? "",
    });
    setFormError(null);
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!form.title.trim()) {
      setFormError(dict.promptAdmin.titleRequired);
      return;
    }
    if (!form.prompt.trim()) {
      setFormError(dict.promptAdmin.promptRequired);
      return;
    }
    if (!form.category.trim()) {
      setFormError(dict.promptAdmin.categoryRequired);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await request("/api/prompts/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id,
          title: form.title,
          category: form.category,
          prompt: form.prompt,
          description: form.description,
          locale: form.locale || undefined,
        }),
      });
      setPrompts(data.prompts ?? []);
      setDialogOpen(false);
    } catch (caught) {
      setFormError(
        caught instanceof Error ? caught.message : dict.knowledge.genericError,
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setIsLoading(true);
    setError(null);
    try {
      await request(
        `/api/prompts/admin?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" },
      );
      setPrompts((current) =>
        current.filter((prompt) => prompt.id !== deleteTarget.id),
      );
      setDeleteTarget(null);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : dict.knowledge.genericError,
      );
    } finally {
      setIsLoading(false);
    }
  }

  function localeLabel(locale: PromptEntry["locale"]): string {
    if (locale === "en") return dict.promptAdmin.localeEn;
    if (locale === "ru") return dict.promptAdmin.localeRu;
    if (locale === "be") return dict.promptAdmin.localeBe;
    return dict.promptAdmin.localeAll;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="bg-primary/10 text-primary rounded-xl p-2">
          <BookMarked className="size-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-semibold">
            {dict.promptAdmin.tab}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {dict.prompts.description}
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
            <Button type="button" onClick={openCreate} disabled={isLoading}>
              <Plus className="size-4" aria-hidden="true" />
              {dict.promptAdmin.add}
            </Button>
          </div>

          <div className="overflow-hidden rounded-xl border">
            <div className="bg-muted/30 grid grid-cols-[minmax(0,1fr)_110px_130px_auto] gap-3 px-4 py-3 text-xs font-semibold">
              <span>{dict.promptAdmin.titleLabel.replace(" *", "")}</span>
              <span>{dict.promptAdmin.categoryLabel}</span>
              <span>{dict.promptAdmin.localeLabel}</span>
              <span className="sr-only">{dict.promptAdmin.edit}</span>
            </div>
            {prompts.length === 0 ? (
              <p className="text-muted-foreground px-4 py-6 text-sm">
                {dict.promptAdmin.empty}
              </p>
            ) : (
              <ul>
                {prompts.map((prompt) => (
                  <li
                    key={prompt.id}
                    className="grid grid-cols-[minmax(0,1fr)_110px_130px_auto] items-center gap-3 border-t px-4 py-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium" title={prompt.title}>
                        {prompt.title}
                      </p>
                      {prompt.description ? (
                        <p
                          className="text-muted-foreground truncate text-xs"
                          title={prompt.description}
                        >
                          {prompt.description}
                        </p>
                      ) : null}
                    </div>
                    <Badge
                      variant="outline"
                      className="justify-self-start"
                    >
                      {prompt.category}
                    </Badge>
                    <span className="text-muted-foreground text-xs">
                      {localeLabel(prompt.locale)}
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => openEdit(prompt)}
                        disabled={isLoading}
                        aria-label={`${dict.promptAdmin.edit}: ${prompt.title}`}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteTarget(prompt)}
                        disabled={isLoading}
                        aria-label={`${dict.promptAdmin.delete} ${prompt.title}`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-testid="prompt-form-dialog">
          <DialogHeader>
            <DialogTitle>
              {form.id ? dict.promptAdmin.edit : dict.promptAdmin.add}
            </DialogTitle>
            <DialogDescription>
              {dict.prompts.description}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <label className="block space-y-2 text-sm">
              <span>{dict.promptAdmin.titleLabel}</span>
              <Input
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                placeholder={dict.promptAdmin.titlePlaceholder}
                data-testid="prompt-title-input"
              />
            </label>

            <label className="block space-y-2 text-sm">
              <span>{dict.promptAdmin.categoryLabel}</span>
              <Input
                value={form.category}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
                placeholder={dict.promptAdmin.categoryPlaceholder}
                list="prompt-categories"
                data-testid="prompt-category-input"
              />
              <datalist id="prompt-categories">
                {[...new Set(prompts.map((prompt) => prompt.category))].map(
                  (item) => (
                    <option key={item} value={item} />
                  ),
                )}
              </datalist>
            </label>

            <label className="block space-y-2 text-sm">
              <span>{dict.promptAdmin.promptLabel}</span>
              <Textarea
                value={form.prompt}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    prompt: event.target.value,
                  }))
                }
                placeholder={dict.promptAdmin.promptPlaceholder}
                rows={5}
                data-testid="prompt-text-input"
              />
            </label>

            <label className="block space-y-2 text-sm">
              <span>{dict.promptAdmin.descriptionLabel}</span>
              <Textarea
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                placeholder={dict.promptAdmin.descriptionPlaceholder}
                rows={2}
              />
            </label>

            <label className="block space-y-2 text-sm">
              <span>{dict.promptAdmin.localeLabel}</span>
              <select
                value={form.locale}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    locale: event.target.value as PromptFormState["locale"],
                  }))
                }
                className="border-input bg-background ring-offset-background focus-visible:ring-ring h-9 w-full rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
                data-testid="prompt-locale-select"
              >
                <option value="">{dict.promptAdmin.localeAll}</option>
                <option value="ru">{dict.promptAdmin.localeRu}</option>
                <option value="en">{dict.promptAdmin.localeEn}</option>
                <option value="be">{dict.promptAdmin.localeBe}</option>
              </select>
            </label>
          </div>

          {formError ? (
            <p
              className="text-destructive text-sm"
              role="alert"
              data-testid="prompt-form-error"
            >
              {formError}
            </p>
          ) : null}

          <DialogFooter>
            <DialogClose
              render={<Button type="button" variant="outline" />}
            >
              {dict.promptAdmin.cancel}
            </DialogClose>
            <Button type="button" onClick={() => void handleSave()}>
              {isLoading ? <Loader2 className="size-4 animate-spin" /> : null}
              {dict.promptAdmin.save}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{dict.promptAdmin.deleteConfirmTitle}</DialogTitle>
            <DialogDescription>
              {dict.promptAdmin.deleteConfirmDescription}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose
              render={<Button type="button" variant="outline" />}
            >
              {dict.promptAdmin.cancel}
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleDelete()}
              disabled={isLoading}
            >
              {dict.promptAdmin.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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