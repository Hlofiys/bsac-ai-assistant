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

    const streamChunks = [
      { type: "start", messageId: "mock-msg-1" },
      { type: "text-start", id: "mock-msg-1" },
      {
        type: "text-delta",
        id: "mock-msg-1",
        delta:
          "This is a **mocked** assistant response.\n\n- First point\n- Second point",
      },
      { type: "text-end", id: "mock-msg-1" },
      { type: "finish", finishReason: "stop" },
    ]
      .map((part) => `data: ${JSON.stringify(part)}\n\n`)
      .join("");

    await page.route("**/api/chat", async (route) => {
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
    await page.goto("/");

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
  });

  test("toggles the desktop sidebar from the header", async ({ page }) => {
    await page.goto("/");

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
    await page.goto("/");

    await page.getByRole("button", { name: "Toggle theme" }).click();
    await page.getByRole("menuitem", { name: "Dark" }).click();

    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("app-theme")))
      .toBe("dark");

    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("opens the mobile sidebar for starting a chat", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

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
    await page.goto("/");

    await page.getByRole("button", { name: /Summarize text/i }).click();

    await expect(
      page.getByRole("textbox", { name: "Chat message" }),
    ).toHaveValue(/Please summarize the following text clearly and concisely/);
  });

  test("sends a message and renders the mocked assistant reply", async ({
    page,
  }) => {
    await page.goto("/");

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

  test("saves sessions, switches between them, and restores on reload", async ({
    page,
  }) => {
    await page.goto("/");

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
    await page.goto("/");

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

  test("generates a slide preview from the mocked slides API", async ({
    page,
  }) => {
    await page.goto("/");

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
    await page.goto("/");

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

    await page.goto("/");

    await page.getByRole("button", { name: /Generate PowerPoint/i }).click();
    await page.getByLabel("Topic *").fill("Robotics in classrooms");
    await page.getByRole("button", { name: /Generate slides/i }).click();

    await expect(page.getByTestId("slide-error")).toContainText(
      "The AI service is unavailable right now.",
    );
  });

  test("client-side validation rejects a too-short topic", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: /Generate PowerPoint/i }).click();
    await page.getByLabel("Topic *").fill("AI");
    await page.getByRole("button", { name: /Generate slides/i }).click();

    await expect(page.getByTestId("slide-field-error")).toContainText(
      "Topic must be at least 3 characters.",
    );
  });
});
