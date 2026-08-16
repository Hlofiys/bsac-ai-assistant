"use client";

import Image from "next/image";
import { interpolate } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/locale-provider";

type BrandLogoProps = {
  appName: string;
  logoSrc: string;
};

export function BrandLogo({ appName, logoSrc }: BrandLogoProps) {
  const { dict } = useLocale();

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden">
      <Image
        src={logoSrc}
        alt={interpolate(dict.logoAlt, { appName })}
        width={40}
        height={40}
        priority
        className="h-10 w-10 dark:brightness-150 dark:invert"
      />
    </div>
  );
}
