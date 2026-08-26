"use client";

import Image from "next/image";
import Link from "next/link";
import { getBranding } from "@/lib/branding";
import { interpolate } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/locale-provider";
import "./home.css";

export default function HomePage() {
  const { dict, locale } = useLocale();
  const logoAlt = interpolate(dict.logoAlt, {
    appName: getBranding(locale).appName,
  });

  return (
    <div className="home">
      <header className="home__header">
        <div className="home__wrapper home__header-row">
          <Link href="/" className="home__logo" aria-label={logoAlt}>
            <Image
              src="/home/logo-lab.webp"
              alt=""
              width={120}
              height={120}
              priority
            />
          </Link>
          <p className="home__title">
            <span className="home__title-line">{dict.home.titleBefore}</span>
            <span className="home__title-line">
              <span className="home__highlight home__highlight--light">
                {dict.home.titleHighlightLight}
              </span>{" "}
              {dict.home.titleAfter}{" "}
              <span className="home__highlight home__highlight--dark">
                {dict.home.titleHighlightDark}
              </span>
            </span>
          </p>
        </div>
      </header>

      <main className="home__main">
        <div className="home__buttons">
          <Link href="/chat" className="home__button">
            <Image
              src="/home/chat.webp"
              alt={dict.home.chatAlt}
              width={1024}
              height={299}
              priority
            />
          </Link>
          <Link href="/prompts" className="home__button">
            <Image
              src="/home/prompts.webp"
              alt={dict.home.promptsAlt}
              width={1024}
              height={299}
            />
          </Link>
          <Link href="/services" className="home__button">
            <Image
              src="/home/AI-services.webp"
              alt={dict.home.servicesAlt}
              width={1024}
              height={299}
            />
          </Link>
        </div>
      </main>

      <footer className="home__footer">
        <div className="home__wrapper home__footer-row">
          <a
            href="https://bsac.by/"
            target="_blank"
            rel="noopener noreferrer"
            className="home__footer-link"
          >
            <Image
              src="/home/logo-academy.webp"
              alt="БГАС"
              width={80}
              height={80}
            />
          </a>
          <p className="home__footer-text">{dict.home.footerText}</p>
        </div>
      </footer>
    </div>
  );
}
