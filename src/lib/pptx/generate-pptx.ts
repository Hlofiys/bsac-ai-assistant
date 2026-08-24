import "server-only";
import PptxGenJS from "pptxgenjs";
import { getBranding } from "@/lib/branding";
import {
  computeVariation,
  deckSeedOf,
  getDeckTheme,
  type DeckTheme,
  type DeckVariation,
} from "@/lib/deck-themes";
import type { Locale } from "@/lib/i18n/dictionaries";
import type { PptxDeck, PptxSlide } from "@/lib/validation/slides-schema";

type Slide = PptxGenJS.Slide;

export type PptxOptions = {
  deck: PptxDeck;
  fileName?: string;
};

const WIDE_WIDTH = 13.333;
const WIDE_HEIGHT = 7.5;
const WHITE = "FFFFFF";

const branding = getBranding();

type PptxLabels = {
  presentation: string;
  topic: string;
  quote: string;
  visual: string;
  results: string;
};

const PPTX_LABELS: Record<Locale, PptxLabels> = {
  en: {
    presentation: "PRESENTATION",
    topic: "TOPIC",
    quote: "QUOTE",
    visual: "VISUAL",
    results: "RESULTS",
  },
  ru: {
    presentation: "ПРЕЗЕНТАЦИЯ",
    topic: "ТЕМА",
    quote: "ЦИТАТА",
    visual: "ВИЗУАЛИЗАЦИЯ",
    results: "РЕЗУЛЬТАТЫ",
  },
  be: {
    presentation: "ПРЭЗЕНТАЦЫЯ",
    topic: "ТЭМА",
    quote: "ЦЫТАТА",
    visual: "ВІЗУАЛІЗАЦЫЯ",
    results: "ВЫНІКІ",
  },
};

function getPptxLabels(locale: Locale): PptxLabels {
  return PPTX_LABELS[locale];
}

function accentFor(
  theme: DeckTheme,
  variation: DeckVariation,
  index: number,
): string {
  return (
    theme.accents[(index + variation.accentOffset) % theme.accents.length] ??
    theme.accents[0] ??
    "2563EB"
  );
}

export function slugifyFileName(
  title: string,
  fallback = "bsac-presentation",
): string {
  const slug = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return slug || fallback;
}

function addDeco(
  slide: Slide,
  theme: DeckTheme,
  variation: DeckVariation,
  index: number,
): void {
  if (!theme.deco) return;

  const accent = accentFor(theme, variation, index);
  const light = theme.mode === "light";
  const t1 = light ? 88 : 91;
  const t2 = light ? 92 : 94;

  slide.addShape("ellipse", {
    x: 11.2,
    y: -3.6,
    w: 5.8,
    h: 5.8,
    fill: { color: accent, transparency: t1 },
    line: { type: "none" },
  });
  slide.addShape("ellipse", {
    x: -2,
    y: 5.8,
    w: 4.4,
    h: 4.4,
    fill: { color: accent, transparency: t2 },
    line: { type: "none" },
  });
  slide.addShape("rect", {
    x: 0,
    y: WIDE_HEIGHT - 0.06,
    w: WIDE_WIDTH,
    h: 0.06,
    fill: { color: accent, transparency: 70 },
    line: { type: "none" },
  });
}

function addOfficialRule(
  slide: Slide,
  theme: DeckTheme,
  variation: DeckVariation,
  index: number,
): void {
  if (theme.deco) return;
  const accent = accentFor(theme, variation, index);
  slide.addShape("rect", {
    x: 0,
    y: 0,
    w: WIDE_WIDTH,
    h: 0.05,
    fill: { color: accent },
    line: { type: "none" },
  });
}

