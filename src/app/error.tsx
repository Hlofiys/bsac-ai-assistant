"use client";

import { useEffect } from "react";
import Image from "next/image";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBranding } from "@/lib/branding";
import { interpolate } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/locale-provider";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { appName, logoSrc } = getBranding();
  const { dict } = useLocale();

  useEffect(() => {
    console.error("App error:", error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
      <Image
        src={logoSrc}
        alt={interpolate(dict.logoAlt, { appName })}
        width={56}
        height={56}
        className="h-14 w-14"
      />
      <div className="space-y-2">
        <h1 className="flex items-center justify-center gap-2 text-2xl font-semibold tracking-tight">
          <TriangleAlert
            className="text-destructive size-6"
            aria-hidden="true"
          />
          {dict.errorPage.title}
        </h1>
        <p className="text-muted-foreground mx-auto max-w-md">
          {dict.errorPage.description}
        </p>
      </div>
      <Button onClick={reset}>{dict.errorPage.retry}</Button>
    </main>
  );
}
