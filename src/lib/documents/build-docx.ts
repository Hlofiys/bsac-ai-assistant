import "server-only";

import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  WidthType,
} from "docx";
import type {
  ActionItemsResult,
  LetterResult,
} from "@/lib/validation/documents-schema";

export type DocxKind = "letter" | "action-items";

const MAX_PARAGRAPH_CHARS = 4_000;

function cleanText(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
}

function textParagraphs(value: string): Paragraph[] {
  const normalized = cleanText(value);
  if (!normalized) return [new Paragraph("")];

  const paragraphs: Paragraph[] = [];
  for (const line of normalized.split(/\n+/)) {
    if (!line) {
      paragraphs.push(new Paragraph(""));
      continue;
    }
    for (let offset = 0; offset < line.length; offset += MAX_PARAGRAPH_CHARS) {
      paragraphs.push(
        new Paragraph(line.slice(offset, offset + MAX_PARAGRAPH_CHARS)),
      );
    }
  }
  return paragraphs;
}

function heading(
  text: string,
  level: (typeof HeadingLevel)[keyof typeof HeadingLevel],
): Paragraph {
  return new Paragraph({ text: cleanText(text), heading: level });
}

function cell(value: string): TableCell {
  return new TableCell({ children: textParagraphs(value) });
}

function buildLetterDocument(letter: LetterResult): Document {
  const children: Paragraph[] = [heading(letter.subject, HeadingLevel.TITLE)];

  if (letter.recipient) children.push(...textParagraphs(letter.recipient));
  if (letter.salutation) children.push(...textParagraphs(letter.salutation));
  children.push(...textParagraphs(letter.body));
  if (letter.closing) children.push(...textParagraphs(letter.closing));
  if (letter.sender) children.push(...textParagraphs(letter.sender));

  return new Document({ sections: [{ children }] });
}

function buildActionItemsDocument(result: ActionItemsResult): Document {
  const rows = [
    new TableRow({
      children: [
        cell("Action"),
        cell("Owner"),
        cell("Due date"),
        cell("Priority"),
      ],
    }),
    ...result.items.map(
      (item) =>
        new TableRow({
          children: [
            cell(item.action),
            cell(item.owner),
            cell(item.dueDate ?? ""),
            cell(item.priority),
          ],
        }),
    ),
  ];

  return new Document({
    sections: [
      {
        children: [
          heading(result.title, HeadingLevel.TITLE),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows,
          }),
        ],
      },
    ],
  });
}

export async function buildDocx(
  kind: "letter",
  result: LetterResult,
): Promise<Buffer>;
export async function buildDocx(
  kind: "action-items",
  result: ActionItemsResult,
): Promise<Buffer>;
export async function buildDocx(
  kind: DocxKind,
  result: LetterResult | ActionItemsResult,
): Promise<Buffer> {
  const document =
    kind === "letter"
      ? buildLetterDocument(result as LetterResult)
      : buildActionItemsDocument(result as ActionItemsResult);
  return Packer.toBuffer(document);
}

export function buildLetterDocx(result: LetterResult): Promise<Buffer> {
  return buildDocx("letter", result);
}

export function buildActionItemsDocx(
  result: ActionItemsResult,
): Promise<Buffer> {
  return buildDocx("action-items", result);
}