function addFooter(
  slide: Slide,
  pageNumber: string,
  theme: DeckTheme,
  variation: DeckVariation,
  index: number,
): void {
  slide.addText(branding.slideWatermark, {
    x: 0.7,
    y: 6.95,
    w: 8,
    h: 0.35,
    fontSize: 10,
    color: theme.faint,
    fontFace: theme.font,
    align: "left",
    valign: "middle",
  });

  slide.addText(pageNumber, {
    x: WIDE_WIDTH - 2.4,
    y: 6.95,
    w: 1.7,
    h: 0.35,
    fontSize: 10,
    bold: true,
    color: accentFor(theme, variation, index),
    fontFace: theme.font,
    align: "right",
    valign: "middle",
  });
}

function addKicker(
  slide: Slide,
  label: string,
  theme: DeckTheme,
  variation: DeckVariation,
  index: number,
): void {
  slide.addText(label, {
    x: 1.02,
    y: 0.62,
    w: 7,
    h: 0.35,
    fontSize: 13,
    bold: true,
    color: accentFor(theme, variation, index),
    charSpacing: 3,
    fontFace: theme.font,
    align: "left",
    valign: "middle",
  });
}

function addTitle(
  slide: Slide,
  title: string,
  theme: DeckTheme,
  variation: DeckVariation,
  index: number,
): void {
  const accent = accentFor(theme, variation, index);

  slide.addShape("roundRect", {
    x: 0.72,
    y: 1.12,
    w: 0.1,
    h: 0.95,
    rectRadius: 0.05,
    fill: { color: accent },
    line: { type: "none" },
  });

  slide.addText(title, {
    x: 1.05,
    y: 0.85,
    w: 11.2,
    h: 1.05,
    fontSize: 28,
    bold: true,
    color: theme.text,
    fontFace: theme.headingFont,
    valign: "middle",
    breakLine: true,
  });
}

function addBullets(
  slide: Slide,
  bullets: string[],
  theme: DeckTheme,
  variation: DeckVariation,
  index: number,
  options: { x: number; y: number; w: number; h: number; fontSize?: number },
): void {
  if (bullets.length === 0) return;

  const paragraphs: PptxGenJS.TextProps[] = bullets.map((bullet) => ({
    text: bullet,
    options: {
      bullet: { characterCode: variation.marker, indent: 18 },
      fontSize: options.fontSize ?? 18,
      color: theme.body,
      fontFace: theme.font,
      breakLine: true,
      paraSpaceAfter: 13,
      lineSpacingMultiple: 1.12,
    },
  }));

  slide.addText(paragraphs, {
    x: options.x,
    y: options.y,
    w: options.w,
    h: options.h,
    valign: "top",
    breakLine: true,
    fit: "shrink",
  });
}

function renderTitleSlide(
  pptx: PptxGenJS,
  deck: PptxDeck,
  theme: DeckTheme,
  variation: DeckVariation,
  labels: PptxLabels,
): void {
  const slide = pptx.addSlide();
  const accent = accentFor(theme, variation, 0);
  slide.background = { color: theme.titleBg ?? theme.bg };

  const titleColor = theme.titleBg ? (theme.titleFg ?? WHITE) : theme.text;
  const kickerColor = theme.titleBg ? accent : accent;
  const descColor = theme.titleBg ? theme.faint : theme.muted;

  if (theme.deco) {
    slide.addShape("ellipse", {
      x: 9.6,
      y: -3,
      w: 7,
      h: 7,
      fill: { color: accent, transparency: 84 },
      line: { type: "none" },
    });
    slide.addShape("ellipse", {
      x: -2.4,
      y: 4.6,
      w: 5.2,
      h: 5.2,
      fill: { color: accent, transparency: 92 },
      line: { type: "none" },
    });
  } else {
    slide.addShape("rect", {
      x: 0,
      y: 0,
      w: WIDE_WIDTH,
      h: 0.09,
      fill: { color: accent },
      line: { type: "none" },
    });
  }

  slide.addText(labels.presentation, {
    x: 1.1,
    y: 2.0,
    w: 7,
    h: 0.4,
    fontSize: 14,
    bold: true,
    color: kickerColor,
    charSpacing: 5,
    fontFace: theme.font,
  });

  slide.addText(deck.title, {
    x: 1.1,
    y: 2.45,
    w: 11.2,
    h: 1.9,
    fontSize: 40,
    bold: true,
    color: titleColor,
    fontFace: theme.headingFont,
    valign: "middle",
    breakLine: true,
  });

  slide.addShape("rect", {
    x: 1.15,
    y: 4.5,
    w: 1.5,
    h: 0.07,
    fill: { color: accent },
    line: { type: "none" },
  });

  slide.addText(branding.shortDescription, {
    x: 1.1,
    y: 4.7,
    w: 9,
    h: 0.5,
    fontSize: 16,
    color: descColor,
    fontFace: theme.font,
    valign: "middle",
  });

  slide.addText(branding.slideWatermark, {
    x: 0.8,
    y: 6.5,
    w: WIDE_WIDTH - 1.6,
    h: 0.4,
    fontSize: 11,
    color: theme.faint,
    fontFace: theme.font,
    align: "center",
    valign: "middle",
  });
}

