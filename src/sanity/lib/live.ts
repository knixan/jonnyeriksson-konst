// Querying with "sanityFetch" will keep content automatically updated
// Before using it, import and render "<SanityLive />" in your layout, see
// https://github.com/sanity-io/next-sanity#live-content-api for more information.
import { defineLive } from "next-sanity/live";
import { client } from "./client";

export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: process.env.SANITY_API_READ_TOKEN,
  // Standalone draft-preview isn't used in this app (no draft-mode route or
  // Presentation Tool), so no token needs to be shared with the browser —
  // reusing the privileged read token here would ship it to the client the
  // moment draft mode is ever enabled.
  browserToken: false,
});
