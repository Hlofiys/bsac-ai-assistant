import { describe, expect, it } from "vitest";
import {
  getFileExtension,
  getDataUrlByteSize,
  getSupportedFileType,
  isPdf,
  isDocx,
  isTextFile,
  isSupportedFile,
  MAX_FILE_SIZE_BYTES,
} from "@/lib/files/file-limits";

describe("file-limits", () => {
  it("detects pdf by mime and by extension", () => {
    expect(isPdf("report.pdf", "application/pdf")).toBe(true);
    expect(isPdf("report.pdf", "")).toBe(true);
    expect(isPdf("report.pdf", "image/png")).toBe(false);
    expect(isPdf("report.txt", "text/plain")).toBe(false);
  });

  it("detects docx by mime and by extension", () => {
    expect(
      isDocx(
        "doc.docx",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ),
    ).toBe(true);
    expect(isDocx("doc.docx", "")).toBe(true);
    expect(isDocx("doc.txt", "application/zip")).toBe(false);
  });

  it("detects text and code files", () => {
    expect(isTextFile("notes.txt", "text/plain")).toBe(true);
    expect(isTextFile("readme.md", "")).toBe(true);
    expect(isTextFile("index.ts", "")).toBe(true);
    expect(isTextFile("data.json", "application/json")).toBe(true);
    expect(isTextFile("script.py", "text/x-python")).toBe(true);
    expect(isTextFile("photo.png", "image/png")).toBe(false);
    expect(isTextFile("archive.zip", "application/zip")).toBe(false);
  });

  it("classifies supported file types", () => {
    expect(getSupportedFileType("a.pdf", "application/pdf")).toBe("pdf");
    expect(getSupportedFileType("a.docx", "")).toBe("docx");
    expect(getSupportedFileType("a.txt", "")).toBe("text");
    expect(getSupportedFileType("a.py", "")).toBe("text");
    expect(getSupportedFileType("a.png", "image/png")).toBeNull();
  });

  it("validates files for upload", () => {
    expect(
      isSupportedFile({ name: "a.txt", type: "text/plain", size: 100 }),
    ).toBe(true);
    expect(isSupportedFile({ name: "a.pdf", type: "", size: 100 })).toBe(true);
    expect(
      isSupportedFile({ name: "a.png", type: "image/png", size: 100 }),
    ).toBe(false);
    expect(
      isSupportedFile({ name: "a.txt", type: "text/plain", size: 0 }),
    ).toBe(false);
    expect(
      isSupportedFile({
        name: "a.txt",
        type: "text/plain",
        size: MAX_FILE_SIZE_BYTES + 1,
      }),
    ).toBe(false);
  });

  it("gets lowercased extension without dot", () => {
    expect(getFileExtension("File.TXT")).toBe("txt");
    expect(getFileExtension("noext")).toBe("");
    expect(getFileExtension("a.tar.gz")).toBe("gz");
  });

  it("estimates data URL byte sizes", () => {
    expect(getDataUrlByteSize("data:text/plain;base64,aGk=")).toBe(2);
    expect(getDataUrlByteSize("data:text/plain,hello%20world")).toBe(11);
    expect(getDataUrlByteSize("not-a-data-url")).toBeNull();
  });
});