function renderSectionSlide(
  pptx: PptxGenJS,
  slide: PptxSlide,
  theme: DeckTheme,
  variation: DeckVariation,
  pageNumber: string,
  index: number,
): void {
  const contentSlide = pptx.addSlide();
  const accent = accentFor(theme, variation, index);
  contentSlide.background = { color: theme.bg };

  addDeco(contentSlide, theme, variation, index);
  addOfficialRule(contentSlide, theme, variation, index);

  contentSlide.addText(String(index + 1).padStart(2, "0"), {
    x: 9.4,
    y: 0.2,
    w: 3.4,
    h: 2.4,
    fontSize: 150,
    bold: true,
    color: accent,
    transparency: 65,
    fontFace: theme.font,
    align: "right",
    valign: "middle",
  });

  contentSlide.addText(slide.title, {
    x: 0.8,
    y: 2.75,
    w: WIDE_WIDTH - 1.6,
    h: 1.25,
    fontSize: 32,
    bold: true,
    color: theme.text,
    fontFace: theme.headingFont,
    align: "center",
    valign: "middle",
    breakLine: true,
  });

  contentSlide.addShape("rect", {
    x: WIDE_WIDTH / 2 - 0.6,
    y: 4.15,
    w: 1.2,
    h: 0.06,
    fill: { color: accent },
    line: { type: "none" },
  });

  const subtitle = slide.bullets?.[0];
  if (subtitle) {
    contentSlide.addText(subtitle, {
      x: 0.8,
      y: 4.35,
      w: WIDE_WIDTH - 1.6,
      h: 0.6,
      fontSize: 16,
      color: theme.muted,
      fontFace: theme.font,
      align: "center",
      valign: "middle",
    });
  }

  addFooter(contentSlide, pageNumber, theme, variation, index);
}

function renderContentSlide(
  pptx: PptxGenJS,
  slide: PptxSlide,
  theme: DeckTheme,
  variation: DeckVariation,
  pageNumber: string,
  index: number,
  labels: PptxLabels,
): void {
  const contentSlide = pptx.addSlide();
  const accent = accentFor(theme, variation, index);
  contentSlide.background = { color: theme.bg };

  addDeco(contentSlide, theme, variation, index);
  addOfficialRule(contentSlide, theme, variation, index);

  if (variation.contentCard) {
    contentSlide.addShape("roundRect", {
      x: 0.9,
      y: 2.1,
      w: 11.5,
      h: 4.55,
      rectRadius: variation.cardRadius,
      fill: { color: theme.panel },
      line: theme.cardBordered ? { color: accent, width: 1 } : { type: "none" },
    });
  }

  addKicker(
    contentSlide,
    `${String(index + 1).padStart(2, "0")} — ${labels.topic}`,
    theme,
    variation,
    index,
  );
  addTitle(contentSlide, slide.title, theme, variation, index);

  if (variation.contentCard) {
    addBullets(contentSlide, slide.bullets, theme, variation, index, {
      x: 1.5,
      y: 2.5,
      w: 10.3,
      h: 3.85,
    });
  } else {
    addBullets(contentSlide, slide.bullets, theme, variation, index, {
      x: 1.05,
      y: 2.15,
      w: 11.2,
      h: 4.6,
    });
  }

  addFooter(contentSlide, pageNumber, theme, variation, index);
}

