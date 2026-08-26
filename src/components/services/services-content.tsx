"use client";

import Image from "next/image";
import { ExternalLink, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { interpolate } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/locale-provider";

type ServiceKey =
  | "deepseek"
  | "gigachat"
  | "copilot"
  | "qwen"
  | "yandexgpt"
  | "chatpdf"
  | "elicit"
  | "magicschool"
  | "fusionbrain"
  | "leonardo"
  | "shedevrum"
  | "freetts"
  | "soundtype"
  | "suno"
  | "ttsopenai"
  | "huggingchat"
  | "merlin"
  | "monica"
  | "perplexity"
  | "youcom"
  | "canva"
  | "clipchamp"
  | "flyvi"
  | "infogram"
  | "preceden"
  | "supa";

const services: { key: ServiceKey; image: string }[] = [
  { key: "deepseek", image: "/services/deepseek.webp" },
  { key: "gigachat", image: "/services/gigachat.webp" },
  { key: "copilot", image: "/services/copilot.webp" },
  { key: "qwen", image: "/services/qwen.webp" },
  { key: "yandexgpt", image: "/services/yandexgpt.webp" },
  { key: "chatpdf", image: "/services/chatpdf.webp" },
  { key: "elicit", image: "/services/elicit.webp" },
  { key: "magicschool", image: "/services/magicschool.webp" },
  { key: "fusionbrain", image: "/services/fusionbrain.webp" },
  { key: "leonardo", image: "/services/leonardo.webp" },
  { key: "shedevrum", image: "/services/shedevrum.webp" },
  { key: "freetts", image: "/services/freetts.webp" },
  { key: "soundtype", image: "/services/soundtype.webp" },
  { key: "suno", image: "/services/suno.webp" },
  { key: "ttsopenai", image: "/services/ttsopenai.webp" },
  { key: "huggingchat", image: "/services/huggingchat.webp" },
  { key: "merlin", image: "/services/merlin.webp" },
  { key: "monica", image: "/services/monica.webp" },
  { key: "perplexity", image: "/services/perplexity.webp" },
  { key: "youcom", image: "/services/youcom.webp" },
  { key: "canva", image: "/services/canva.webp" },
  { key: "clipchamp", image: "/services/clipchamp.webp" },
  { key: "flyvi", image: "/services/flyvi.webp" },
  { key: "infogram", image: "/services/infogram.webp" },
  { key: "preceden", image: "/services/preceden.webp" },
  { key: "supa", image: "/services/supa.webp" },
];

export function ServicesContent() {
  const { dict } = useLocale();

  const items = services.map((service) => ({
    ...service,
    ...dict.services[service.key],
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="bg-primary/10 text-primary rounded-xl p-2">
          <Sparkles className="size-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-semibold">
            {dict.services.title}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {dict.services.description}
          </p>
        </div>
      </div>

      <div className="ring-foreground/10 overflow-x-auto rounded-xl ring-1">
        <table className="w-full text-sm" data-testid="services-list">
          <thead>
            <tr className="border-border/70 border-b text-left">
              <th className="text-muted-foreground px-4 py-3 font-medium whitespace-nowrap">
                {dict.services.nameLabel}
              </th>
              <th className="text-muted-foreground px-4 py-3 font-medium">
                {dict.services.descriptionLabel}
              </th>
              <th className="text-muted-foreground px-4 py-3 font-medium whitespace-nowrap">
                {dict.services.visit}
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((service) => (
              <tr
                key={service.key}
                className="border-border/70 hover:bg-muted/50 border-b transition-colors last:border-0"
              >
                <td className="px-4 py-3 align-top font-medium">
                  <span className="flex items-center gap-2">
                    <Image
                      src={service.image}
                      alt={service.name}
                      width={32}
                      height={32}
                      className="bg-card ring-foreground/10 size-8 shrink-0 rounded-md object-contain ring-1"
                      loading="lazy"
                    />
                    <span className="flex min-w-0 flex-col gap-1">
                      <span>{service.name}</span>
                      <Badge variant="secondary" className="w-fit shrink-0">
                        AI
                      </Badge>
                    </span>
                  </span>
                </td>
                <td className="text-muted-foreground px-4 py-3 align-top">
                  {service.description}
                </td>
                <td className="px-4 py-3 align-top">
                  <a
                    href={service.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={interpolate(dict.services.open, {
                      name: service.name,
                    })}
                    className="text-primary focus-visible:ring-ring inline-flex items-center gap-1.5 rounded font-medium transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                  >
                    {dict.services.visit}
                    <ExternalLink
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}