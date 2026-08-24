export const MAX_FILES_PER_MESSAGE = 4;
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_TOTAL_FILE_SIZE_BYTES = 10 * 1024 * 1024;

export const MAX_EXTRACTED_CHARS_PER_FILE = 40_000;
export const MAX_EXTRACTED_CHARS_TOTAL = 100_000;

/**
 * Estimate the decoded byte size of a data URL without relying on Node APIs.
 * This is used by both browser-side and server-side attachment validation.
 */
export function getDataUrlByteSize(dataUrl: string): number | null {
  const separator = dataUrl.indexOf(",");
  if (separator < 0) return null;

  const header = dataUrl.slice(0, separator).toLowerCase();
  const payload = dataUrl.slice(separator + 1);

  if (header.includes(";base64")) {
    const normalized = payload.replace(/\s/g, "");
    if (normalized.length === 0) return 0;

    const padding = normalized.endsWith("==")
      ? 2
      : normalized.endsWith("=")
        ? 1
        : 0;

    return Math.max(0, Math.floor((normalized.length * 3) / 4) - padding);
  }

  try {
    return new TextEncoder().encode(decodeURIComponent(payload)).byteLength;
  } catch {
    return null;
  }
}

const CODE_EXTENSIONS = [
  "js",
  "jsx",
  "ts",
  "tsx",
  "mjs",
  "cjs",
  "py",
  "rb",
  "php",
  "java",
  "c",
  "h",
  "cpp",
  "hpp",
  "cs",
  "go",
  "rs",
  "swift",
  "kt",
  "sh",
  "bash",
  "zsh",
  "ps1",
  "bat",
  "sql",
  "html",
  "css",
  "scss",
  "sass",
  "less",
  "xml",
  "yaml",
  "yml",
  "toml",
  "ini",
  "conf",
  "cfg",
  "env",
  "json",
  "csv",
  "tsv",
  "svg",
] as const;

const TEXT_EXTENSIONS = ["txt", "md", "markdown", "log", "text"] as const;

const TEXT_MIME_PREFIXES = ["text/", "application/json", "application/xml"];

export function getFileExtension(filename: string): string {
  const index = filename.lastIndexOf(".");
  return index >= 0 ? filename.slice(index + 1).toLowerCase() : "";
}

function isApplicationMediaType(mediaType: string): boolean {
  return mediaType === "" || mediaType.startsWith("application/");
}

export function isPdf(filename: string, mediaType: string): boolean {
  return (
    mediaType === "application/pdf" ||
    (getFileExtension(filename) === "pdf" && isApplicationMediaType(mediaType))
  );
}

export function isDocx(filename: string, mediaType: string): boolean {
  return (
    mediaType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    (getFileExtension(filename) === "docx" && isApplicationMediaType(mediaType))
  );
}

export function isTextFile(filename: string, mediaType: string): boolean {
  const ext = getFileExtension(filename);
  const mime = mediaType.split(";")[0]!.trim().toLowerCase();

  if (mime.startsWith("text/")) return true;
  if (TEXT_MIME_PREFIXES.some((prefix) => mime.startsWith(prefix))) return true;
  if ((CODE_EXTENSIONS as readonly string[]).includes(ext)) return true;
  if ((TEXT_EXTENSIONS as readonly string[]).includes(ext)) return true;

  return false;
}

export type SupportedFileType = "pdf" | "docx" | "text";

export function getSupportedFileType(
  filename: string,
  mediaType: string,
): SupportedFileType | null {
  if (isPdf(filename, mediaType)) return "pdf";
  if (isDocx(filename, mediaType)) return "docx";
  if (isTextFile(filename, mediaType)) return "text";
  return null;
}

export function isSupportedFile(file: {
  name: string;
  type: string;
  size: number;
}): boolean {
  if (file.size <= 0) return false;
  if (file.size > MAX_FILE_SIZE_BYTES) return false;
  return getSupportedFileType(file.name, file.type) !== null;
}

export const FILE_ACCEPT = [
  ".pdf",
  ".docx",
  ".txt",
  ".md",
  ".json",
  ".xml",
  ".yml",
  ".yaml",
  ".toml",
  ".ini",
  ".csv",
  ".tsv",
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".py",
  ".rb",
  ".php",
  ".java",
  ".c",
  ".h",
  ".cpp",
  ".hpp",
  ".cs",
  ".go",
  ".rs",
  ".swift",
  ".kt",
  ".sh",
  ".bash",
  ".sql",
  ".html",
  ".css",
  ".scss",
  ".svg",
].join(",");