function renderTwoColumnSlide(
  pptx: PptxGenJS,
  slide: PptxSlide,
  theme: DeckTheme,
  variation: DeckVariation,
  pageNumber: string,
  index: number,
): void {
  const contentSlide = pptx.addSlide();
  const accent = accentFor(theme, variation, index);
  contentSlide.background = { color: theme.bg };

  addDeco(contentSlide, theme, variation, index);
  addOfficialRule(contentSlide, theme, variation, index);

  const midpoint = Math.ceil(slide.bullets.length / 2);
  const columns = [
    slide.bullets.slice(0, midpoint),
    slide.bullets.slice(midpoint),
  ];
  const cardTop = 1.95;

  columns.forEach((column, columnIndex) => {
    const x = 0.75 + columnIndex * 6.15;

    contentSlide.addShape("roundRect", {
      x,
      y: cardTop,
      w: 5.8,
      h: 4.8,
      rectRadius: variation.cardRadius,
      fill: { color: theme.panel },
      line: theme.cardBordered ? { color: accent, width: 1 } : { type: "none" },
    });
  });

  addTitle(contentSlide, slide.title, theme, variation, index);

  columns.forEach((column, columnIndex) => {
    const x = 0.75 + columnIndex * 6.15;

    if (variation.twoColumnStyle === "bars") {
      contentSlide.addShape("rect", {
        x: x + 0.55,
        y: cardTop + 0.3,
        w: 0.7,
        h: 0.05,
        fill: { color: accent },
        line: { type: "none" },
      });
      contentSlide.addText(`${index + 1}.${columnIndex + 1}`, {
        x: x + 0.55,
        y: cardTop + 0.4,
        w: 2,
        h: 0.35,
        fontSize: 12,
        bold: true,
        color: accent,
        charSpacing: 2,
        fontFace: theme.font,
        valign: "middle",
      });
    } else {
      contentSlide.addShape("roundRect", {
        x: x + 0.55,
        y: cardTop + 0.3,
        w: 0.7,
        h: 0.55,
        rectRadius: 0.25,
        fill: { color: accent },
        line: { type: "none" },
      });
      contentSlide.addText(`${columnIndex + 1}`, {
        x: x + 0.55,
        y: cardTop + 0.3,
        w: 0.7,
        h: 0.55,
        fontSize: 16,
        bold: true,
        color: WHITE,
        fontFace: theme.font,
        align: "center",
        valign: "middle",
      });
    }

    addBullets(contentSlide, column, theme, variation, index, {
      x: x + 0.55,
      y: cardTop + 0.85,
      w: 4.75,
      h: 3.7,
      fontSize: 17,
    });
  });

  addFooter(contentSlide, pageNumber, theme, variation, index);
}

