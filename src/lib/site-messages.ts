import { createClient } from "@/lib/supabase/server";

export type SiteMessageKey = "no_trucks_for_sale" | "no_project_trucks";

export type SiteMessage = {
  heading: string;
  body: string;
  button_label: string;
  button_url: string;
};

const CONTACT_URL = "https://classiccrewcabs.com/pages/contact";
const DEFAULT_BODY =
  "Contact us to start your build. Classic Crew Cabs specializes in frame-off restorations of 1967–1979 Ford crew cab trucks, built to your spec.";

/** Shown in admin, in this order, with these labels. */
export const SITE_MESSAGE_DEFS: {
  key: SiteMessageKey;
  label: string;
  where: string;
  defaults: SiteMessage;
}[] = [
  {
    key: "no_trucks_for_sale",
    label: "No Trucks For Sale",
    where:
      "Shown on the For Sale page when no trucks are for sale, and on the Turn-Key page when it's empty.",
    defaults: {
      heading: "We don't have any completed trucks for sale at the moment.",
      body: DEFAULT_BODY,
      button_label: "Start Your Build",
      button_url: CONTACT_URL,
    },
  },
  {
    key: "no_project_trucks",
    label: "No Project Trucks",
    where: "Shown on the Projects page when there are no project trucks.",
    defaults: {
      heading: "We don't have any project trucks for sale at the moment.",
      body: DEFAULT_BODY,
      button_label: "Start Your Build",
      button_url: CONTACT_URL,
    },
  },
];

/**
 * Load a message, falling back to the built-in default if it hasn't been
 * saved yet (or the table can't be read), so the public page never breaks.
 */
export async function getSiteMessage(key: SiteMessageKey): Promise<SiteMessage> {
  const defaults = SITE_MESSAGE_DEFS.find((d) => d.key === key)!.defaults;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_messages")
      .select("heading, body, button_label, button_url")
      .eq("key", key)
      .maybeSingle();
    if (error || !data) return defaults;
    return data;
  } catch {
    return defaults;
  }
}
