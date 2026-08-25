import { AppPageShell } from "@/components/app-page-shell";
import { PromptLibrary } from "@/components/prompts/prompt-library";
import { getPromptStorage } from "@/lib/prompts/storage";

export const dynamic = "force-dynamic";

export default async function PromptsPage() {
  const prompts = await getPromptStorage().list();

  return (
    <AppPageShell>
      <PromptLibrary initialPrompts={prompts} />
    </AppPageShell>
  );
}