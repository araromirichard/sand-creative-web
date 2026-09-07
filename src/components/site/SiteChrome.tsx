"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { EnquiryProvider } from "@/components/site/EnquiryModal";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SmoothScroll } from "@/components/site/SmoothScroll";

/**
 * Renders the marketing chrome for public pages, and gets out of the way
 * for the /admin back office, which brings its own shell.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }
  return <PublicChrome>{children}</PublicChrome>;
}

function PublicChrome({ children }: { children: ReactNode }) {
  const t = useTranslations("nav");
  return (
    <SmoothScroll>
      <EnquiryProvider>
        <a href="#main" className="skip-link">
          {t("skipToContent")}
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </EnquiryProvider>
    </SmoothScroll>
  );
}
