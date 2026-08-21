"use client";

import { createInstance } from "i18next";
import { useMemo } from "react";
import {
  I18nextProvider,
  initReactI18next,
  useTranslation as useTranslationOrg,
} from "react-i18next";

import { resources } from "./resources";
import { getOptions, type Language } from "./settings";

// En EGEN i18next-instans per requestträd (via useMemo), inte en delad global
// singleton — annars läcker en samtidig requests changeLanguage()-anrop in i
// en annan requests server-rendering (uppstod som blandat sv/en på samma sida).
export function I18nProvider({
  lng,
  children,
}: {
  lng: Language;
  children: React.ReactNode;
}) {
  const i18n = useMemo(() => {
    const instance = createInstance();
    instance.use(initReactI18next).init({ ...getOptions(lng), resources });
    return instance;
  }, [lng]);

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}

export function useTranslation(ns?: string | string[]) {
  return useTranslationOrg(ns);
}
