import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/toast";
import { ThemeProvider } from "@/components/theme-provider";
import { LocaleProvider } from "@/lib/i18n/locale-provider";
import { SessionProvider } from "@/lib/sessions/session-store";
import { getBranding } from "@/lib/branding";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "cyrillic"],
});

export function generateMetadata(): Metadata {
  const { appName, shortDescription } = getBranding();

  return {
    title: appName,
    description: shortDescription,
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="bg-background text-foreground flex min-h-full flex-col">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem("app-theme");var t=(s==="light"||s==="dark"||s==="system")?s:"system";var d=t==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t;document.documentElement.classList.add(d);}catch(e){document.documentElement.classList.add(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");}})();`,
          }}
        />
        <LocaleProvider>
          <SessionProvider>
            <ThemeProvider defaultTheme="system">{children}</ThemeProvider>
          </SessionProvider>
          <Toaster />
        </LocaleProvider>
      </body>
    </html>
  );
}
