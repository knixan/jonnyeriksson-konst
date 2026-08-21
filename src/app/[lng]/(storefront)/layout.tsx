import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { resolveLng } from "@/i18n/settings";
/* komponent för layouten av storefront-sidorna,
som inkluderar en navbar överst, ett main-element
för sidans innehåll och en footer längst ner. */
export default async function StorefrontLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lng: string }>;
}) {
  const lng = resolveLng((await params).lng);

  return (
    <>
      <AnnouncementBar lng={lng} />
      <div className="relative flex flex-1 flex-col">
        <Navbar lng={lng} />
        <main className="flex flex-1 flex-col">{children}</main>
      </div>
      <Footer lng={lng} />
    </>
  );
}
