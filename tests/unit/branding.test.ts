import { describe, expect, it } from "vitest";
import { getBranding } from "@/lib/branding";
import { PRESET_PROMPTS } from "@/lib/presets";

describe("branding", () => {
  it("provides default Russian branding values", () => {
    const branding = getBranding();
    expect(branding.appName).toBe("ИИ-ассистент БГАС");
    expect(branding.logoSrc).toBe("/logo.svg");
    expect(branding.footerText).toBe("Разработано в БГАС");
    expect(branding.slideWatermark).toBe("БГАС — Академия связи");
  });

  it("provides English branding values", () => {
    const branding = getBranding("en");
    expect(branding.appName).toBe("BSAC AI Assistant");
    expect(branding.footerText).toBe("Developed by BSAC");
    expect(branding.slideWatermark).toBe("БГАС — Академия связи");
  });

  it("provides Belarusian branding values", () => {
    const branding = getBranding("be");
    expect(branding.appName).toBe("ІІ-асістэнт БДАС");
    expect(branding.footerText).toBe("Распрацавана ў БДАС");
    expect(branding.slideWatermark).toBe("БДАС — Акадэмія сувязі");
  });

  it("overrides app name from environment when set", () => {
    const previous = process.env.APP_NAME;
    process.env.APP_NAME = "Test Academy Assistant";
    try {
      expect(getBranding().appName).toBe("Test Academy Assistant");
    } finally {
      if (previous === undefined) {
        delete process.env.APP_NAME;
      } else {
        process.env.APP_NAME = previous;
      }
    }
  });
});

describe("presets", () => {
  it("exports a non-empty typed list of presets", () => {
    expect(PRESET_PROMPTS.length).toBeGreaterThan(0);

    for (const preset of PRESET_PROMPTS) {
      expect(preset.id).toBeTruthy();
      expect(preset.label).toBeTruthy();
      expect(preset.prompt.length).toBeGreaterThan(0);
    }
  });
});