function renderQuoteSlide(
  pptx: PptxGenJS,
  slide: PptxSlide,
  theme: DeckTheme,
  variation: DeckVariation,
  pageNumber: string,
  index: number,
  labels: PptxLabels,
): void {
  const contentSlide = pptx.addSlide();
  const accent = accentFor(theme, variation, index);
  contentSlide.background = { color: theme.bg };

  addDeco(contentSlide, theme, variation, index);
  addOfficialRule(contentSlide, theme, variation, index);

  contentSlide.addShape("ellipse", {
    x: 4.6,
    y: 1.0,
    w: 4.1,
    h: 4.1,
    fill: { color: accent, transparency: 93 },
    line: { type: "none" },
  });

  addKicker(
    contentSlide,
    `${String(index + 1).padStart(2, "0")} — ${labels.quote}`,
    theme,
    variation,
    index,
  );

  contentSlide.addText("“", {
    x: 0.9,
    y: 1.05,
    w: 1.4,
    h: 1.3,
    fontSize: 96,
    bold: true,
    color: accent,
    fontFace: theme.font,
    align: "center",
    valign: "middle",
  });

  contentSlide.addText(slide.quote ?? slide.bullets[0] ?? "", {
    x: 2.0,
    y: 2.05,
    w: 9.4,
    h: 2.8,
    fontSize: 24,
    italic: true,
    color: theme.text,
    fontFace: theme.headingFont,
    align: "center",
    valign: "middle",
    breakLine: true,
  });

  if (slide.quoteAuthor) {
    contentSlide.addText(slide.quoteAuthor, {
      x: 0.8,
      y: 5.05,
      w: WIDE_WIDTH - 1.6,
      h: 0.5,
      fontSize: 16,
      bold: true,
      color: accent,
      fontFace: theme.font,
      align: "center",
      valign: "middle",
    });
  }

  addFooter(contentSlide, pageNumber, theme, variation, index);
}

function renderImageSlide(
  pptx: PptxGenJS,
  slide: PptxSlide,
  theme: DeckTheme,
  variation: DeckVariation,
  pageNumber: string,
  index: number,
  labels: PptxLabels,
): void {
  if (!slide.image?.url) {
    renderContentSlide(
      pptx,
      slide,
      theme,
      variation,
      pageNumber,
      index,
      labels,
    );
    return;
  }

  const contentSlide = pptx.addSlide();
  const accent = accentFor(theme, variation, index);
  contentSlide.background = { color: theme.bg };

  addDeco(contentSlide, theme, variation, index);
  addOfficialRule(contentSlide, theme, variation, index);
  addKicker(
    contentSlide,
    `${String(index + 1).padStart(2, "0")} — ${labels.visual}`,
    theme,
    variation,
    index,
  );

  contentSlide.addText(slide.title, {
    x: 0.9,
    y: 0.85,
    w: 6.4,
    h: 1.05,
    fontSize: 26,
    bold: true,
    color: theme.text,
    fontFace: theme.headingFont,
    valign: "middle",
    breakLine: true,
  });

  addBullets(contentSlide, slide.bullets, theme, variation, index, {
    x: 0.9,
    y: 2.15,
    w: 6.0,
    h: 4.5,
    fontSize: 17,
  });

  contentSlide.addShape("roundRect", {
    x: 7.3,
    y: 1.5,
    w: 5.5,
    h: 4.9,
    rectRadius: variation.cardRadius,
    fill: { color: theme.panel },
    line: theme.cardBordered
      ? { color: accent, width: 1.5, transparency: 40 }
      : { type: "none" },
  });

  contentSlide.addImage({
    path: slide.image.url,
    x: 7.55,
    y: 1.75,
    w: 5.0,
    h: 4.4,
    sizing: { type: "cover", w: 5.0, h: 4.4 },
  });

  if (slide.image.caption) {
    contentSlide.addText(slide.image.caption, {
      x: 7.3,
      y: 6.5,
      w: 5.5,
      h: 0.3,
      fontSize: 10,
      italic: true,
      color: theme.muted,
      fontFace: theme.font,
      align: "right",
      valign: "middle",
    });
  }

  addFooter(contentSlide, pageNumber, theme, variation, index);
}

