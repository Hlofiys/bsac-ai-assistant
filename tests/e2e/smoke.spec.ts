import { expect, test } from "@playwright/test";

const SAMPLE_DECK = {
  title: "Artificial Intelligence in Education",
  slides: [
    {
      title: "Artificial Intelligence in Education",
      bullets: ["Overview of AI in the classroom"],
      layout: "title",
    },
    {
      title: "Introduction",
      bullets: ["What AI is", "Why it matters", "Where it is used"],
      layout: "content",
    },
    {
      title: "AI in Numbers",
      bullets: ["Adoption is growing fast"],
      layout: "stats",
      stats: [
        { value: "60%", label: "of schools pilot AI" },
        { value: "2x", label: "faster grading" },
      ],
    },
    {
      title: "A Teacher's Perspective",
      bullets: ["Personal reflection"],
      layout: "quote",
      quote: "AI saves time so teachers can focus on students.",
      quoteAuthor: "Anna Petrova, BSAC teacher",
    },
    {
      title: "Conclusion",
      bullets: ["Key takeaways"],
      layout: "section",
    },
  ],
};

test.describe("BSAC AI Assistant smoke test", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("app-locale", "en");
    });

    let responseCount = 0;
    await page.route("**/api/chat", async (route) => {
      const messageId = `mock-msg-${++responseCount}`;
      const streamChunks = [
        { type: "start", messageId },
        { type: "text-start", id: messageId },
        {
          type: "text-delta",
          id: messageId,
          delta:
            "This is a **mocked** assistant response.\n\n- First point\n- Second point",
        },
        { type: "text-end", id: messageId },
        { type: "finish", finishReason: "stop" },
      ]
        .map((part) => `data: ${JSON.stringify(part)}\n\n`)
        .join("");

      await route.fulfill({
        status: 200,
        contentType: "text/event-stream",
        headers: {
          "cache-control": "no-cache",
          "x-vercel-ai-ui-message-stream": "v1",
        },
        body: `${streamChunks}data: [DONE]\n\n`,
      });
    });

    await page.route("**/api/slides", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, deck: SAMPLE_DECK }),
      });
    });

    await page.route("**/api/slides/regenerate", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          slide: {
            title: "Regenerated slide",
            bullets: ["A refreshed point", "A practical example"],
            layout: "content",
          },
        }),
      });
    });

    await page.route("**/api/pptx", async (route) => {
      await route.fulfill({
        status: 200,
        contentType:
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        headers: {
          "Content-Disposition": 'attachment; filename="test.pptx"',
        },
        body: Buffer.from("PK\x03\x04mock-pptx-content"),
      });
    });
  });

  test("shows the branded header, presets, and chat input", async ({
    page,
  }) => {
    await page.goto("/chat");

    const sidebar = page.locator('aside[aria-label="Chats"]');

    await expect(
      page.getByRole("heading", { name: /BSAC AI Assistant/i }),
    ).toBeVisible();

    await expect(
      page.getByRole("button", { name: /Summarize text/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Create meeting notes/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Explain simply/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Create presentation outline/i }),
    ).toBeVisible();

    await expect(
      page.getByRole("textbox", { name: "Chat message" }),
    ).toBeVisible();
    await expect(sidebar).not.toBeVisible();
    await expect(
      page
        .getByRole("main")
        .getByRole("button", { name: "New chat", exact: true }),
    ).toHaveCount(0);
    await expect(page.getByTestId("document-tools")).toHaveCount(0);
  });

  test("toggles the desktop sidebar from the header", async ({ page }) => {
    await page.goto("/chat");

    const sidebar = page.locator('aside[aria-label="Chats"]');
    const toggle = page
      .getByRole("banner")
      .getByRole("button", { name: "Toggle chat list" });

    await expect(sidebar).not.toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    await toggle.click();
    await expect(sidebar).toBeVisible();
    await expect(sidebar).toHaveClass(/inset-y-0/);
    expect((await sidebar.boundingBox())?.y).toBe(0);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");

    await toggle.click();
    await expect(sidebar).not.toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  test("remembers the selected theme after reload", async ({ page }) => {
    await page.goto("/chat");

    await page.getByRole("button", { name: "Toggle theme" }).click();
    await page.getByRole("menuitem", { name: "Dark" }).click();

    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("app-theme")))
      .toBe("dark");

    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("switches the interface to Belarusian", async ({ page }) => {
    await page.goto("/chat");

    await page.getByRole("button", { name: "Change language" }).click();
    await page.getByRole("menuitem", { name: "Беларуская" }).click();

    await expect(page.locator("html")).toHaveAttribute("lang", "be");
    await expect(
      page.getByRole("button", { name: "Змяніць мову" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "ІІ-асістэнт БДАС" }),
    ).toBeVisible();
  });

  test("opens the mobile sidebar for starting a chat", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/chat");

    const toggle = page.getByRole("button", { name: "Toggle chat list" });
    const drawer = page.getByRole("dialog");

    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(drawer).not.toBeVisible();

    await toggle.click();
    await expect(drawer).toBeVisible();
    await drawer.getByRole("button", { name: "New chat", exact: true }).click();
    await expect(drawer).not.toBeVisible();
  });

  test("inserts a preset prompt into the chat input", async ({ page }) => {
    await page.goto("/chat");

    await page.getByRole("button", { name: /Summarize text/i }).click();

    await expect(
      page.getByRole("textbox", { name: "Chat message" }),
      ).toHaveValue(/Please summarize the following text clearly and concisely/);
  });

  test("creates a quiz from an attached document", async ({ page }) => {
    await page.route("**/api/documents", async (route) => {
      expect(route.request().postDataJSON()).toMatchObject({ action: "quiz" });
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          action: "quiz",
          result: {
            title: "Manual quiz",
            questions: [
              {
                question: "What is the right answer?",
                options: ["No", "Yes"],
                correctAnswer: 1,
                explanation: "The manual says yes.",
              },
            ],
          },
        }),
      });
    });
    await page.goto("/chat");
    await expect(page.getByTestId("knowledge-toggle").first()).toBeEnabled();
    await page.locator('input[type="file"]').setInputFiles({
      name: "manual.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("The right answer is yes."),
    });
    await expect(page.getByTestId("document-tools")).toBeVisible();
    await page.getByRole("button", { name: "Quiz" }).click();
    await expect(page.getByRole("heading", { name: "Manual quiz" })).toBeVisible();
    await page.getByRole("button", { name: "Yes" }).click();
    await page.getByRole("button", { name: "Reveal score" }).click();
    await expect(page.getByText("Score: 1 of 1")).toBeVisible();
  });

  test("edits a document letter and downloads DOCX", async ({ page }) => {
    await page.route("**/api/documents", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          action: "letter",
          result: {
            recipient: "Faculty office",
            subject: "Original subject",
            salutation: "Dear colleagues,",
            body: "Please review the attached notes.",
            closing: "Regards,",
            sender: "Assistant",
          },
        }),
      });
    });
    await page.route("**/api/documents/docx", async (route) => {
      await route.fulfill({
        status: 200,
        contentType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers: { "Content-Disposition": 'attachment; filename="letter.docx"' },
        body: Buffer.from("PK\x03\x04mock-docx-content"),
      });
    });
    await page.goto("/chat");
    await expect(page.getByTestId("knowledge-toggle").first()).toBeEnabled();
    await page.locator('input[type="file"]').setInputFiles({
      name: "notes.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("Meeting notes"),
    });
    await page.getByRole("button", { name: "Letter" }).click();
    await page.getByLabel("Subject").fill("Edited subject");
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download .docx" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("letter.docx");
  });

  test("opens document presentation mode with the attached source", async ({
    page,
  }) => {
    let slideRequest: { files?: Array<{ filename?: string }> } | null = null;
    await page.unroute("**/api/slides");
    await page.route("**/api/slides", async (route) => {
      slideRequest = JSON.parse(route.request().postData() ?? "{}") as {
        files?: Array<{ filename?: string }>;
      };
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, deck: SAMPLE_DECK }),
      });
    });
    await page.goto("/chat");
    await expect(page.getByTestId("knowledge-toggle").first()).toBeEnabled();
    await page.locator('input[type="file"]').setInputFiles({
      name: "source.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("Source material"),
    });
    await page
      .getByTestId("document-tools")
      .getByRole("button", { name: "Presentation" })
      .click();
    await page.getByLabel("Topic *").fill("Source presentation");
    await page.getByRole("button", { name: "Generate slides" }).click();
    await expect(page.getByTestId("slide-preview")).toBeVisible();
    await expect.poll(() => slideRequest?.files?.[0]?.filename).toBe("source.txt");
  });

  test("sends a message and renders the mocked assistant reply", async ({
    page,
  }) => {
    await page.goto("/chat");

    await page
      .getByRole("textbox", { name: "Chat message" })
      .fill("Hello there");
    await page.getByRole("button", { name: "Send message" }).click();

    const messages = page.getByRole("log", { name: "Chat messages" });
    await expect(messages.getByText("Hello there")).toBeVisible();
    await expect(messages.getByText("mocked", { exact: true })).toBeVisible({
      timeout: 15_000,
    });
    await expect(messages.getByText("First point")).toBeVisible();
    await expect(messages.getByText("Second point")).toBeVisible();
  });

  test("sends the knowledge flag and renders cited sources", async ({ page }) => {
    await page.unroute("**/api/chat");
    let requestBody: { knowledge?: boolean } | null = null;
    await page.route("**/api/chat", async (route) => {
      requestBody = JSON.parse(route.request().postData() ?? "{}") as {
        knowledge?: boolean;
      };
      const messageId = "kb-message";
      const stream = [
        { type: "start", messageId },
        {
          type: "data-kb-sources",
          data: [
            {
              id: "source-1",
              documentId: "doc-1",
              filename: "handbook.pdf",
              page: 4,
            },
          ],
        },
        { type: "text-start", id: messageId },
        { type: "text-delta", id: messageId, delta: "The policy is [1]." },
        { type: "text-end", id: messageId },
        { type: "finish", finishReason: "stop" },
      ]
        .map((part) => `data: ${JSON.stringify(part)}\n\n`)
        .join("");
      await route.fulfill({
        status: 200,
        contentType: "text/event-stream",
        headers: {
          "cache-control": "no-cache",
          "x-vercel-ai-ui-message-stream": "v1",
        },
        body: `${stream}data: [DONE]\n\n`,
      });
    });

    await page.goto("/chat");
    await page.getByTestId("knowledge-toggle").first().click();
    await page.getByRole("textbox", { name: "Chat message" }).fill("policy");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect.poll(() => requestBody?.knowledge).toBe(true);
    await expect(page.getByTestId("kb-sources")).toContainText("handbook.pdf");
    await expect(page.getByTestId("kb-sources")).toContainText("page 4");
  });

  test("starts a fresh chat on reload and keeps per-session toggles", async ({
    page,
  }) => {
    await page.goto("/chat");
    const toggle = page.getByTestId("knowledge-toggle").first();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");

    await page
      .getByRole("textbox", { name: "Chat message" })
      .fill("Knowledge session");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(
      page
        .getByRole("log", { name: "Chat messages" })
        .getByText("mocked", { exact: true }),
    ).toBeVisible({ timeout: 15_000 });

    await page.reload();
    await expect(
      page.getByRole("textbox", { name: "Chat message" }),
    ).toHaveValue("");
    await expect(
      page.getByTestId("knowledge-toggle").first(),
    ).toHaveAttribute("aria-pressed", "false");

    await page.getByRole("button", { name: "Toggle chat list" }).click();
    await page
      .locator('aside[aria-label="Chats"]')
      .getByRole("button", { name: /Knowledge session/ })
      .click();
    await expect(page.getByTestId("knowledge-toggle").first()).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("saves sessions, switches between them, and restores on reload", async ({
    page,
  }) => {
    await page.goto("/chat");

    const messages = page.getByRole("log", { name: "Chat messages" });
    const sidebar = page.locator('aside[aria-label="Chats"]');
    const openSessions = () =>
      page.getByRole("button", { name: "Toggle chat list" }).click();

    await page
      .getByRole("textbox", { name: "Chat message" })
      .fill("Hello there");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(messages.getByText("mocked", { exact: true })).toBeVisible({
      timeout: 15_000,
    });

    await openSessions();
    await expect(
      sidebar.getByRole("button", { name: /Hello there/ }),
    ).toBeVisible();

    await sidebar
      .getByRole("button", { name: "New chat", exact: true })
      .click();
    await expect(sidebar).not.toBeVisible();
    await expect(
      page.getByRole("textbox", { name: "Chat message" }),
    ).toHaveValue("");

    await page
      .getByRole("textbox", { name: "Chat message" })
      .fill("Second message");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(messages.getByText("Second message")).toBeVisible();
    await expect(messages.getByText("mocked", { exact: true })).toBeVisible({
      timeout: 15_000,
    });

    await openSessions();
    await sidebar.getByRole("button", { name: /Hello there/ }).click();
    await expect(sidebar).not.toBeVisible();
    await expect(messages.getByText("Hello there")).toBeVisible();
    await expect(messages.getByText("Second message")).not.toBeVisible();

    await page.reload();
    await openSessions();
    await expect(
      sidebar.getByRole("button", { name: /Hello there/ }),
    ).toBeVisible();
    await expect(
      sidebar.getByRole("button", { name: /Second message/ }),
    ).toBeVisible();
    await sidebar.getByRole("button", { name: /Second message/ }).click();
    await expect(messages.getByText("Second message")).toBeVisible();
    await expect(messages.getByText("mocked", { exact: true })).toBeVisible({
      timeout: 15_000,
    });
  });

  test("deletes a session from the sidebar", async ({ page }) => {
    await page.goto("/chat");

    const messages = page.getByRole("log", { name: "Chat messages" });
    const sidebar = page.locator('aside[aria-label="Chats"]');
    const openSessions = () =>
      page.getByRole("button", { name: "Toggle chat list" }).click();

    await page.getByRole("textbox", { name: "Chat message" }).fill("Delete me");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(messages.getByText("mocked", { exact: true })).toBeVisible({
      timeout: 15_000,
    });

    await openSessions();
    await expect(
      sidebar.getByRole("button", { name: /Delete me/ }),
    ).toBeVisible();

    await sidebar.getByRole("button", { name: "Delete", exact: true }).click();

    const confirmDialog = page.getByRole("dialog").last();
    await expect(confirmDialog).toBeVisible();
    await confirmDialog
      .getByRole("button", { name: "Delete", exact: true })
      .click();

    await expect(
      sidebar.getByRole("button", { name: /Delete me/ }),
    ).not.toBeVisible();
    await expect(messages.getByText("Delete me")).not.toBeVisible();
  });

  test("searches and renames a chat without losing the manual title", async ({
    page,
  }) => {
    await page.goto("/chat");

    const messages = page.getByRole("log", { name: "Chat messages" });
    const sidebar = page.locator('aside[aria-label="Chats"]');
    const openSessions = () =>
      page.getByRole("button", { name: "Toggle chat list" }).click();

    await page
      .getByRole("textbox", { name: "Chat message" })
      .fill("Rename this chat");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(messages.getByText("mocked", { exact: true })).toBeVisible({
      timeout: 15_000,
    });

    await openSessions();
    const search = sidebar.getByRole("textbox", {
      name: "Search chats…",
    });
    await search.fill("missing");
    await expect(
      sidebar.getByText("No chats match your search."),
    ).toBeVisible();
    await search.fill("Rename");

    const sessionItem = sidebar
      .locator("li")
      .filter({ hasText: "Rename this chat" });
    await expect(sessionItem).toBeVisible();
    await sessionItem.getByRole("button", { name: "Chat actions" }).click();
    await page.getByRole("menuitem", { name: "Rename" }).click();
    await page
      .getByRole("textbox", { name: "Chat name" })
      .fill("Weekly faculty notes");
    await page.getByRole("button", { name: "Save name" }).click();
    await expect(
      sidebar.getByRole("button", { name: /Weekly faculty notes/ }),
    ).toBeVisible();

    await page
      .getByRole("banner")
      .getByRole("button", { name: "Toggle chat list" })
      .click();

    await page
      .getByRole("textbox", { name: "Chat message" })
      .fill("A follow-up question");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(
      messages.getByText("mocked", { exact: true }).last(),
    ).toBeVisible({
      timeout: 15_000,
    });
    await openSessions();
    await expect(
      sidebar.getByRole("button", { name: /Weekly faculty notes/ }),
    ).toBeVisible();
  });

  test("copies an assistant response and exports a chat as JSON", async ({
    page,
  }) => {
    await page
      .context()
      .grantPermissions(["clipboard-read", "clipboard-write"], {
        origin: "http://127.0.0.1:3100",
      });
    await page.goto("/chat");

    const messages = page.getByRole("log", { name: "Chat messages" });
    await page
      .getByRole("textbox", { name: "Chat message" })
      .fill("Export this chat");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(messages.getByText("mocked", { exact: true })).toBeVisible({
      timeout: 15_000,
    });

    const copyButton = page.getByTestId("copy-message");
    await expect(copyButton).toBeVisible();
    await copyButton.click();
    await expect(page.getByText("Copied to clipboard")).toBeVisible();

    await page
      .getByRole("banner")
      .getByRole("button", { name: "Toggle chat list" })
      .click();
    const sidebar = page.locator('aside[aria-label="Chats"]');
    const sessionItem = sidebar
      .locator("li")
      .filter({ hasText: "Export this chat" });
    await sessionItem.getByRole("button", { name: "Chat actions" }).click();

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("menuitem", { name: "Export as JSON" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/export-this-chat\.json$/);
  });

  test("generates a slide preview from the mocked slides API", async ({
    page,
  }) => {
    await page.goto("/chat");

    await page.getByRole("button", { name: /Generate PowerPoint/i }).click();

    await page
      .getByLabel("Topic *")
      .fill("Artificial Intelligence in Education");
    await page.getByLabel("Number of slides").fill("5");
    await page.getByRole("button", { name: /Generate slides/i }).click();

    await expect(page.getByTestId("slide-preview")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        level: 3,
        name: "Artificial Intelligence in Education",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Introduction" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Conclusion" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Download PowerPoint/i }),
    ).toBeVisible();
  });

  test("downloads a pptx from the mocked pptx API", async ({ page }) => {
    await page.goto("/chat");

    await page.getByRole("button", { name: /Generate PowerPoint/i }).click();
    await page
      .getByLabel("Topic *")
      .fill("Artificial Intelligence in Education");
    await page.getByRole("button", { name: /Generate slides/i }).click();

    await expect(page.getByTestId("slide-preview")).toBeVisible();

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Download PowerPoint/i }).click();

    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("test.pptx");
  });

  test("edits, reorders, adds, deletes, regenerates, and restores a slide draft", async ({
    page,
  }) => {
    await page.goto("/chat");

    await page.getByRole("button", { name: /Generate PowerPoint/i }).click();
    await page
      .getByLabel("Topic *")
      .fill("Artificial Intelligence in Education");
    await page.getByRole("button", { name: /Generate slides/i }).click();
    await expect(page.getByTestId("slide-preview")).toBeVisible();

    await page.getByRole("button", { name: "Edit: Introduction" }).click();
    await page.getByLabel("Slide title").fill("Edited introduction");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Edited introduction" }),
    ).toBeVisible();

    await page
      .getByRole("button", {
        name: "Move down: Artificial Intelligence in Education",
      })
      .click();
    await expect(
      page.getByTestId("slide-card").first().getByRole("heading", {
        name: "Introduction",
      }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Add slide" }).click();
    await page.getByLabel("Slide title").fill("Added slide");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Added slide" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Delete: Added slide" }).click();
    await expect(
      page.getByRole("heading", { name: "Added slide" }),
    ).not.toBeVisible();

    await page
      .getByRole("button", { name: "Edit: Edited introduction" })
      .click();
    await page
      .getByLabel("Regeneration instructions")
      .fill("Make the slide practical.");
    await page.getByRole("button", { name: "Regenerate" }).click();
    await expect(
      page.getByRole("heading", { name: "Regenerated slide" }),
    ).toBeVisible();

    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Close" })
      .click();
    await page.getByRole("button", { name: /Generate PowerPoint/i }).click();
    await expect(page.getByTestId("slide-draft-prompt")).toBeVisible();
    await page.getByRole("button", { name: "Restore draft" }).click();
    await expect(
      page.getByRole("heading", { name: "Regenerated slide" }),
    ).toBeVisible();
  });

  test("shows a friendly error when the slides API fails", async ({ page }) => {
    await page.unroute("**/api/slides");
    await page.route("**/api/slides", async (route) => {
      await route.fulfill({
        status: 502,
        contentType: "application/json",
        body: JSON.stringify({
          success: false,
          error: {
            code: "DEEPSEEK_ERROR",
            message: "The AI service is unavailable right now.",
          },
        }),
      });
    });

    await page.goto("/chat");

    await page.getByRole("button", { name: /Generate PowerPoint/i }).click();
    await page.getByLabel("Topic *").fill("Robotics in classrooms");
    await page.getByRole("button", { name: /Generate slides/i }).click();

    await expect(page.getByTestId("slide-error")).toContainText(
      "The AI service is unavailable right now.",
    );
  });

  test("protects the knowledge admin and supports upload and delete", async ({
    page,
  }) => {
    let documents: Array<{
      id: string;
      filename: string;
      chunkCount: number;
      createdAt: number;
    }> = [];
    await page.route("**/api/knowledge/admin*", async (route) => {
      const headers = route.request().headers();
      if (headers["x-admin-password"] !== "right-password") {
        await route.fulfill({
          status: 401,
          contentType: "application/json",
          body: JSON.stringify({
            success: false,
            error: { code: "UNAUTHORIZED", message: "Wrong password" },
          }),
        });
        return;
      }
      if (route.request().method() === "DELETE") {
        documents = [];
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, documents }),
      });
    });
    await page.route("**/api/knowledge/admin/upload", async (route) => {
      documents = [
        {
          id: "doc-1",
          filename: "manual.txt",
          chunkCount: 1,
          createdAt: Date.now(),
        },
      ];
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, documents }),
      });
    });

    await page.goto("/admin/knowledge");
    await page.getByLabel("Admin password").fill("wrong-password");
    await page.getByRole("button", { name: "Open knowledge base" }).click();
    await expect(page.getByText("The admin password is incorrect.")).toBeVisible();

    await page.getByLabel("Admin password").fill("right-password");
    await page.getByRole("button", { name: "Open knowledge base" }).click();
    await expect(page.getByText("No knowledge-base files yet.")).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => sessionStorage.getItem("bsac-knowledge-admin-password")))
      .toBe("right-password");

    await page.locator('input[type="file"]').setInputFiles({
      name: "manual.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("A trusted manual"),
    });
    await expect(page.getByText("manual.txt")).toBeVisible();
    await page.getByRole("button", { name: "Delete manual.txt" }).click();
    await expect(page.getByText("manual.txt")).not.toBeVisible();
  });

  test("shows the knowledge configuration message when disabled", async ({
    page,
  }) => {
    await page.route("**/api/knowledge/admin*", async (route) => {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({
          success: false,
          error: {
            code: "KNOWLEDGE_NOT_CONFIGURED",
            message:
              "Set ADMIN_PASSWORD to a value of at least 8 characters and restart the server.",
          },
        }),
      });
    });

    await page.goto("/admin/knowledge");
    await page.getByLabel("Admin password").fill("anything");
    await page.getByRole("button", { name: "Open knowledge base" }).click();
    await expect(page.getByText(/ADMIN_PASSWORD/)).toBeVisible();
  });

  test("client-side validation rejects a too-short topic", async ({ page }) => {
    await page.goto("/chat");

    await page.getByRole("button", { name: /Generate PowerPoint/i }).click();
    await page.getByLabel("Topic *").fill("AI");
    await page.getByRole("button", { name: /Generate slides/i }).click();

    await expect(page.getByTestId("slide-field-error")).toContainText(
      "Topic must be at least 3 characters.",
    );
  });

  test("shows the home page and navigates to the chat", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("link", { name: "AI Chat" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Prompt library" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "AI services" }),
    ).toBeVisible();

    await page.getByRole("link", { name: "AI Chat" }).click();
    await expect(
      page.getByRole("textbox", { name: "Chat message" }),
    ).toBeVisible();
  });

  test("shows the AI services page with a DeepSeek link", async ({ page }) => {
    await page.goto("/services");

    await expect(
      page.getByRole("heading", { name: "AI services" }),
    ).toBeVisible();

    const link = page.getByRole("link", { name: "Open DeepSeek" });
    await expect(link).toHaveAttribute("href", "https://www.deepseek.com");
    await expect(link).toHaveAttribute("target", "_blank");
  });

  test("navigates between app sections from the page nav", async ({
    page,
  }) => {
    await page.goto("/chat");

    await page
      .getByRole("navigation")
      .getByRole("link", { name: "Prompt library" })
      .click();
    await expect(
      page.getByRole("heading", { name: "Prompt library" }),
    ).toBeVisible();

    await page
      .getByRole("navigation")
      .getByRole("link", { name: "AI services" })
      .click();
    await expect(
      page.getByRole("heading", { name: "AI services" }),
    ).toBeVisible();

    await page
      .getByRole("navigation")
      .getByRole("link", { name: "AI Chat" })
      .click();
    await expect(
      page.getByRole("textbox", { name: "Chat message" }),
    ).toBeVisible();
  });

  test("opens the chat history from the library page", async ({ page }) => {
    await page.goto("/prompts");

    await expect(
      page
        .getByRole("banner")
        .getByRole("button", { name: "Toggle chat list" }),
    ).toBeVisible();

    await page
      .getByRole("banner")
      .getByRole("button", { name: "Toggle chat list" })
      .click();

    await expect(
      page.getByRole("textbox", { name: "Chat message" }),
    ).toBeVisible();
    await expect(page.locator('aside[aria-label="Chats"]')).toBeVisible();
  });

  test("searches the prompt library and inserts a prompt into the chat", async ({
    page,
  }) => {
    await page.goto("/prompts");
    await expect(
      page.getByRole("heading", { name: "Prompt library" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Use prompt: Summarize meeting" }),
    ).toBeVisible();

    const search = page.getByRole("searchbox", { name: "Search prompts…" });
    await search.fill("slogan");
    await expect(
      page.getByRole("button", { name: "Use prompt: Write a slogan" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Use prompt: Summarize meeting" }),
    ).not.toBeVisible();

    await search.fill("");
    await page.getByRole("button", { name: "Marketing", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Use prompt: Write a slogan" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Use prompt: Analyze numbers" }),
    ).not.toBeVisible();

    await page.getByRole("button", { name: "Use prompt: Write a slogan" }).click();
    await expect(
      page.getByRole("textbox", { name: "Chat message" }),
    ).toHaveValue("Write five slogans for a telecom company.");
  });

  test("manages library prompts in the admin panel", async ({ page }) => {
    let prompts: Array<Record<string, unknown>> = [];
    await page.route("**/api/prompts/admin*", async (route) => {
      const headers = route.request().headers();
      if (headers["x-admin-password"] !== "right-password") {
        await route.fulfill({
          status: 401,
          contentType: "application/json",
          body: JSON.stringify({
            success: false,
            error: { code: "UNAUTHORIZED", message: "Wrong password" },
          }),
        });
        return;
      }
      if (route.request().method() === "DELETE") {
        prompts = [];
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true }),
        });
        return;
      }
      if (route.request().method() === "POST") {
        const body = JSON.parse(route.request().postData() ?? "{}") as {
          title: string;
          category: string;
          prompt: string;
        };
        prompts = [
          {
            id: "p-new",
            title: body.title,
            category: body.category,
            prompt: body.prompt,
            description: "",
            locale: undefined,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
        ];
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true, prompts }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, prompts }),
      });
    });

    await page.goto("/admin/knowledge");
    await page.getByRole("tab", { name: "Prompts" }).click();
    await page.getByLabel("Admin password").fill("right-password");
    await page.getByRole("button", { name: "Open knowledge base" }).click();
    await expect(
      page.getByText("No prompts yet. Add the first one!"),
    ).toBeVisible();

    await page.getByRole("button", { name: "Add prompt" }).click();
    await page.getByTestId("prompt-title-input").fill("Weekly plan");
    await page.getByTestId("prompt-category-input").fill("Marketing");
    await page.getByTestId("prompt-text-input").fill("Create a weekly plan.");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText("Weekly plan", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Delete Weekly plan" }).click();
    await page
      .getByRole("dialog")
      .last()
      .getByRole("button", { name: "Delete", exact: true })
      .click();
    await expect(page.getByText("Weekly plan")).not.toBeVisible();
  });
});
