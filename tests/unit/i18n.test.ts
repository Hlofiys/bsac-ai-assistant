import { describe, expect, it } from "vitest";
import { dictionaries, interpolate, plural } from "@/lib/i18n/dictionaries";
import { getPresetPrompts } from "@/lib/presets";

function collectKeys(value: unknown, prefix = ""): string[] {
  if (Array.isArray(value)) return [prefix];

  if (value !== null && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).flatMap(
      ([key, child]) => collectKeys(child, prefix ? `${prefix}.${key}` : key),
    );
  }

  return [prefix];
}

describe("i18n dictionaries", () => {
  it("provides identical key structures for all locales", () => {
    const enKeys = collectKeys(dictionaries.en).sort();
    const ruKeys = collectKeys(dictionaries.ru).sort();
    const beKeys = collectKeys(dictionaries.be).sort();

    expect(ruKeys).toEqual(enKeys);
    expect(beKeys).toEqual(enKeys);
    expect(enKeys.length).toBeGreaterThan(0);
  });

  it("defaults locale values to non-empty strings", () => {
    for (const locale of ["en", "ru", "be"] as const) {
      const dict = dictionaries[locale];
      expect(dict.chat.inputPlaceholder.length).toBeGreaterThan(0);
      expect(dict.slides.description.length).toBeGreaterThan(0);
      expect(dict.errorPage.title.length).toBeGreaterThan(0);
    }
  });

  it("interpolates named params", () => {
    expect(interpolate("Hello {name}!", { name: "World" })).toBe(
      "Hello World!",
    );
    expect(interpolate("Count: {count}", { count: 42 })).toBe("Count: 42");
  });

  it("pluralizes English with two forms", () => {
    const forms = dictionaries.en.slides.preview.slidesGenerated;
    expect(plural("en", 1, forms)).toBe("1 slide generated");
    expect(plural("en", 2, forms)).toBe("2 slides generated");
    expect(plural("en", 0, forms)).toBe("0 slides generated");
  });

  it("pluralizes Russian with three forms", () => {
    const forms = dictionaries.ru.slides.preview.slidesGenerated;
    expect(plural("ru", 1, forms)).toBe("1 слайд создан");
    expect(plural("ru", 2, forms)).toBe("2 слайда создано");
    expect(plural("ru", 5, forms)).toBe("5 слайдов создано");
    expect(plural("ru", 11, forms)).toBe("11 слайдов создано");
    expect(plural("ru", 21, forms)).toBe("21 слайд создан");
    expect(plural("ru", 22, forms)).toBe("22 слайда создано");
    expect(plural("ru", 0, forms)).toBe("0 слайдов создано");
  });

  it("pluralizes Belarusian with three forms", () => {
    const forms = dictionaries.be.slides.preview.slidesGenerated;
    expect(plural("be", 1, forms)).toBe("Створаны 1 слайд");
    expect(plural("be", 2, forms)).toBe("Створаны 2 слайды");
    expect(plural("be", 5, forms)).toBe("Створана 5 слайдаў");
    expect(plural("be", 11, forms)).toBe("Створана 11 слайдаў");
    expect(plural("be", 21, forms)).toBe("Створаны 21 слайд");
  });
});

describe("presets", () => {
  it("provides non-empty presets for all locales", () => {
    for (const locale of ["en", "ru", "be"] as const) {
      const presets = getPresetPrompts(locale);
      expect(presets.length).toBeGreaterThan(0);

      for (const preset of presets) {
        expect(preset.id).toBeTruthy();
        expect(preset.label).toBeTruthy();
        expect(preset.prompt.length).toBeGreaterThan(0);
      }
    }
  });

  it("returns Russian presets for ru and English presets for en", () => {
    expect(getPresetPrompts("ru")[0]?.label).toBe("Резюмировать текст");
    expect(getPresetPrompts("en")[0]?.label).toBe("Summarize text");
    expect(getPresetPrompts("be")[0]?.label).toBe("Зрабіць рэзюмэ");
  });
});
