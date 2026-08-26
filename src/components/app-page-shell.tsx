"use client";

import { useRouter } from "next/navigation";
import { BrandingHeader } from "@/components/branding-header";
import { BrandingFooter } from "@/components/branding-footer";
import { PageNav } from "@/components/page-nav";

type AppPageShellProps = {
  children: React.ReactNode;
};

export function AppPageShell({ children }: AppPageShellProps) {
  const router = useRouter();

  return (
    <div className="flex min-h-dvh flex-col">
      <BrandingHeader
        showKnowledgeToggle={false}
        onToggleSessions={() => {
          window.sessionStorage.setItem("bsac-open-sidebar", "1");
          router.push("/chat");
        }}
        sessionsOpen={false}
      />
      <PageNav />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
        {children}
      </main>
      <footer className="bg-muted/30 shrink-0 border-t py-3">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-end gap-3 px-4">
          <BrandingFooter />
        </div>
      </footer>
    </div>
  );
}