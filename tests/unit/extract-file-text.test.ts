import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import {
  FileReadError,
  UnsupportedFileTypeError,
  buildFileTextBlock,
  extractFileText,
  truncateText,
  type FileAttachment,
} from "@/lib/files/extract-file-text";

function attachmentFromText(filename: string, text: string): FileAttachment {
  return {
    filename,
    mediaType: "text/plain",
    dataUrl: `data:text/plain;base64,${Buffer.from(text, "utf8").toString("base64")}`,
  };
}

function buildMinimalPdf(text: string): Buffer {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${text.length + 24} >> stream\nBT /F1 12 Tf 20 100 Td (${text}) Tj ET\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];

  objects.forEach((obj, index) => {
    offsets.push(Buffer.byteLength(pdf, "ascii"));
    pdf += `${index + 1} 0 obj\n${obj}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf, "ascii");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\n`;
  pdf += `startxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "ascii");
}

async function buildMinimalDocx(text: string): Promise<Buffer> {
  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,
  );
  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
  );
  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body></w:document>`,
  );
  return await zip.generateAsync({ type: "nodebuffer" });
}

describe("extract-file-text", () => {
  it("extracts text from a plain text attachment", async () => {
    const text = await extractFileText(attachmentFromText("notes.txt", "Hello world\nsecond line"));
    expect(text).toBe("Hello world\nsecond line");
  });

  it("normalizes CRLF line endings and strips null bytes", async () => {
    const text = await extractFileText(
      attachmentFromText("a.txt", "line1\r\nline2\rline3\0tail"),
    );
    expect(text).toBe("line1\nline2\nline3tail");
  });

  it("decodes utf8 content correctly", async () => {
    const text = await extractFileText(attachmentFromText("a.txt", "Привет мир"));
    expect(text).toBe("Привет мир");
  });

  it("rejects unsupported file types", async () => {
    await expect(
      extractFileText({
        filename: "photo.png",
        mediaType: "image/png",
        dataUrl: `data:image/png;base64,${Buffer.from("x").toString("base64")}`,
      }),
    ).rejects.toBeInstanceOf(UnsupportedFileTypeError);
  });

  it("throws a FileReadError for corrupt PDFs", async () => {
    await expect(
      extractFileText({
        filename: "broken.pdf",
        mediaType: "application/pdf",
        dataUrl: `data:application/pdf;base64,${Buffer.from("not a pdf").toString("base64")}`,
      }),
    ).rejects.toBeInstanceOf(FileReadError);
  });

  it("extracts text from a minimal valid PDF", async () => {
    const pdf = buildMinimalPdf("Hello PDF");
    const result = await extractFileText({
      filename: "doc.pdf",
      mediaType: "application/pdf",
      dataUrl: `data:application/pdf;base64,${pdf.toString("base64")}`,
    });
    expect(typeof result).toBe("string");
    expect(result).toContain("Hello PDF");
  });

  it("extracts text from a minimal valid DOCX", async () => {
    const docx = await buildMinimalDocx("Word document body");
    const result = await extractFileText({
      filename: "doc.docx",
      mediaType:
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      dataUrl: `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${docx.toString("base64")}`,
    });
    expect(result).toContain("Word document body");
  });

  it("truncates long text at a line boundary", () => {
    const long = Array.from({ length: 50 }, (_, i) => `line ${i}`).join("\n");
    const result = truncateText(long, 40);
    expect(result.length).toBeLessThanOrEqual(40 + "…[truncated]".length + 1);
    expect(result.endsWith("…[truncated]")).toBe(true);
  });

  it("builds a file context block capped to the budget", () => {
    const block = buildFileTextBlock("notes.txt", "hello\nworld", 10);
    expect(block).toContain("[File: notes.txt]");
    expect(block).toContain("[End of file]");
    expect(block).toContain("hello");
  });
});