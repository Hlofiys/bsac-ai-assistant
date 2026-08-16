"use client";

import { TriangleAlert } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground flex min-h-dvh flex-col items-center justify-center gap-6 px-4 text-center">
        <div className="space-y-2">
          <h1 className="flex items-center justify-center gap-2 text-2xl font-semibold tracking-tight">
            <TriangleAlert
              className="text-destructive size-6"
              aria-hidden="true"
            />
            Something went wrong
          </h1>
          <p className="text-muted-foreground mx-auto max-w-md">
            An unexpected error occurred. Please reload the page.
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium"
        >
          Try again
        </button>
      </body>
    </html>
  );
}
