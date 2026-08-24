import { describe, expect, it } from "vitest";
import {
  buildActionItemsDocx,
  buildLetterDocx,
} from "@/lib/documents/build-docx";

function expectZip(buffer: Buffer) {
  expect(buffer.length).toBeGreaterThan(100);
  expect(buffer.subarray(0, 4).toString("hex")).toBe("504b0304");
}

describe("build-docx", () => {
  it("builds a letter DOCX", async () => {
    const buffer = await buildLetterDocx({
      recipient: "Faculty office",
      subject: "Meeting follow-up",
      salutation: "Dear colleagues,",
      body: "Thank you for the productive meeting.",
      closing: "Kind regards,",
      sender: "BSAC AI Assistant",
    });

    expectZip(buffer);
  });

  it("builds an action-items DOCX", async () => {
    const buffer = await buildActionItemsDocx({
      title: "Follow-up",
      items: [
        {
          action: "Send the minutes",
          owner: "Alex",
          dueDate: "2026-08-20",
          priority: "high",
        },
      ],
    });

    expectZip(buffer);
  });

  it("handles long editable text without failing", async () => {
    const buffer = await buildLetterDocx({
      recipient: "",
      subject: "Long letter",
      salutation: "Hello,",
      body: "A long paragraph. ".repeat(20_000),
      closing: "Regards",
      sender: "Sender",
    });

    expectZip(buffer);
  });
});
