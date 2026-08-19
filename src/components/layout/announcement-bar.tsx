import { sanityFetch } from "@/sanity/lib/live";
import { SITE_SETTINGS_QUERY, type SiteSettings } from "@/sanity/lib/queries";

export async function AnnouncementBar() {
  const { data } = await sanityFetch({ query: SITE_SETTINGS_QUERY });
  const settings = data as SiteSettings | null;
  const announcement = settings?.announcement;

  if (!announcement?.enabled || !announcement.text) return null;

  return (
    <div className="bg-cta px-4 py-2 text-center text-sm text-cta-foreground">
      {announcement.text}
    </div>
  );
}
