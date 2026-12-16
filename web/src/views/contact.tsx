import { SiteNav } from "@/components/site-nav";
import { ContactHero } from "@/components/contact/contact-hero";
import { ProjectForm } from "@/components/contact/project-form";
import { SiteFooter } from "@/components/site-footer";
import { getUi } from "@/i18n/ui";
import type { Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/page-metadata";

export const contactMetadata = (locale: Locale) => pageMetadata({ locale, path: "/contact", title: "Contact" });

export function ContactView({ locale }: { locale: Locale }) {
  const ui = getUi(locale);

  return (
    <main className="site-page contact-page">
      <SiteNav />
      <div className="ct-page-outer">
        <ContactHero title={ui.contact.heroTitle} sub={ui.contact.heroSub} />
        <ProjectForm locale={locale} />
      </div>
      <SiteFooter />
    </main>
  );
}
