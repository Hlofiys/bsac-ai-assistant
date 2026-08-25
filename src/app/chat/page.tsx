import { ChatLayout } from "@/components/chat/chat-layout";
import { getEnvOverrides } from "@/lib/branding";

export const dynamic = "force-dynamic";

export default async function ChatPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawPrompt = params.prompt;
  const initialPrompt =
    typeof rawPrompt === "string"
      ? rawPrompt
      : Array.isArray(rawPrompt)
        ? rawPrompt[0]
        : undefined;
  const initialSidebarOpen = params.sidebar === "1";

  const { appName, shortDescription } = getEnvOverrides();

  return (
    <ChatLayout
      envAppName={appName}
      envShortDescription={shortDescription}
      initialPrompt={initialPrompt}
      initialSidebarOpen={initialSidebarOpen}
    />
  );
}