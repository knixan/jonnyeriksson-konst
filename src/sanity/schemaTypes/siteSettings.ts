import { CogIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";

// Två-språkiga textfält — varje fält blir ett objekt med en svensk och en
// engelsk version, redigerade sida vid sida i samma dokument i Studio.
function localeField(
  name: string,
  title: string,
  type: "string" | "text",
  description?: string,
) {
  return defineField({
    name,
    title,
    type: "object",
    description,
    options: { columns: 2 },
    fields: [
      defineField({ name: "sv", title: "Svenska", type }),
      defineField({ name: "en", title: "English", type }),
    ],
  });
}

function localeBlockField(name: string, title: string) {
  return defineField({
    name,
    title,
    type: "object",
    fields: [
      defineField({
        name: "sv",
        title: "Svenska",
        type: "array",
        of: [{ type: "block" }],
      }),
      defineField({
        name: "en",
        title: "English",
        type: "array",
        of: [{ type: "block" }],
      }),
    ],
  });
}

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Webbplatsinställningar",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({
      name: "hero",
      title: "Hero",
      type: "object",
      fields: [
        localeField(
          "eyebrow",
          "Kort text ovanför rubriken",
          "string",
          'T.ex. "Platser. Föremål. Fantasi."',
        ),
        localeField("heading", "Rubrik", "string"),
        localeField("subheading", "Underrubrik", "text"),
        defineField({
          name: "image",
          title: "Bild",
          type: "image",
          options: { hotspot: true },
        }),
      ],
    }),
    defineField({
      name: "about",
      title: "Om konstnären",
      type: "object",
      fields: [
        localeField("heading", "Rubrik", "string"),
        localeBlockField("body", "Text"),
        defineField({
          name: "image",
          title: "Bild",
          type: "image",
          options: { hotspot: true },
        }),
      ],
    }),
    defineField({
      name: "contact",
      title: "Kontakt",
      type: "object",
      description: "Samma uppgifter oavsett språk — behöver inte översättas.",
      fields: [
        defineField({ name: "phone", title: "Telefonnummer", type: "string" }),
        defineField({ name: "email", title: "E-post", type: "string" }),
        defineField({
          name: "facebookUrl",
          title: "Facebook-länk",
          type: "url",
        }),
        defineField({
          name: "instagramUrl",
          title: "Instagram-länk",
          type: "url",
          initialValue: "https://www.instagram.com/jonnyeriksson.art",
        }),
        defineField({
          name: "konstSeUrl",
          title: "Konst.se-länk",
          type: "url",
          initialValue: "https://www.konst.se/jonnyeriksson",
        }),
        defineField({
          name: "location",
          title: "Ort",
          type: "string",
          initialValue: "Hallsberg, Sverige",
        }),
      ],
    }),
    defineField({
      name: "footer",
      title: "Sidfot",
      type: "object",
      fields: [localeField("text", "Text", "text")],
    }),
    defineField({
      name: "announcement",
      title: "Meddelandefält",
      type: "object",
      fields: [
        defineField({
          name: "enabled",
          title: "Aktiverat",
          type: "boolean",
          initialValue: false,
        }),
        localeField("text", "Text", "string"),
      ],
    }),
  ],
});
