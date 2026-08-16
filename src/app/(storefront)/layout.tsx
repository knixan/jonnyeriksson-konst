import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
/* komponent för layouten av storefront-sidorna, 
som inkluderar en navbar överst, ett main-element 
för sidans innehåll och en footer längst ner. */
export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
    </>
  );
}
