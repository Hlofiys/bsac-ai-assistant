"use client";

import { ExternalLink, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { interpolate } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/locale-provider";

export function ServicesContent() {
  const { dict } = useLocale();

  const services = [
    {
      key: "deepseek",
      name: dict.services.deepseek.name,
      description: dict.services.deepseek.description,
      url: dict.services.deepseek.url,
    },
    {
      key: "nihe-ai",
      name: dict.services.niheAi.name,
      description: dict.services.niheAi.description,
      url: dict.services.niheAi.url,
    },
  ];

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
            {services.map((service) => (
              <tr
                key={service.key}
                className="border-border/70 hover:bg-muted/50 border-b transition-colors last:border-0"
              >
                <td className="px-4 py-3 align-top font-medium">
                  <span className="flex items-center gap-2">
                    {service.name}
                    <Badge variant="secondary" className="shrink-0">
                      AI
                    </Badge>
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
