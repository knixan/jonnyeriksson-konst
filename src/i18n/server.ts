import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next/initReactI18next";

import { resources } from "./resources";
import { getOptions, type Language } from "./settings";

// En ny i18next-instans per anrop — servern hanterar flera samtidiga
// requests (olika språk) i samma process, så ett delat globalt state hade
// kunnat läcka mellan dem.
export async function getT(
  lng: Language,
  ns: string | string[] = "common",
  keyPrefix?: string,
) {
  const i18nInstance = createInstance();
  await i18nInstance
    .use(initReactI18next)
    .init({ ...getOptions(lng, ns), resources });
  return i18nInstance.getFixedT(
    lng,
    Array.isArray(ns) ? ns[0] : ns,
    keyPrefix,
  );
}
