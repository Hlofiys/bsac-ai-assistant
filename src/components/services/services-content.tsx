"use client";

import { ExternalLink, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

      <ul className="grid gap-3 sm:grid-cols-2" data-testid="services-list">
        {services.map((service) => (
          <li key={service.key}>
            <a
              href={service.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={interpolate(dict.services.open, {
                name: service.name,
              })}
              className="focus-visible:ring-ring block rounded-xl transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <Card className="hover:bg-muted/50 transition-colors">
                <CardHeader className="flex-row items-center justify-between gap-3">
                  <CardTitle className="flex items-center gap-2">
                    {service.name}
                    <Badge variant="secondary">AI</Badge>
                  </CardTitle>
                  <ExternalLink
                    className="text-muted-foreground size-4 shrink-0"
                    aria-hidden="true"
                  />
                </CardHeader>
                <CardContent>
                  <CardDescription>{service.description}</CardDescription>
                </CardContent>
              </Card>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
