"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { BrandingHeader } from "@/components/branding-header";
import { BrandingFooter } from "@/components/branding-footer";
import { ChatPanel } from "@/components/chat/chat-panel";
import { SessionsSidebar } from "@/components/chat/sessions-sidebar";
import { SlideGeneratorDialog } from "@/components/slides/slide-generator-dialog";
import { useLocale } from "@/lib/i18n/locale-provider";

type ChatLayoutProps = {
  envAppName?: string | null;
  envShortDescription?: string | null;
};

export function ChatLayout({
  envAppName,
  envShortDescription,
}: ChatLayoutProps = {}) {
  const { dict } = useLocale();
  const [desktopSidebarOpen, setDesktopSidebarOpen] = React.useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);
  const [presentationOpen, setPresentationOpen] = React.useState(false);
  const [presentationFiles, setPresentationFiles] = React.useState<File[]>([]);

  React.useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => {
      const matches = query.matches;
      setIsMobile(matches);
      setDesktopSidebarOpen(false);
      setMobileSidebarOpen(false);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const sessionsOpen = isMobile ? mobileSidebarOpen : desktopSidebarOpen;

  function handleToggleSessions() {
    if (isMobile) {
      setMobileSidebarOpen((current) => !current);
    } else {
      setDesktopSidebarOpen((current) => !current);
    }
  }

  function handlePresentationFromDocuments(files: File[]) {
    setPresentationFiles(files);
    setPresentationOpen(true);
  }

  function handlePresentationOpenChange(nextOpen: boolean) {
    setPresentationOpen(nextOpen);
    if (!nextOpen) setPresentationFiles([]);
  }

  return (
    <div className="flex h-dvh flex-col">
      <BrandingHeader
        envAppName={envAppName}
        envShortDescription={envShortDescription}
        onToggleSessions={handleToggleSessions}
        sessionsOpen={sessionsOpen}
      />

      <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <ChatPanel
          onPresentationFromDocuments={handlePresentationFromDocuments}
        />

        <footer className="bg-muted/30 shrink-0 border-t py-3">
          <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4">
            <div className="flex items-center gap-3">
              <SlideGeneratorDialog
                initialFiles={presentationFiles}
                open={presentationOpen}
                onOpenChange={handlePresentationOpenChange}
              />
            </div>
            <BrandingFooter />
          </div>
        </footer>
      </main>

      {!isMobile && desktopSidebarOpen ? (
        <>
          <button
            type="button"
            aria-label={dict.sessions.toggle}
            onClick={() => setDesktopSidebarOpen(false)}
            className="fixed inset-0 z-40 cursor-default bg-black/10"
          />
          <aside
            aria-label={dict.sessions.label}
            className="bg-sidebar text-sidebar-foreground border-sidebar-border fixed inset-y-0 left-0 z-50 w-64 max-w-[85vw] border-r shadow-lg outline-none"
          >
            <SessionsSidebar onNavigate={() => setDesktopSidebarOpen(false)} />
          </aside>
        </>
      ) : null}

      <DialogPrimitive.Root
        open={isMobile && mobileSidebarOpen}
        onOpenChange={setMobileSidebarOpen}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Backdrop
            data-slot="dialog-overlay"
            className="data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 fixed inset-0 isolate z-40 bg-black/10 duration-100"
          />
          <DialogPrimitive.Popup
            data-slot="dialog-content"
            className="bg-sidebar text-sidebar-foreground border-sidebar-border data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-left data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-left fixed inset-y-0 left-0 z-50 w-64 max-w-[85vw] border-r shadow-lg duration-100 outline-none"
          >
            <SessionsSidebar onNavigate={() => setMobileSidebarOpen(false)} />
          </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}
