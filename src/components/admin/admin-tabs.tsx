"use client";

import * as React from "react";
import { KnowledgeManager } from "@/components/knowledge/knowledge-manager";
import { PromptsManager } from "@/components/prompts/prompts-manager";
import { useLocale } from "@/lib/i18n/locale-provider";

type AdminTab = "knowledge" | "prompts";

export function AdminTabs() {
  const { dict } = useLocale();
  const [tab, setTab] = React.useState<AdminTab>("knowledge");

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: "knowledge", label: dict.knowledge.tabs.knowledgeBase },
    { id: "prompts", label: dict.knowledge.tabs.prompts },
  ];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div
        role="tablist"
        aria-label={dict.knowledge.adminTitle}
        className="bg-muted/30 inline-flex w-full items-center gap-1 rounded-lg p-1 sm:w-auto"
      >
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`admin-tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`admin-panel-${item.id}`}
            onClick={() => setTab(item.id)}
            className={`flex-1 cursor-pointer rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none sm:flex-none ${
              tab === item.id
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "knowledge" ? (
        <div role="tabpanel" id="admin-panel-knowledge" aria-labelledby="admin-tab-knowledge">
          <KnowledgeManager />
        </div>
      ) : (
        <div role="tabpanel" id="admin-panel-prompts" aria-labelledby="admin-tab-prompts">
          <PromptsManager />
        </div>
      )}
    </div>
  );
}