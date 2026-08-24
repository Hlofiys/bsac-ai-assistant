"use client";

import * as React from "react";
import {
  DEFAULT_LOCALE,
  dictionaries,
  type Dictionary,
  type Locale,
} from "@/lib/i18n/dictionaries";

const STORAGE_KEY = "app-locale";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  dict: Dictionary;
};

const LocaleContext = React.createContext<LocaleContextValue | undefined>(
  undefined,
);

function readStoredLocale(): Locale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "en" || stored === "ru" || stored === "be"
    ? stored
    : DEFAULT_LOCALE;
}

let storedLocale = DEFAULT_LOCALE;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Locale {
  return storedLocale;
}

function setLocale(next: Locale) {
  storedLocale = next;
  window.localStorage.setItem(STORAGE_KEY, next);
  for (const listener of listeners) {
    listener();
  }
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const locale = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => DEFAULT_LOCALE,
  );

  React.useEffect(() => {
    if (storedLocale === DEFAULT_LOCALE) {
      storedLocale = readStoredLocale();
      if (storedLocale !== DEFAULT_LOCALE) {
        for (const listener of listeners) {
          listener();
        }
      }
    }
  }, []);

  React.useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = React.useMemo(
    () => ({
      locale,
      setLocale,
      dict: dictionaries[locale],
    }),
    [locale],
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = React.useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return context;
}
