import { describe, expect, it } from "vitest";
import { isAllowedPptxImageUrl } from "@/lib/pptx/image-security";

describe("pptx image security", () => {
  it("allows HTTPS images from the Pixabay CDN", () => {
    expect(
      isAllowedPptxImageUrl("https://cdn.pixabay.com/photo/example.jpg"),
    ).toBe(true);
  });

  it("allows HTTPS large images served from pixabay.com (get redirects)", () => {
    expect(
      isAllowedPptxImageUrl(
        "https://pixabay.com/get/ed6a99fd0a76647_1280.jpg",
      ),
    ).toBe(true);
  });

  it("rejects non-allowlisted hosts and protocols", () => {
    expect(isAllowedPptxImageUrl("https://example.com/photo.jpg")).toBe(false);
    expect(isAllowedPptxImageUrl("http://cdn.pixabay.com/photo/a.jpg")).toBe(
      false,
    );
    expect(isAllowedPptxImageUrl("file:///etc/passwd")).toBe(false);
  });
});
