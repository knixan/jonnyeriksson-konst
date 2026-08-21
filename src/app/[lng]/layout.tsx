import { SyncHtmlLang } from "@/components/layout/sync-html-lang";
import { I18nProvider } from "@/i18n/client";
import { languages, resolveLng } from "@/i18n/settings";

// Root-layouten (src/app/layout.tsx) äger <html>/<body> och delas med
// admin/studio/api, så den kan inte statiskt genereras per språk — det gör
// den här layouten istället, en nivå ner, precis under [lng]-segmentet.
export function generateStaticParams() {
  return languages.map((lng) => ({ lng }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lng: string }>;
}) {
  const lng = resolveLng((await params).lng);
  return (
    <I18nProvider lng={lng}>
      <SyncHtmlLang lng={lng} />
      {children}
    </I18nProvider>
  );
}
