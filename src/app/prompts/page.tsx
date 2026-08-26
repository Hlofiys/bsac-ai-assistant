import { unstable_cache } from "next/cache";
import { AppPageShell } from "@/components/app-page-shell";
import { PromptLibrary } from "@/components/prompts/prompt-library";
import { getPromptStorage } from "@/lib/prompts/storage";

export const revalidate = 60;

const getCachedPrompts = unstable_cache(
  async () => getPromptStorage().list(),
  ["prompts-list"],
  { tags: ["prompts"], revalidate: 60 },
);

export default async function PromptsPage() {
  const prompts = await getCachedPrompts();

  return (
    <AppPageShell>
      <PromptLibrary initialPrompts={prompts} />
    </AppPageShell>
  );
}