function renderStatsSlide(
  pptx: PptxGenJS,
  slide: PptxSlide,
  theme: DeckTheme,
  variation: DeckVariation,
  pageNumber: string,
  index: number,
  labels: PptxLabels,
): void {
  const contentSlide = pptx.addSlide();
  const accent = accentFor(theme, variation, index);
  contentSlide.background = { color: theme.bg };

  addDeco(contentSlide, theme, variation, index);
  addOfficialRule(contentSlide, theme, variation, index);
  addKicker(
    contentSlide,
    `${String(index + 1).padStart(2, "0")} — ${labels.results}`,
    theme,
    variation,
    index,
  );
  addTitle(contentSlide, slide.title, theme, variation, index);

  const stats = slide.stats?.length ? slide.stats : [];
  const count = Math.max(2, stats.length || 2);
  const cardWidth = 2.75;
  const gap = 0.4;
  const totalWidth = count * cardWidth + (count - 1) * gap;
  const startX = (WIDE_WIDTH - totalWidth) / 2;
  const filled = variation.statStyle === "filled";

  stats.forEach((stat, statIndex) => {
    const x = startX + statIndex * (cardWidth + gap);
    const y = 2.75;

    contentSlide.addShape("roundRect", {
      x,
      y,
      w: cardWidth,
      h: 2.7,
      rectRadius: variation.cardRadius,
      fill: filled
        ? { color: accent, transparency: 15 }
        : { color: theme.panel },
      line:
        theme.cardBordered || filled
          ? { color: accent, width: 1.25 }
          : { type: "none" },
    });

    const valueColor = filled ? WHITE : accent;

    contentSlide.addText(stat.value, {
      x,
      y: y + 0.55,
      w: cardWidth,
      h: 1.05,
      fontSize: 38,
      bold: true,
      color: valueColor,
      fontFace: theme.font,
      align: "center",
      valign: "middle",
    });

    contentSlide.addText(stat.label, {
      x: x + 0.25,
      y: y + 1.7,
      w: cardWidth - 0.5,
      h: 0.75,
      fontSize: 13,
      color: filled ? WHITE : theme.muted,
      fontFace: theme.font,
      align: "center",
      valign: "middle",
      breakLine: true,
    });
  });

  addFooter(contentSlide, pageNumber, theme, variation, index);
}

/**
 * Generate a branded PowerPoint presentation from a validated deck.
 * Returns a Buffer ready to serve as a .pptx file.
 */
export async function generatePptxBuffer(
  options: PptxOptions,
): Promise<Buffer> {
  const { deck } = options;
  const theme = getDeckTheme(deck.theme);
  const variation = computeVariation(deckSeedOf(deck));
  const labels = getPptxLabels(deck.locale ?? "ru");

  const pptx = new PptxGenJS();
  pptx.defineLayout({ name: "WIDE", width: WIDE_WIDTH, height: WIDE_HEIGHT });
  pptx.layout = "WIDE";
  pptx.author = branding.slideWatermark;
  pptx.company = branding.slideWatermark;
  pptx.title = deck.title;
  pptx.subject = deck.title;

  const total = deck.slides.length;

  deck.slides.forEach((slide, index) => {
    const pageNumber = `${index + 1} / ${total}`;

    switch (slide.layout) {
      case "title":
        renderTitleSlide(pptx, deck, theme, variation, labels);
        break;
      case "section":
        renderSectionSlide(pptx, slide, theme, variation, pageNumber, index);
        break;
      case "two-column":
        renderTwoColumnSlide(pptx, slide, theme, variation, pageNumber, index);
        break;
      case "quote":
        renderQuoteSlide(
          pptx,
          slide,
          theme,
          variation,
          pageNumber,
          index,
          labels,
        );
        break;
      case "image":
        renderImageSlide(
          pptx,
          slide,
          theme,
          variation,
          pageNumber,
          index,
          labels,
        );
        break;
      case "stats":
        renderStatsSlide(
          pptx,
          slide,
          theme,
          variation,
          pageNumber,
          index,
          labels,
        );
        break;
      default:
        renderContentSlide(
          pptx,
          slide,
          theme,
          variation,
          pageNumber,
          index,
          labels,
        );
    }
  });

  const output = await pptx.write({ outputType: "nodebuffer" });

  if (Buffer.isBuffer(output)) {
    return output;
  }

  if (output instanceof Uint8Array) {
    return Buffer.from(output);
  }

  if (typeof output === "string") {
    return Buffer.from(output, "binary");
  }

  if (output instanceof ArrayBuffer) {
    return Buffer.from(output);
  }

  return Buffer.from(new Uint8Array(await output.arrayBuffer()));
}
