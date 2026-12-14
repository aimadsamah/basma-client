"use client";

import { useSitePreferences } from "./SitePreferences";

export default function LocalizedText({ text }: { text: string }) {
  const { t } = useSitePreferences();
  return t(text);
}
