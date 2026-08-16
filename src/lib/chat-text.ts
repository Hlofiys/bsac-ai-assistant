import type { UIMessage } from "ai";

/**
 * Extract plain text from a UI message, handling both the parts array
 * (AI SDK v5+) and a possible legacy string content.
 */
export function getMessageText(message: UIMessage): string {
  return message.parts
    .map((part) => {
      if (part.type === "text" && typeof part.text === "string") {
        return part.text;
      }
      if (part.type === "reasoning" && typeof part.text === "string") {
        return part.text;
      }
      return "";
    })
    .join("");
}
