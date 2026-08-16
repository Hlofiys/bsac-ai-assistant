import { ChatLayout } from "@/components/chat/chat-layout";
import { getEnvOverrides } from "@/lib/branding";

export default function Home() {
  const { appName, shortDescription } = getEnvOverrides();

  return (
    <ChatLayout envAppName={appName} envShortDescription={shortDescription} />
  );
}